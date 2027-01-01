import express from "express";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => {
  // Never connected to: the database object is replaced below.
  process.env.DATABASE_URL ??= "postgres://test:test@127.0.0.1:1/test";
  return { rows: [] as unknown[], inserted: [] as any[], mail: false, sent: [] as string[], signedIn: null as string | null };
});

vi.mock("@workspace/db", async (original) => {
  const real = await original<Record<string, unknown>>();
  const chain = (): any => {
    const p: any = Promise.resolve(state.rows);
    p.where = () => p; p.limit = () => p; p.from = () => p;
    return p;
  };
  return {
    ...real,
    db: {
      select: () => chain(),
      update: () => ({ set: () => ({ where: async () => [] }) }),
      insert: () => ({ values: async (v: unknown) => { state.inserted.push(v); } }),
    },
  };
});
vi.mock("../lib/email", () => ({
  emailIsConfigured: () => state.mail,
  sendPasswordResetEmail: async (_to: string, url: string) => { state.sent.push(url); return true; },
  sendBackInStockEmail: async () => true,
}));
vi.mock("../lib/telegram", () => ({ tgSend: async () => true }));
vi.mock("../lib/customerAuth", async (original) => ({
  ...(await original<object>()),
  extractCustomerToken: () => (state.signedIn ? "token" : null),
  verifyCustomerToken: () => (state.signedIn ? { id: 1, email: state.signedIn, role: "customer" } : null),
}));

let base = "";
let server: ReturnType<ReturnType<typeof express>["listen"]>;
beforeAll(async () => {
  process.env.JWT_SECRET ??= "test-secret-test-secret-test-secret";
  const [{ default: auth }, { default: referrals }, { default: newsletter }] = await Promise.all([
    import("./auth"), import("./referrals"), import("./newsletter"),
  ]);
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { (req as any).log = { info() {}, error() {}, warn() {} }; next(); });
  app.use(auth, referrals, newsletter);
  await new Promise<void>((done) => { server = app.listen(0, () => done()); });
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => { server.close(); });
beforeEach(() => { Object.assign(state, { rows: [], inserted: [], mail: false, sent: [], signedIn: null }); });

const post = (path: string, body: object) =>
  fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
const customer = { id: 7, email: "a@example.com", isGuest: false, passwordHash: "x" };

describe("forgot password", () => {
  it("never claims an email was sent when the shop cannot send email", async () => {
    state.rows = [customer];
    const res = await post("/auth/forgot-password", { email: "a@example.com" });
    expect(res.status).toBe(503);
    expect(((await res.json()) as any).error).toBe("email_unavailable");
    expect(state.inserted).toEqual([]);
  });

  it("emails a one-time link and stores only its hash", async () => {
    state.mail = true;
    state.rows = [customer];
    const res = await post("/auth/forgot-password", { email: "one@example.com" });
    expect(res.status).toBe(200);
    await vi.waitFor(() => expect(state.sent).toHaveLength(1));
    const token = state.sent[0].split("#token=")[1];
    expect(token).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(state.inserted)).not.toContain(token);
  });

  it("answers the same for an unknown address", async () => {
    state.mail = true;
    state.rows = [customer];
    const known = await (await post("/auth/forgot-password", { email: "two@example.com" })).json();
    state.rows = [];
    const unknown = await (await post("/auth/forgot-password", { email: "three@example.com" })).json();
    expect(unknown).toEqual(known);
  });
});

describe("referral privacy", () => {
  const row = { id: 1, referralCode: "REFABC", ownerName: "Someone", ownerEmail: "Owner@Example.com", ownerPhone: "01700000000", totalEarnings: "50", usedCount: 2, active: true };

  it("shows earnings only to the signed-in owner", async () => {
    state.rows = [row];
    expect((await fetch(`${base}/referrals/my/owner@example.com`)).status).toBe(401);
    state.signedIn = "other@example.com";
    expect((await fetch(`${base}/referrals/my/owner@example.com`)).status).toBe(401);
    state.signedIn = "owner@example.com";
    const res = await fetch(`${base}/referrals/my/owner@example.com`);
    expect(res.status).toBe(200);
    expect(((await res.json()) as any).referral).toMatchObject({ code: "REFABC" });
  });

  it("gives back an existing code without the owner's details", async () => {
    state.rows = [row];
    const text = await (await post("/referrals", { ownerName: "x", ownerEmail: "owner@example.com" })).text();
    expect(text).toContain("REFABC");
    expect(text).not.toMatch(/01700000000|Someone|totalEarnings/);
  });
});

describe("tell me when it is back", () => {
  it("keeps the request with its product", async () => {
    const res = await post("/newsletter/subscribe", { email: "B@example.com", source: "back-in-stock:42" });
    expect(res.status).toBe(200);
    expect(state.inserted).toHaveLength(1);
    expect(state.inserted[0]).toMatchObject({ entity: "stock_request", entityId: "42", after: { email: "b@example.com" } });
  });
});
