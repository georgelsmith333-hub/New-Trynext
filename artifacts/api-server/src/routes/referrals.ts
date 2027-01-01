import { Router, type IRouter } from "express";
import { db, referralsTable } from "@workspace/db";
import { eq, sql, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/adminAuth";
import { extractCustomerToken, verifyCustomerToken } from "../lib/customerAuth";

const router: IRouter = Router();

const REFERRAL_DISCOUNT_PCT = 10;

// Older rows keep the email exactly as typed, so always compare in lower case.
const ownedBy = (email: string) => sql`lower(${referralsTable.ownerEmail}) = ${email}`;

const signedInEmail = (req: Parameters<typeof extractCustomerToken>[0]): string | null => {
  const token = extractCustomerToken(req);
  return (token && verifyCustomerToken(token)?.email?.toLowerCase().trim()) || null;
};

router.get("/referrals", requireAdmin, async (req, res) => {
  try {
    const referrals = await db.select().from(referralsTable).orderBy(desc(referralsTable.createdAt));
    res.json({ referrals });
  } catch (err) {
    req.log.error({ err }, "Failed to list referrals");
    res.status(500).json({ error: "internal_error", message: "Failed to list referrals" });
  }
});

router.post("/referrals", async (req, res) => {
  try {
    const ownerName = typeof req.body?.ownerName === "string" ? req.body.ownerName.trim().slice(0, 100) : "";
    const ownerEmail = typeof req.body?.ownerEmail === "string" ? req.body.ownerEmail.toLowerCase().trim().slice(0, 254) : "";
    const ownerPhone = typeof req.body?.ownerPhone === "string" ? req.body.ownerPhone.trim().slice(0, 30) : "";
    if (!ownerName || !ownerEmail.includes("@")) {
      res.status(400).json({ error: "validation_error", message: "Name and email are required" });
      return;
    }

    const existing = await db.select().from(referralsTable).where(ownedBy(ownerEmail));
    if (existing.length > 0) {
      const r = existing[0];
      // Anyone can type any email here, so give back the code (it is meant to
      // be shared) but never the owner's name, phone or earnings.
      res.json({ referral: { code: r.referralCode }, message: "You already have a referral code!" });
      return;
    }

    const referralCode = "TRYNEXT" + ownerName.replace(/[^\p{L}\p{N}]/gu, "").toUpperCase().slice(0, 6) + Math.random().toString(36).slice(2, 5).toUpperCase();

    const [referral] = await db.insert(referralsTable).values({
      referralCode,
      ownerName,
      ownerEmail,
      ownerPhone: ownerPhone || null,
    }).returning();

    res.status(201).json({ referral: { ...referral, code: referral.referralCode, totalUses: referral.usedCount ?? 0, totalEarnings: referral.totalEarnings ?? 0 }, message: "Your referral code has been created!" });
  } catch (err) {
    req.log.error({ err }, "Failed to create referral");
    res.status(500).json({ error: "internal_error", message: "Failed to create referral" });
  }
});

router.get("/referrals/check/:code", async (req, res) => {
  try {
    const code = req.params.code.toUpperCase().trim();
    const [referral] = await db.select().from(referralsTable).where(eq(referralsTable.referralCode, code));

    if (!referral || !referral.active) {
      res.status(404).json({ error: "invalid", message: "Invalid referral code" });
      return;
    }

    res.json({
      valid: true,
      code: referral.referralCode,
      discountPercent: REFERRAL_DISCOUNT_PCT,
      ownerName: referral.ownerName,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to check referral");
    res.status(500).json({ error: "internal_error", message: "Failed to check referral" });
  }
});

// The real checkout flow never calls this route: referral usage/earnings
// are credited atomically inside the order transaction itself, from the
// server-computed subtotal (see orders.ts, PROMO_INVALID/SELF_REFERRAL
// checks). This standalone endpoint was reachable with no auth and trusted
// a client-supplied orderTotal, letting anyone inflate a referrer's payable
// balance with no real order behind it. Admin-gated as a manual-correction
// tool only, with the same active-referral guard the real flow uses.
router.put("/referrals/:code/use", requireAdmin, async (req, res) => {
  try {
    const code = (req.params.code as string).toUpperCase().trim();
    const orderTotal = Number(req.body?.orderTotal);
    if (!Number.isFinite(orderTotal) || orderTotal <= 0) {
      res.status(400).json({ error: "validation_error", message: "orderTotal must be a positive number" });
      return;
    }

    const [referral] = await db.select().from(referralsTable).where(eq(referralsTable.referralCode, code));
    if (!referral || !referral.active) {
      res.status(404).json({ error: "invalid", message: "Invalid or inactive referral code" });
      return;
    }

    await db.update(referralsTable).set({
      usedCount: sql`COALESCE(used_count, 0) + 1`,
      totalEarnings: sql`COALESCE(total_earnings, 0) + ${Math.round(orderTotal * 0.10)}`,
    }).where(eq(referralsTable.referralCode, code));

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to use referral");
    res.status(500).json({ error: "internal_error", message: "Failed to update referral usage" });
  }
});

router.get("/referrals/my/:email", async (req, res) => {
  try {
    const email = req.params.email.toLowerCase().trim();
    if (signedInEmail(req) !== email) {
      res.status(401).json({ error: "unauthorized", message: "Sign in to see your referral earnings" });
      return;
    }
    const [referral] = await db.select().from(referralsTable).where(ownedBy(email));
    if (!referral) {
      res.json({ referral: null });
      return;
    }
    res.json({ referral: { ...referral, code: referral.referralCode, totalUses: referral.usedCount ?? 0, totalEarnings: referral.totalEarnings ?? 0 } });
  } catch (err) {
    req.log.error({ err }, "Failed to get referral by email");
    res.status(500).json({ error: "internal_error", message: "Failed" });
  }
});

router.patch("/referrals/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string, 10);
    if (!Number.isFinite(id)) { res.status(400).json({ error: "validation_error", message: "Invalid id" }); return; }
    const { active } = req.body as { active?: boolean };
    if (active === undefined) { res.status(400).json({ error: "validation_error", message: "active field required" }); return; }
    const [updated] = await db.update(referralsTable).set({ active: Boolean(active) }).where(eq(referralsTable.id, id)).returning();
    if (!updated) { res.status(404).json({ error: "not_found", message: "Referral not found" }); return; }
    res.json({ referral: updated });
  } catch (err) {
    req.log.error({ err }, "Failed to update referral");
    res.status(500).json({ error: "internal_error", message: "Failed to update referral" });
  }
});

router.delete("/referrals/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id as string, 10);
    if (!Number.isFinite(id) || id <= 0) {
      res.status(400).json({ error: "validation_error", message: "Invalid referral id" });
      return;
    }
    await db.delete(referralsTable).where(eq(referralsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete referral");
    res.status(500).json({ error: "internal_error", message: "Failed to delete referral" });
  }
});

export default router;
