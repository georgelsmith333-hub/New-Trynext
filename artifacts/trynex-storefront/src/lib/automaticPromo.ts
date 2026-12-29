// The spin wheel and the exit offer are separate features that both open by
// themselves. Without this gate they could cover the shop at the same moment,
// one on top of the other. A visit gets one automatic promotion at most, and
// none while another dialog (cart, quick view, menu) is open. Buttons that the
// customer presses are not limited.

const SEEN_KEY = "trynext_auto_promo_seen";
let seenInMemory = false;

export function automaticPromoAllowed(): boolean {
  if (seenInMemory) return false;
  try { if (sessionStorage.getItem(SEEN_KEY)) return false; } catch { /* storage blocked */ }
  return !document.querySelector('[role="dialog"][aria-modal="true"]');
}

export function markAutomaticPromo(): void {
  seenInMemory = true;
  try { sessionStorage.setItem(SEEN_KEY, "1"); } catch { /* storage blocked */ }
}
