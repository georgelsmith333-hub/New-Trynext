import { waNumber } from "@/lib/whatsapp";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useSiteSettings } from "@/context/SiteSettingsContext";

/** Sticky bar that sends the whole list in one message. */
export function EnquiryBar({ count, message, onClear, noun, total }: { total?: number; count: number; message: string; onClear: () => void; noun: [one: string, many: string] }) {
  const settings = useSiteSettings();
  const number = waNumber(settings.whatsappNumber, settings.phone);
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[45] mx-auto flex max-w-2xl items-center gap-3 rounded-3xl bg-gray-950 p-3 pl-5 text-white shadow-2xl"
          data-covers-floating role="region" aria-label="Your price list"
        >
          <div className="min-w-0 flex-1">
            <p className="font-black" aria-live="polite">{count} {count === 1 ? noun[0] : noun[1]}{total ? <span className="ml-2 text-orange-300">{formatPrice(total)}</span> : null}</p>
            <button type="button" onClick={onClear} className="min-h-8 text-xs font-semibold text-gray-300 underline underline-offset-2 hover:text-white">Clear list</button>
          </div>
          <a
            href={number ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : "/contact"}
            {...(number ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="storefront-motion-target inline-flex min-h-12 shrink-0 items-center gap-2 rounded-2xl bg-orange-600 px-4 font-black hover:bg-orange-500 sm:px-6"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" /> Order on WhatsApp
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
