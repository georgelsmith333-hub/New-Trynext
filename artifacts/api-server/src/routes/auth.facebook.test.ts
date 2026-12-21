import express from "express";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { selectRows, insertCustomer } = vi.hoisted(() => ({
  selectRows: vi.fn(),
  insertCustomer: vi.fn(),
}));

vi.mock("@workspace/db", () => {
  const chain = () => {
    const c: Record<string, unknown> = {};
    c.from = () => c;
    c.where = () => c;
    c.orderBy = () => c;
    c.limit = () => Promise.resolve(selectRows());
    return c;
  };
  return {
    db: {
      select: () => chain(),
      insert: () => ({ values: () => ({ returning: () => Promise.resolve([insertCustomer()]) }) }),
      update: () => ({ set: () => ({ where: () => Promise.resolve() }) }),
    },
    customersTable: {},
    settingsTable: { key: "key" },
    customerPasswordResetTokensTable: {},
  };
});
vi.mock("../lib/customerJwtSecret", () => ({ customerJwtSecret: "test-secret-test-secret-test-secret" }));

import authRouter from "./auth";

const app = express();
app.use(express.json());
app.use((req, _res, next) => {
  req.log = { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() } as any;
  next();
});
app.use("/api", authRouter);

describe("POST /auth/facebook app check", () => {
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    selectRows.mockReset();
    insertCustomer.mockReset();
    delete process.env.FACEBOOK_APP_ID;
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it("returns 503 and never calls Facebook when no app id is configured", async () => {
    selectRows.mockReturnValue([]);
    const f = vi.fn();
    globalThis.fetch = f as any;
    const res = await request(app).post("/api/auth/facebook").send({ accessToken: "tok" });
    expect(res.status).toBe(503);
    expect(f).not.toHaveBeenCalled();
  });

  it("rejects a token issued to a different Facebook app", async () => {
    process.env.FACEBOOK_APP_ID = "OUR_APP";
    selectRows.mockReturnValue([]);
    const f = vi.fn(async (_url: string) => ({ ok: true, json: async () => ({ id: "OTHER_APP" }) }));
    globalThis.fetch = f as any;
    const res = await request(app).post("/api/auth/facebook").send({ accessToken: "tok" });
    expect(res.status).toBe(401);
    expect(f).toHaveBeenCalledTimes(1);
    expect(String(f.mock.calls[0][0])).toContain("/app?");
  });

  it("encodes the token and accepts a token issued to our app", async () => {
    process.env.FACEBOOK_APP_ID = "OUR_APP";
    selectRows.mockReturnValue([]);
    insertCustomer.mockReturnValue({ id: 7, name: "A", email: "a@example.com", phone: null, avatar: null });
    const f = vi.fn(async (url: string) =>
      url.includes("/app?")
        ? { ok: true, json: async () => ({ id: "OUR_APP" }) }
        : { ok: true, json: async () => ({ id: "fb1", name: "A", email: "a@example.com" }) });
    globalThis.fetch = f as any;
    const res = await request(app).post("/api/auth/facebook").send({ accessToken: "a b&c" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    for (const call of f.mock.calls) expect(String(call[0])).toContain("access_token=a%20b%26c");
  });

  it("rejects a non-string token", async () => {
    const res = await request(app).post("/api/auth/facebook").send({ accessToken: { x: 1 } });
    expect(res.status).toBe(400);
  });
});
