import { describe, expect, it, vi } from "vitest";
import express from "express";
import request from "supertest";
import productDraftProposalsRouter, { getProductDraftPage } from "./productDraftProposals";

vi.mock("../middlewares/adminAuth", () => ({
  requireAdmin: (req: any, res: any, next: any) => {
    if (req.headers.authorization === "Bearer test-admin") next();
    else res.status(401).json({ error: "unauthorized" });
  },
}));

const app = express();
app.use("/api", productDraftProposalsRouter);

const auth = { Authorization: "Bearer test-admin" };

describe("review-only product draft proposals", () => {
  it("keeps the proposal catalog behind admin authentication", async () => {
    const response = await request(app).get("/api/admin/catalog/product-drafts");
    expect(response.status).toBe(401);
  });

  it("returns six families, ten drafts per family, and review-only flags", async () => {
    const response = await request(app).get("/api/admin/catalog/product-drafts?limit=60").set(auth);
    expect(response.status).toBe(200);
    expect(response.body.total).toBe(60);
    expect(response.body.families).toHaveLength(6);
    expect(response.body.families.every((family: any) => family.count === 10)).toBe(true);
    expect(response.body.drafts).toHaveLength(60);
    expect(response.body.drafts.every((draft: any) =>
      draft.reviewStatus === "draft-proposal" &&
      draft.customerFacing === false &&
      draft.importable === false &&
      draft.purchasable === false,
    )).toBe(true);
  });

  it("paginates proposals deterministically and clamps out-of-range pages", () => {
    const page = getProductDraftPage(3, 12);
    expect(page.page).toBe(3);
    expect(page.totalPages).toBe(5);
    expect(page.drafts).toHaveLength(12);
    expect(page.drafts[0].draftId).toBe("TN-DRAFT-025");

    const last = getProductDraftPage(99, 12);
    expect(last.page).toBe(5);
    expect(last.drafts).toHaveLength(12);
  });

  it("supports review-only draft detail without creating a product row", async () => {
    const response = await request(app).get("/api/admin/catalog/product-drafts/TN-DRAFT-051").set(auth);
    expect(response.status).toBe(200);
    expect(response.body.family).toBe("white-sublimation-water-bottle");
    expect(response.body.priceProposal).toEqual({ min: 699, max: 750, currency: "BDT" });
    expect(response.body.customerFacing).toBe(false);
    expect(response.body.importable).toBe(false);
    expect(response.body.purchasable).toBe(false);
  });

  it("does not expose unknown draft details", async () => {
    const response = await request(app).get("/api/admin/catalog/product-drafts/TN-DRAFT-999").set(auth);
    expect(response.status).toBe(404);
  });
});
