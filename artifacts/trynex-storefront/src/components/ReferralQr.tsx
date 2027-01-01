import { useEffect, useState } from "react";
import { Download } from "lucide-react";

/** QR code for a referral link, drawn in the browser, with a PNG that really downloads. */
export function ReferralQr({ url, note }: { url: string; note: string }) {
  const [png, setPng] = useState("");

  useEffect(() => {
    let live = true;
    void import("qrcode")
      .then(({ default: QRCode }) => QRCode.toDataURL(url, { width: 800, margin: 2, color: { dark: "#9a3412", light: "#ffffff" } }))
      .then((data) => { if (live) setPng(data); })
      .catch(() => { if (live) setPng(""); });
    return () => { live = false; };
  }, [url]);

  if (!png) return null;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <img src={png} alt="QR code for your referral link" width={128} height={128} className="h-32 w-32 shrink-0 rounded-xl border border-gray-100" />
      <div className="text-center sm:text-left">
        <p className="text-sm font-bold text-gray-900">Your QR code</p>
        <p className="mb-3 mt-1 text-xs text-gray-500">{note}</p>
        <a href={png} download="trynext-referral-qr.png" className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-orange-50 px-4 text-xs font-bold text-orange-700 hover:bg-orange-100">
          <Download className="h-4 w-4" aria-hidden="true" /> Download QR code
        </a>
      </div>
    </div>
  );
}
