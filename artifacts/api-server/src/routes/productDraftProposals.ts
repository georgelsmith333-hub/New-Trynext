import { Router, type IRouter } from "express";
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

const router: IRouter = Router();

router.get("/admin/catalog/product-drafts", requireAdmin, (req, res) => {
  const { page, limit } = pageBounds(req.query.page, req.query.limit);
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
    ...getProductDraftPage(page, limit),
  });
});

router.get("/admin/catalog/product-drafts/:draftId", requireAdmin, (req, res) => {
  const draft = productDraftProposalManifest.drafts.find((candidate) => candidate.draftId === req.params.draftId);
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
