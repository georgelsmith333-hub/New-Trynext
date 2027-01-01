import { useSiteSettings } from "@/context/SiteSettingsContext";

export type PaymentName = "bKash" | "Nagad" | "Rocket" | "uPay";

type WalletNumbers = { bkashNumber?: string; nagadNumber?: string; rocketNumber?: string; upayNumber?: string };

/** The mobile wallets a customer can really pay with: those with a number in Admin > Settings. */
export function acceptedWallets(settings: WalletNumbers): PaymentName[] {
  const all: [PaymentName, string | undefined][] = [
    ["bKash", settings.bkashNumber], ["Nagad", settings.nagadNumber], ["Rocket", settings.rocketNumber], ["uPay", settings.upayNumber],
  ];
  const ready = all.filter(([, number]) => number?.trim()).map(([name]) => name);
  // Settings not loaded yet: name the two wallets the shop has always taken.
  return ready.length > 0 ? ready : ["bKash", "Nagad"];
}

/** "bKash, Nagad and Rocket" */
export function joinNames(names: readonly string[], last = "and"): string {
  return names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} ${last} ${names[names.length - 1]}`;
}

export function useAcceptedWallets(): PaymentName[] {
  return acceptedWallets(useSiteSettings());
}
