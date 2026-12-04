import { Router, type IRouter } from "express";
import { asc, eq, sql } from "drizzle-orm";
import type { ProductDraftProposal } from "@workspace/db";
import { requireAdmin } from "../middlewares/adminAuth";
import { productDraftProposalManifest } from "../catalog/productDraftProposals";

export const PRODUCT_DRAFT_PAGE_SIZE = 12;

function pageBounds(rawPage: unknown, rawLimit: unknown) {
  const page = Math.max(1, parseInt(String(rawPage ?? "1"), 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(String(rawLimit ?? PRODUCT_DRAFT_PAGE_SIZE), 10) || PRODUCT_DRAFT_PAGE_SIZE));
  return { page, limit, offset: (page - 1) * limit };
}

export function getProductDraftPage(page: number, limit: number) {
  const total = productDraftProposalManifest.drafts.length;
  const totalPages = Math.ceil(total / limit);
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  const start = (safePage - 1) * limit;
  return {
    drafts: productDraftProposalManifest.drafts.slice(start, start + limit),
    page: safePage,
    limit,
    total,
    totalPages,
  };
}

function mapDraftRow(row: ProductDraftProposal) {
  return {
    draftId: row.draftId,
    family: row.family,
    categorySlug: row.categorySlug,
    categoryName: row.categoryName,
    name: row.name,
    slug: row.slug,
    designConcept: row.designConcept,
    priceProposal: {
      min: Number(row.priceMin),
      max: Number(row.priceMax),
      currency: row.currency,
    },
    reviewStatus: row.reviewStatus,
    customerFacing: false,
    importable: false,
    purchasable: false,
    imageStatus: row.imageStatus,
    unresolvedFacts: Array.isArray(row.unresolvedFacts) ? row.unresolvedFacts : productDraftProposalManifest.unresolvedFacts,
    sourceNote: row.sourceNote,
    familyPosition: row.familyPosition,
  };
}

async function getDatabaseProductDraftPage(page: number, limit: number) {
  const { db, productDraftProposalsTable } = await import("@workspace/db");
  const countResult = await db.select({ count: sql<number>`count(*)::int` }).from(productDraftProposalsTable);
  const total = Number(countResult[0]?.count ?? 0);
  if (total === 0) return null;
  const totalPages = Math.ceil(total / limit);
  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));
  const rows = await db
    .select()
    .from(productDraftProposalsTable)
    .orderBy(asc(productDraftProposalsTable.family), asc(productDraftProposalsTable.familyPosition))
    .limit(limit)
    .offset((safePage - 1) * limit);
  return {
    drafts: rows.map(mapDraftRow),
    page: safePage,
    limit,
    total,
    totalPages,
  };
}

const router: IRouter = Router();

router.get("/admin/catalog/product-drafts", requireAdmin, async (req, res) => {
  const { page, limit } = pageBounds(req.query.page, req.query.limit);
  let pageData;
  try {
    pageData = await getDatabaseProductDraftPage(page, limit);
  } catch (error) {
    console.warn("[product-drafts] database staging read unavailable; using manifest fallback", error);
  }
  pageData ??= getProductDraftPage(page, limit);
  res.set("Cache-Control", "no-store");
  res.json({
    manifestVersion: productDraftProposalManifest.manifestVersion,
    status: productDraftProposalManifest.status,
    customerFacing: false,
    importable: false,
    purchasable: false,
    currency: productDraftProposalManifest.currency,
    intendedFutureProductCount: productDraftProposalManifest.intendedFutureProductCount,
    families: productDraftProposalManifest.families,
    unresolvedFacts: productDraftProposalManifest.unresolvedFacts,
    ...pageData,
  });
});

router.get("/admin/catalog/product-drafts/:draftId", requireAdmin, async (req, res) => {
  const draftId = String(req.params.draftId);
  let draft;
  try {
    const { db, productDraftProposalsTable } = await import("@workspace/db");
    const rows = await db
      .select()
      .from(productDraftProposalsTable)
      .where(eq(productDraftProposalsTable.draftId, draftId))
      .limit(1);
    draft = rows[0] ? mapDraftRow(rows[0]) : undefined;
  } catch (error) {
    console.warn("[product-drafts] database detail read unavailable; using manifest fallback", error);
  }
  draft ??= productDraftProposalManifest.drafts.find((candidate) => candidate.draftId === draftId);
  if (!draft) {
    res.status(404).json({ error: "not_found", message: "Draft proposal not found" });
    return;
  }
  res.set("Cache-Control", "no-store");
  res.json({
    ...draft,
    status: "review-only",
    customerFacing: false,
    importable: false,
    purchasable: false,
  });
});

export default router;
