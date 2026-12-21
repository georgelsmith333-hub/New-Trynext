import { randomUUID } from "node:crypto";
import express from "express";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/**
 * Integration test for the database-backed order idempotency guard
 * (migration 008, `order_idempotency_keys`).
 *
 * It needs a real Postgres that already has migration 008 applied, so it is
 * SKIPPED unless `DURABLE_IDEMPOTENCY_TEST_DB_URL` is set, and it refuses to
 * run unless that URL points at this machine. It can therefore never touch a
 * provider database. It only deletes rows whose key starts with `durtest-`.
 *
 *   DURABLE_IDEMPOTENCY_TEST_DB_URL=postgres://postgres@127.0.0.1:5432/scratch \
 *     pnpm --filter @workspace/api-server exec vitest run src/lib/durableIdempotency.test.ts
 */
const testDbUrl = process.env["DURABLE_IDEMPOTENCY_TEST_DB_URL"];

function isLocalUrl(value: string | undefined): value is string {
  if (!value) return false;
  try {
    const host = new URL(value).hostname;
    return host === "127.0.0.1" || host === "localhost" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

const enabled = isLocalUrl(testDbUrl);
const newKey = () => `durtest-${randomUUID()}`;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe.skipIf(!enabled)("durable order idempotency (local Postgres)", () => {
  let createDurableIdempotency: typeof import("./durableIdempotency").createDurableIdempotency;
  let cleanup: () => Promise<void>;

  beforeAll(async () => {
    // @workspace/db picks the first URL it finds, so make ours the only one.
    for (const name of ["DATABASE_URL_MAIN", "DATABASE_URL_TRYNEXT_DB", "DATABASE_URL_BACKUP", "DATABASE_URL_NEON"]) {
      delete process.env[name];
    }
    process.env["DATABASE_URL"] = testDbUrl;
    const dbModule = await import("@workspace/db");
    await dbModule.dbReady;
    ({ createDurableIdempotency } = await import("./durableIdempotency"));
    const { like } = await import("drizzle-orm");
    cleanup = async () => {
      await dbModule.db
        .delete(dbModule.orderIdempotencyKeysTable)
        .where(like(dbModule.orderIdempotencyKeysTable.key, "durtest-%"));
    };
    await cleanup();
  });

  afterAll(async () => {
    await cleanup?.();
  });

  function build(options: Parameters<typeof createDurableIdempotency>[0] = {}, handler?: express.RequestHandler) {
    const guard = createDurableIdempotency({ maxWaitMs: 5000, ...options });
    const calls = { n: 0 };
    const app = express();
    app.use(express.json());
    app.post(
      "/orders",
      guard.middleware,
      handler ??
        (async (req, res) => {
          calls.n++;
          await sleep(150);
          res.status(201).json({ orderNumber: `TNX-${calls.n}`, echo: req.body.v });
        }),
    );
    return { app, calls };
  }
  const post = (app: express.Express, body: object, key?: string) => {
    const r = request(app).post("/orders");
    if (key !== undefined) r.set("Idempotency-Key", key);
    return r.send(body);
  };

  it("passes straight through when no Idempotency-Key header is sent", async () => {
    const { app, calls } = build();
    await post(app, { v: 1 });
    await post(app, { v: 1 });
    expect(calls.n).toBe(2);
  });

  it("rejects a malformed key with 400 before any handler runs", async () => {
    const { app, calls } = build();
    const res = await post(app, { v: 1 }, "short");
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("invalid_idempotency_key");
    expect(calls.n).toBe(0);
  });

  it("replays the stored response for the same key and body", async () => {
    const { app, calls } = build();
    const key = newKey();
    const first = await post(app, { v: 7 }, key);
    const second = await post(app, { v: 7 }, key);
    expect(first.status).toBe(201);
    expect(second.status).toBe(201);
    expect(second.body).toEqual(first.body);
    expect(second.headers["idempotent-replayed"]).toBe("true");
    expect(calls.n).toBe(1);
  });

  it("creates one order when two identical requests arrive at the same time", async () => {
    const { app, calls } = build();
    const key = newKey();
    const [a, b] = await Promise.all([post(app, { v: 3 }, key), post(app, { v: 3 }, key)]);
    expect(calls.n).toBe(1);
    expect(a.status).toBe(201);
    expect(b.status).toBe(201);
    expect(a.body.orderNumber).toBe(b.body.orderNumber);
  });

  it("refuses the same key with a different body (422)", async () => {
    const { app, calls } = build();
    const key = newKey();
    await post(app, { v: 1 }, key);
    const res = await post(app, { v: 2 }, key);
    expect(res.status).toBe(422);
    expect(res.body.error).toBe("idempotency_key_reused");
    expect(calls.n).toBe(1);
  });

  it("survives a process restart: a brand-new guard instance still replays", async () => {
    const key = newKey();
    const before = build();
    const first = await post(before.app, { v: 9 }, key);
    await sleep(300); // let the fire-and-forget "done" update land
    const afterRestart = build(); // new instance = new process
    const second = await post(afterRestart.app, { v: 9 }, key);
    expect(second.body).toEqual(first.body);
    expect(second.headers["idempotent-replayed"]).toBe("true");
    expect(afterRestart.calls.n).toBe(0);
  });

  it("does not keep a failed attempt: the key is released so a retry can succeed", async () => {
    let attempts = 0;
    const { app } = build({}, async (_req, res) => {
      attempts++;
      if (attempts === 1) {
        res.status(500).json({ error: "boom" });
        return;
      }
      res.status(201).json({ orderNumber: "TNX-RETRY" });
    });
    const key = newKey();
    const failed = await post(app, { v: 1 }, key);
    expect(failed.status).toBe(500);
    await sleep(300);
    const retried = await post(app, { v: 1 }, key);
    expect(retried.status).toBe(201);
    expect(retried.body.orderNumber).toBe("TNX-RETRY");
    expect(attempts).toBe(2);
  });

  it("forgets expired keys and lets the request run again", async () => {
    let clock = Date.now();
    const key = newKey();
    const a = build({ ttlMs: 1000, now: () => new Date(clock) });
    await post(a.app, { v: 5 }, key);
    await sleep(300);
    clock += 60_000; // a minute later, the 1 s record is long expired
    const b = build({ ttlMs: 1000, now: () => new Date(clock) });
    await post(b.app, { v: 5 }, key);
    expect(a.calls.n).toBe(1);
    expect(b.calls.n).toBe(1);
  });
});
