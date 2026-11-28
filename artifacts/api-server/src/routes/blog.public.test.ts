import { beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";

const { state } = vi.hoisted(() => ({ state: { posts: [] as any[] } }));

vi.mock("drizzle-orm", () => ({
  eq: (column: unknown, value: unknown) => ({ kind: "eq", column, value }),
  and: (...conditions: unknown[]) => ({ kind: "and", conditions }),
  desc: (column: unknown) => ({ kind: "desc", column }),
  sql: (strings: TemplateStringsArray, ...values: unknown[]) => ({ strings, values }),
}));

vi.mock("@workspace/db", () => {
  const blogPostsTable = {
    id: { name: "id" },
    slug: { name: "slug" },
    published: { name: "published" },
    featured: { name: "featured" },
    createdAt: { name: "created_at" },
    viewCount: { name: "view_count" },
    category: { name: "category" },
  };
  const settingsTable = { key: { name: "key" }, value: { name: "value" } };

  const matches = (condition: any, post: any): boolean => {
    if (!condition) return true;
    if (condition.kind === "and") return condition.conditions.every((item: any) => matches(item, post));
    if (condition.kind === "eq") {
      if (condition.column === blogPostsTable.published) return post.published === condition.value;
      if (condition.column === blogPostsTable.id) return post.id === condition.value;
      if (condition.column === blogPostsTable.slug) return post.slug === condition.value;
    }
    return true;
  };

  const rowsFor = (table: unknown, condition: unknown, selection: unknown) => {
    if (table === settingsTable) return [];
    const rows = state.posts.filter((post) => matches(condition, post));
    if (selection && typeof selection === "object" && "count" in selection) return [{ count: rows.length }];
    return rows;
  };

  const db = {
    select: vi.fn((selection?: unknown) => {
      let table: unknown;
      let condition: unknown;
      const query: any = {
        from(value: unknown) { table = value; return query; },
        where(value: unknown) { condition = value; return query; },
        orderBy() { return query; },
        limit() { return query; },
        offset() { return Promise.resolve(rowsFor(table, condition, selection)); },
        then(resolve: (value: unknown) => unknown, reject: (reason: unknown) => unknown) {
          return Promise.resolve(rowsFor(table, condition, selection)).then(resolve, reject);
        },
      };
      return query;
    }),
    update: vi.fn(() => ({
      set: () => ({ where: () => ({ execute: () => Promise.resolve() }) }),
    })),
  };

  return { db, blogPostsTable, settingsTable };
});

vi.mock("../lib/redis", () => ({
  redisCacheGet: vi.fn().mockResolvedValue(null),
  redisCacheSet: vi.fn().mockResolvedValue(undefined),
  redisCacheDel: vi.fn().mockResolvedValue(undefined),
}));

import blogRouter from "./blog";

const app = express();
app.use(express.json());
app.use((req: any, _res, next) => {
  req.log = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
  next();
});
app.use("/api", blogRouter);

describe("public blog visibility", () => {
  beforeEach(() => {
    const publishedPost = {
      id: 41,
      title: "A published article",
      slug: "known-published-post",
      excerpt: "A public excerpt",
      content: "Published content.",
      imageUrl: null,
      author: "Trynext Team",
      authorBio: null,
      authorAvatarUrl: null,
      category: "Lifestyle",
      tags: [],
      published: true,
      featured: false,
      readingTimeOverride: null,
      viewCount: 0,
      createdAt: new Date("2026-11-28T12:00:00.000Z"),
      updatedAt: new Date("2026-11-28T12:00:00.000Z"),
    };
    state.posts = [publishedPost, {
      ...publishedPost,
      id: 42,
      title: "A hidden draft",
      slug: "known-draft-post",
      published: false,
    }];
  });

  it("returns a populated published listing and the known slug publicly", async () => {
    const list = await request(app).get("/api/blog?published=true");
    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect(list.body.posts.map((post: any) => post.slug)).toEqual(["known-published-post"]);
    expect(list.body.posts[0].published).toBe(true);

    const detail = await request(app).get("/api/blog/known-published-post");
    expect(detail.status).toBe(200);
    expect(detail.body.slug).toBe("known-published-post");
    expect(detail.body.published).toBe(true);

    const draft = await request(app).get("/api/blog/known-draft-post");
    expect(draft.status).toBe(404);
  });

  it("returns 404 for an unknown public slug", async () => {
    const response = await request(app).get("/api/blog/not-a-published-post");
    expect(response.status).toBe(404);
  });
});
