import { describe, it, expect, vi } from "vitest";
import express from "express";
import healthRouter from "./health";
import request from "supertest";
import { db, pool } from "@workspace/db";

const { getUploadUrlMock, blogExecuteMock } = vi.hoisted(() => ({
  getUploadUrlMock: vi.fn().mockResolvedValue("http://localhost/upload"),
  blogExecuteMock: vi.fn().mockResolvedValue({ rows: [{ total_count: 22, published_count: 22 }] }),
}));

// Mock heavy dependencies so health tests run without DB / Redis / storage.
vi.mock("@workspace/db", () => ({
  db: {
    execute: vi.fn().mockResolvedValue({ rows: [{ total_count: 22, published_count: 22 }] }),
    transaction: vi.fn((callback: any) => callback({ execute: blogExecuteMock })),
  },
  pool: { idleCount: 1, totalCount: 1, waitingCount: 0, options: { max: 10 } },
}));

vi.mock("../lib/redis", () => ({
  getRedisStatus: vi.fn().mockResolvedValue({ mode: "not_configured", detail: "no upstash config" }),
}));

vi.mock("../lib/objectStorage", () => ({
  ObjectStorageService: class {
    getBackendName() { return "local"; }
    checkBackendAccess() { return getUploadUrlMock(); }
  },
  ObjectNotFoundError: class extends Error {},
}));

vi.mock("./auth", () => ({
  getConfiguredGoogleClientId: vi.fn().mockReturnValue(""),
}));

const app = express();
app.use("/api", healthRouter);

describe("Health endpoints", () => {
  it("GET /api/health/liveness returns ok", async () => {
    const res = await request(app).get("/api/health/liveness");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.uptime).toBeGreaterThanOrEqual(0);
  });

  it("GET /api/health/readiness returns ok when DB is healthy", async () => {
    const res = await request(app).get("/api/health/readiness");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe(true);
    expect(res.body.dbLatencyMs).toBeGreaterThanOrEqual(0);
    expect(res.body.blog).toEqual({ status: "ok", totalPosts: 22, publishedPosts: 22 });
  });

  it("GET /api/healthz returns overall ok", async () => {
    const res = await request(app).get("/api/healthz");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe("ok");
    expect(res.body.blog).toEqual({ status: "ok", totalPosts: 22, publishedPosts: 22 });
  });

  it("waits for the required /healthz DB ping before starting the optional blog transaction", async () => {
    let resolveDbPing!: (value: { rows: unknown[] }) => void;
    const dbPing = new Promise<{ rows: unknown[] }>((resolve) => { resolveDbPing = resolve; });
    vi.mocked(db.execute).mockImplementationOnce(() => dbPing as any);
    vi.mocked(db.transaction).mockClear();

    const responsePromise = request(app).get("/api/healthz").then((response) => response);
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(db.transaction).not.toHaveBeenCalled();

    resolveDbPing({ rows: [] });
    const res = await responsePromise;
    expect(res.status).toBe(200);
    expect(res.body.db).toBe("ok");
    expect(res.body.blog).toEqual({ status: "ok", totalPosts: 22, publishedPosts: 22 });
    expect(db.transaction).toHaveBeenCalledOnce();
  });

  it("reports blog diagnostics failure without changing readiness status or HTTP semantics", async () => {
    blogExecuteMock.mockRejectedValueOnce(new Error("blog table unavailable"));

    const res = await request(app).get("/api/health/readiness");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe(true);
    expect(res.body.catalog).toBe(true);
    expect(res.body.blog).toEqual({ status: "error", totalPosts: null, publishedPosts: null });
  });

  it("GET /api/readyz aliases database readiness", async () => {
    const res = await request(app).get("/api/readyz");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe(true);
  });

  it("GET /api/healthz preserves overall status when blog diagnostics fail", async () => {
    blogExecuteMock.mockRejectedValueOnce(new Error("blog table unavailable"));

    const res = await request(app).get("/api/healthz");

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.db).toBe("ok");
    expect(res.body.blog).toEqual({ status: "error", totalPosts: null, publishedPosts: null });
  });

  it("reserves the only idle DB client for readiness when the pool is at max capacity", async () => {
    const stats = pool as unknown as { idleCount: number; totalCount: number; waitingCount: number };
    const original = { idleCount: stats.idleCount, totalCount: stats.totalCount, waitingCount: stats.waitingCount };
    stats.idleCount = 1;
    stats.totalCount = 10;
    stats.waitingCount = 0;
    vi.mocked(db.transaction).mockClear();

    try {
      const res = await request(app).get("/api/health/readiness");

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("ok");
      expect(res.body.blog).toEqual({ status: "error", totalPosts: null, publishedPosts: null });
      expect(db.execute).toHaveBeenCalled();
      expect(db.transaction).not.toHaveBeenCalled();
    } finally {
      Object.assign(stats, original);
    }
  });

  it("returns by the diagnostic deadline and recovers after the delayed blog query settles", async () => {
    vi.mocked(db.transaction).mockImplementationOnce((async (callback: any) => {
      let statement = 0;
      return callback({
        execute: vi.fn(() => {
          statement += 1;
          return statement === 1
            ? Promise.resolve({ rows: [] })
            : new Promise((resolve) => setTimeout(
              () => resolve({ rows: [{ total_count: 22, published_count: 22 }] }),
              1_600,
            ));
        }),
      });
    }) as any);
    const startedAt = Date.now();

    const res = await request(app).get("/api/health/readiness");

    expect(Date.now() - startedAt).toBeLessThan(2_500);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.blog).toEqual({ status: "error", totalPosts: null, publishedPosts: null });

    await new Promise((resolve) => setTimeout(resolve, 200));
    const recovered = await request(app).get("/api/health/readiness");
    expect(recovered.status).toBe(200);
    expect(recovered.body.blog).toEqual({ status: "ok", totalPosts: 22, publishedPosts: 22 });
  });

  it("GET /api/health/storage does not expose provider exception details", async () => {
    getUploadUrlMock.mockRejectedValueOnce(new Error("provider internal details"));

    const res = await request(app).get("/api/health/storage");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      backend: "local",
      portable: false,
      reachable: false,
      error: "storage_unavailable",
    });
    expect(JSON.stringify(res.body)).not.toContain("provider internal details");
  });
});
