import { Shield, RotateCcw, Truck, BadgeCheck } from "lucide-react";
import { useAcceptedWallets } from "@/lib/paymentNames";

const WALLET_STYLE = {
  bKash: { background: "rgba(226,19,110,0.08)", color: "#be0f5c" },
  Nagad: { background: "rgba(247,148,29,0.1)", color: "#b45309" },
  Rocket: { background: "rgba(140,52,148,0.1)", color: "#7b2b83" },
  uPay: { background: "rgba(29,78,216,0.1)", color: "#1d4ed8" },
};

export function TrustBadges() {
  const wallets = useAcceptedWallets();
  const badges = [
    { icon: Shield, label: "SSL Secure", sub: "256-bit encrypted" },
    { icon: RotateCcw, label: "7-Day Returns", sub: "Faulty or wrong items" },
    { icon: Truck, label: "25% Advance Only", sub: "Rest paid on delivery" },
    { icon: BadgeCheck, label: "Custom-Made Orders", sub: "Artwork reviewed before production" },
  ];

  return (
    <div className="mb-4 p-3 rounded-2xl" style={{ background: "rgba(0,0,0,0.02)", border: "1px solid #f3f4f6" }}>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {badges.map(({ icon: Icon, label, sub }) => (
          <div
            key={label}
            className="flex items-center gap-2 p-2 rounded-xl bg-white"
            style={{ border: "1px solid #f3f4f6" }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: "rgba(232,93,4,0.08)" }}
            >
              <Icon className="w-4 h-4" style={{ color: "#E85D04" }} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-gray-800 leading-tight truncate">{label}</p>
              <p className="text-[10px] text-gray-400 leading-tight truncate">{sub}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">We accept:</span>
        {wallets.map((name) => <span key={name} className="text-[11px] font-black px-2 py-0.5 rounded" style={WALLET_STYLE[name]}>{name}</span>)}
      </div>
    </div>
  );
}
