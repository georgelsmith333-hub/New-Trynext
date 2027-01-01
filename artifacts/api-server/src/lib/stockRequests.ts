import { db, adminActivityLogsTable } from "@workspace/db";
import { and, eq, sql } from "drizzle-orm";
import { logger } from "./logger";
import { emailIsConfigured, sendBackInStockEmail } from "./email";
import { tgSend } from "./telegram";
import { getStorefrontUrl } from "./storefrontUrl";

/*
 * "Tell me when it is back" requests. They live in the activity log (entity
 * "stock_request"), next to contact messages, so the admin can read them in
 * Admin > Activity Log without a database change.
 */
const ENTITY = "stock_request";

const waitingFor = (productId: number) => and(
  eq(adminActivityLogsTable.entity, ENTITY),
  eq(adminActivityLogsTable.action, "create"),
  eq(adminActivityLogsTable.entityId, String(productId)),
  sql`${adminActivityLogsTable.after}->>'notifiedAt' IS NULL`,
);

export async function saveStockRequest(productId: number, email: string): Promise<void> {
  const [already] = await db.select({ id: adminActivityLogsTable.id }).from(adminActivityLogsTable)
    .where(and(waitingFor(productId), sql`${adminActivityLogsTable.after}->>'email' = ${email}`)).limit(1);
  if (already) return;
  await db.insert(adminActivityLogsTable).values({
    adminId: null,
    action: "create",
    entity: ENTITY,
    entityId: String(productId),
    entityName: `Waiting for product #${productId}`,
    before: null,
    after: { email, requestedAt: new Date().toISOString() },
  });
}

/** Called when a product goes from no stock to some stock. Never throws. */
export async function notifyBackInStock(product: { id: number; name: string; slug: string | null }): Promise<void> {
  try {
    const waiting = await db.select().from(adminActivityLogsTable).where(waitingFor(product.id)).limit(200);
    if (waiting.length === 0) return;
    const url = `${getStorefrontUrl()}/product/${product.slug || product.id}`;
    let emailed = 0;
    if (emailIsConfigured()) {
      for (const row of waiting) {
        const after = (row.after ?? {}) as { email?: string };
        if (!after.email || !(await sendBackInStockEmail(after.email, { name: product.name, url }))) continue;
        emailed += 1;
        await db.update(adminActivityLogsTable)
          .set({ after: { ...after, notifiedAt: new Date().toISOString() } })
          .where(eq(adminActivityLogsTable.id, row.id));
      }
    }
    const left = waiting.length - emailed;
    await tgSend(`🔔 <b>Back in stock</b>\n\n📦 ${product.name.replace(/[<>&]/g, "")}\n✅ Emailed: ${emailed}${left ? `\n✋ Please message ${left} yourself: Admin → Activity Log, search "#${product.id}"` : ""}`);
  } catch (err) {
    logger.warn({ err, productId: product.id }, "Back-in-stock notice failed");
  }
}
