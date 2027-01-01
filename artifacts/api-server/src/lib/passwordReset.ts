import * as crypto from "crypto";
import { db, customerPasswordResetTokensTable } from "@workspace/db";
import { and, eq, isNull } from "drizzle-orm";
import { getStorefrontUrl } from "./storefrontUrl";

/**
 * Cancels older reset links for the customer and makes a new one that works
 * once, for one hour. The token sits after "#" so it is never sent to a server
 * or to analytics as part of the page address.
 */
export async function createPasswordResetLink(customerId: number): Promise<string> {
  await db.update(customerPasswordResetTokensTable)
    .set({ usedAt: new Date() })
    .where(and(eq(customerPasswordResetTokensTable.customerId, customerId), isNull(customerPasswordResetTokensTable.usedAt)));
  const rawToken = crypto.randomBytes(32).toString("hex");
  await db.insert(customerPasswordResetTokensTable).values({
    customerId,
    tokenHash: crypto.createHash("sha256").update(rawToken).digest("hex"),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });
  return `${getStorefrontUrl()}/reset-password#token=${rawToken}`;
}
