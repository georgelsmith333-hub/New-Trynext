import { Router, type IRouter } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "../middlewares/adminAuth";
import { logger } from "../lib/logger";
import { logActivity, getAdminId } from "../lib/activityLog";
import { getStorefrontUrl } from "../lib/storefrontUrl";
import { readSitemapUrls, submitIndexNow } from "../lib/sitemapPing";

const router: IRouter = Router();

// SEO operations target the customer-facing storefront. Do not derive this
// from API_PUBLIC_URL, which points at Render and produces invalid sitemap URLs.
const SITE_URL = getStorefrontUrl();
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;

async function getSetting(key: string): Promise<string | null> {
  const rows = await db
    .select({ value: settingsTable.value })
    .from(settingsTable)
    .where(eq(settingsTable.key, key))
    .limit(1);
  return rows[0]?.value ?? null;
}

async function setSetting(key: string, value: string): Promise<void> {
  await db
    .insert(settingsTable)
    .values({ key, value })
    .onConflictDoUpdate({ target: settingsTable.key, set: { value } });
}

router.get("/admin/seo/status", requireAdmin, async (_req, res) => {
  try {
    const lastPingAt = await getSetting("seoLastGooglePingAt");
    const lastPingStatus = await getSetting("seoLastGooglePingStatus");
    const gscServiceAccountConfigured = !!(await getSetting("seoGscServiceAccountEmail"));

    res.json({
      sitemapUrl: SITEMAP_URL,
      lastPingAt,
      lastPingStatus,
      gscServiceAccountConfigured,
    });
  } catch (err) {
    logger.error({ err }, "GET /api/admin/seo/status failed");
    res.status(500).json({ message: "Failed to load SEO status" });
  }
});

/**
 * Sends every page in the sitemap to IndexNow (Bing, Yandex, Seznam, Naver).
 * It replaces the old Google ping, which Google switched off in 2023.
 */
router.post("/admin/seo/submit-indexnow", requireAdmin, async (req, res) => {
  try {
    let ok = false;
    let message: string;
    try {
      const urls = await readSitemapUrls();
      if (urls.length === 0) throw new Error("The sitemap has no pages in it");
      const result = await submitIndexNow(urls);
      ok = result.ok;
      message = ok
        ? `${urls.length} pages sent to Bing and the other IndexNow search engines`
        : result.status === null ? "IndexNow could not be reached" : `IndexNow answered HTTP ${result.status}`;
    } catch (err) {
      message = err instanceof Error ? err.message : "Could not read the sitemap";
    }

    const now = new Date().toISOString();
    await setSetting("seoLastGooglePingAt", now);
    await setSetting("seoLastGooglePingStatus", `${ok ? "ok" : "error"}:${message}`);
    await logActivity({
      adminId: getAdminId(req),
      action: "update",
      entity: "setting",
      entityId: "sitemap",
      entityName: "IndexNow submission",
      after: { status: ok ? "ok" : "error", message },
    });
    res.json({ success: ok, message, pingAt: now });
  } catch (err) {
    logger.error({ err }, "POST /api/admin/seo/submit-indexnow failed");
    res.status(500).json({ message: "Failed to submit pages" });
  }
});

router.post("/admin/seo/submit-gsc", requireAdmin, async (req, res) => {
  try {
    const serviceAccountEmail = await getSetting("seoGscServiceAccountEmail");
    const serviceAccountKey = await getSetting("seoGscServiceAccountKey");

    if (!serviceAccountEmail || !serviceAccountKey) {
      return res.status(400).json({ message: "Google Search Console service account not configured" });
    }

    let privateKey: string;
    try {
      const parsed = JSON.parse(serviceAccountKey);
      privateKey = parsed.private_key ?? serviceAccountKey;
    } catch {
      privateKey = serviceAccountKey;
    }

    const jwtHeader = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
    const nowSec = Math.floor(Date.now() / 1000);
    const jwtPayload = Buffer.from(JSON.stringify({
      iss: serviceAccountEmail,
      scope: "https://www.googleapis.com/auth/webmasters",
      aud: "https://oauth2.googleapis.com/token",
      exp: nowSec + 3600,
      iat: nowSec,
    })).toString("base64url");

    const { createSign } = await import("crypto");
    const sign = createSign("RSA-SHA256");
    sign.update(`${jwtHeader}.${jwtPayload}`);
    const signature = sign.sign(privateKey, "base64url");
    const jwtToken = `${jwtHeader}.${jwtPayload}.${signature}`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: jwtToken,
      }),
    });

    if (!tokenRes.ok) {
      const errBody = await tokenRes.text();
      logger.error({ errBody }, "GSC token exchange failed");
      return res.status(502).json({ message: `Failed to get Google access token: ${errBody}` });
    }

    const { access_token } = await tokenRes.json() as { access_token: string };

    const siteEncoded = encodeURIComponent(SITE_URL + "/");
    const submitRes = await fetch(
      `https://www.googleapis.com/webmasters/v3/sites/${siteEncoded}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`,
      {
        method: "PUT",
        headers: { Authorization: `Bearer ${access_token}` },
      }
    );

    const submitOk = submitRes.ok;
    const submitStatus = submitRes.status;
    let submitMessage = submitOk
      ? "Sitemap successfully submitted to Google Search Console"
      : `Submission failed with HTTP ${submitStatus}`;

    if (!submitOk) {
      const body = await submitRes.text().catch(() => "");
      logger.warn({ submitStatus, body }, "GSC sitemap submission failed");
      submitMessage += body ? `: ${body.slice(0, 200)}` : "";
    }

    const submittedAt = new Date().toISOString();
    await setSetting("seoLastGooglePingAt", submittedAt);
    await setSetting("seoLastGooglePingStatus", submitOk ? `ok:${submitMessage}` : `error:${submitMessage}`);

    await logActivity({
      adminId: getAdminId(req),
      action: "update",
      entity: "setting",
      entityId: "sitemap",
      entityName: "Google Search Console Sitemap Submission",
      after: { success: submitOk, httpCode: submitStatus, message: submitMessage },
    });

    return res.json({ success: submitOk, message: submitMessage, httpCode: submitStatus, submittedAt });
  } catch (err: unknown) {
    logger.error({ err }, "POST /api/admin/seo/submit-gsc failed");
    return res.status(500).json({ message: err instanceof Error ? err.message : "Failed to submit sitemap to Google Search Console" });
  }
});

router.get("/admin/seo/gsc-config", requireAdmin, async (_req, res) => {
  try {
    const email = await getSetting("seoGscServiceAccountEmail");
    const keyConfigured = !!(await getSetting("seoGscServiceAccountKey"));
    res.json({
      configured: Boolean(email),
      serviceAccountEmail: email || null,
      serviceAccountKeyConfigured: keyConfigured,
    });
  } catch (err) {
    logger.error({ err }, "GET /api/admin/seo/gsc-config failed");
    res.status(500).json({ message: "Failed to read GSC config" });
  }
});

router.put("/admin/seo/gsc-config", requireAdmin, async (req, res) => {
  try {
    const { serviceAccountEmail, serviceAccountJson } = req.body as {
      serviceAccountEmail?: string;
      serviceAccountJson?: string;
    };

    if (!serviceAccountEmail && !serviceAccountJson) {
      return res.status(400).json({ message: "Nothing to save" });
    }

    if (serviceAccountEmail !== undefined) {
      await setSetting("seoGscServiceAccountEmail", serviceAccountEmail.trim());
    }

    if (serviceAccountJson !== undefined) {
      try {
        const parsed = JSON.parse(serviceAccountJson);
        if (parsed.client_email && !serviceAccountEmail) {
          await setSetting("seoGscServiceAccountEmail", parsed.client_email);
        }
        await setSetting("seoGscServiceAccountKey", serviceAccountJson);
      } catch {
        return res.status(400).json({ message: "Invalid JSON for service account key" });
      }
    }

    return res.json({ success: true });
  } catch (err) {
    logger.error({ err }, "PUT /api/admin/seo/gsc-config failed");
    return res.status(500).json({ message: "Failed to save GSC config" });
  }
});

router.delete("/admin/seo/gsc-config", requireAdmin, async (_req, res) => {
  try {
    await db.delete(settingsTable).where(eq(settingsTable.key, "seoGscServiceAccountEmail"));
    await db.delete(settingsTable).where(eq(settingsTable.key, "seoGscServiceAccountKey"));
    res.json({ success: true });
  } catch (err) {
    logger.error({ err }, "DELETE /api/admin/seo/gsc-config failed");
    res.status(500).json({ message: "Failed to remove GSC config" });
  }
});

export default router;
