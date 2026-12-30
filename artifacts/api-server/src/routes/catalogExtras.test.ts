import express from "express";
import request from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => {
  process.env.DATABASE_URL = "postgres://nobody:nothing@127.0.0.1:1/none";
  process.env.JWT_SECRET = "unit-test-secret-0123456789abcdef";
  return { value: null as string | null, admin: true, logged: [] as unknown[] };
});
vi.mock("../middlewares/adminAuth", () => ({ requireAdmin: (_q: unknown, res: any, next: () => void) => (state.admin ? next() : res.status(401).json({ error: "unauthorized" })) }));
vi.mock("../lib/activityLog", () => ({ logActivity: (entry: unknown) => state.logged.push(entry), getAdminId: () => 1 }));
vi.mock("@workspace/db", async (importActual) => ({
  ...(await importActual<Record<string, unknown>>()),
  db: {
    select: () => ({ from: () => ({ where: async () => (state.value === null ? [] : [{ value: state.value }]) }) }),
    insert: () => ({ values: (row: { value: string }) => ({ onConflictDoUpdate: async () => { state.value = row.value; } }) }),
  },
}));

import router, { parseExtras } from "./catalogExtras";

const app = express();
app.use(express.json());
app.use((req, _res, next) => { req.log = { error: vi.fn() } as any; next(); });
app.use("/api", router);
const patch = (body: unknown) => request(app).patch("/api/admin/catalog-extras").send(body as object);

describe("catalogue extras", () => {
  beforeEach(() => { state.value = null; state.admin = true; state.logged.length = 0; });

  it("saves item by item, so two people cannot wipe each other's changes", async () => {
    expect((await patch({ beauty: { "boj-relief-sun": { price: 1550 } } })).status).toBe(200);
    expect((await patch({ beauty: { "biore-aqua-rich": { soldOut: true } }, hampers: { "rose-and-gold": { price: 2500 } } })).status).toBe(200);
    const { body } = await request(app).get("/api/catalog-extras");
    expect(body).toEqual({ beauty: { "boj-relief-sun": { price: 1550 }, "biore-aqua-rich": { soldOut: true } }, hampers: { "rose-and-gold": { price: 2500 } } });
    expect(state.logged).toHaveLength(2);
  });

  it("clears one field with null and a whole item with null", async () => {
    await patch({ beauty: { a: { price: 100, imageUrl: "/x.jpg" } } });
    expect((await patch({ beauty: { a: { price: null } } })).body.beauty.a).toEqual({ imageUrl: "/x.jpg" });
    expect((await patch({ beauty: { a: null } })).body.beauty).toEqual({});
  });

  it("refuses bad data and visitors", async () => {
    for (const bad of [
      { beauty: { a: { price: -5 } } }, { beauty: { a: { price: 10.5 } } }, { beauty: { "Bad Slug": { price: 5 } } },
      { beauty: { a: { imageUrl: "javascript:alert(1)" } } }, { beauty: { a: { imageUrl: "//evil.example/x" } } },
      { beauty: { a: { unknown: 1 } } }, { settings: {} }, { beauty: { a: { price: 100, oldPrice: 90 } } }, { beauty: { mine: { custom: true, price: 5 } } },
    ]) expect((await patch(bad)).status, JSON.stringify(bad)).toBe(400);
    state.admin = false;
    expect((await patch({ beauty: { a: { price: 5 } } })).status).toBe(401);
    expect(state.value).toBeNull();
  });

  it("ignores a damaged row", () => {
    expect(parseExtras("{oops")).toEqual({ beauty: {}, hampers: {} });
    expect(parseExtras('{"beauty":{"a":{"price":"x"},"b":{"price":9}}}')).toEqual({ beauty: { b: { price: 9 } }, hampers: {} });
  });
});
