import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { EnquiryBar } from "@/components/enquiry/EnquiryBar";
import { enquiryMessage, useEnquiry } from "@/components/enquiry/useEnquiry";
import { HAMPER_MOODS, type HamperMood } from "@/data/hamperIdeas";
import { useCatalog } from "@/lib/catalogExtras";
import { formatPrice } from "@/lib/utils";

const FIRST = 9;
const BUDGETS = ["Under ৳2,000", "৳2,000 – ৳4,000", "৳4,000 – ৳7,000", "Above ৳7,000"];

/** Mixed hampers quoted for the customer's date, budget and flowers of the day. */
export function HamperIdeas() {
  const { hampers } = useCatalog();
  const [mood, setMood] = useState<HamperMood | "all">("all");
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [all, setAll] = useState(false);
  const enquiry = useEnquiry("trynext_hamper_list");
  const today = new Date(Date.now() + 6 * 3_600_000).toISOString().slice(0, 10);
  const shown = hampers.filter((item) => mood === "all" || item.mood === mood);

  return (
    <section id="ideas" className="scroll-mt-24" aria-labelledby="hamper-ideas-heading">
      <h2 id="hamper-ideas-heading" className="font-display text-3xl font-black tracking-tight text-gray-900 sm:text-5xl">Flowers, chocolate, balloons and something personal</h2>
      <p className="mt-3 max-w-2xl text-gray-600">{hampers.length} mixed hampers, put together after you order. Flowers change price with the season, so these are starting prices and we confirm yours for the date. You can swap anything inside.</p>

      <div className="mt-7 grid gap-5 rounded-[2rem] bg-orange-50 p-5 sm:grid-cols-[1.6fr_1fr] sm:p-7">
        <div>
          <p className="font-black text-gray-900" id="budget-label">Your budget</p>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-labelledby="budget-label">
            {BUDGETS.map((item) => <button key={item} type="button" aria-pressed={budget === item} onClick={() => setBudget(budget === item ? "" : item)} className={`min-h-11 rounded-full px-4 text-sm font-bold ${budget === item ? "bg-orange-700 text-white" : "bg-white text-gray-800 ring-1 ring-orange-200 hover:ring-orange-500"}`}>{item}</button>)}
          </div>
        </div>
        <label className="font-black text-gray-900">Delivery date
          <input type="date" min={today} value={date} onChange={(event) => setDate(event.target.value)} className="mt-3 h-12 w-full rounded-2xl border border-orange-200 bg-white px-4 font-semibold focus:border-orange-500 focus:outline-none" />
        </label>
      </div>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" style={{ scrollbarWidth: "none" }} role="group" aria-label="Occasion">
        {[{ id: "all" as const, label: "All" }, ...HAMPER_MOODS].map((item) => <button key={item.id} type="button" aria-pressed={mood === item.id} onClick={() => setMood(item.id)} className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-bold ${mood === item.id ? "bg-gray-950 text-white" : "bg-gray-100 text-gray-700 hover:bg-orange-50"}`}>{item.label}</button>)}
      </div>

      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {(all ? shown : shown.slice(0, FIRST)).map((idea, index) => {
          const chosen = enquiry.quantityOf(idea.slug) > 0;
          return (
            <motion.li key={idea.slug} id={idea.slug} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, delay: (index % 3) * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className={`bento-card flex flex-col overflow-hidden rounded-[2rem] bg-white transition-shadow ${chosen ? "ring-2 ring-orange-600" : "ring-1 ring-black/10"}`}>
              <div className="overflow-hidden">{idea.imageUrl ? <img src={idea.imageUrl} alt={idea.name} width={1000} height={753} loading="lazy" decoding="async" className="bento-photo block aspect-[11/9] w-full object-cover" /> : <span className="grid aspect-[11/9] w-full place-items-center px-6 text-center font-display text-2xl font-black text-white" style={{ background: idea.colors[0] }}>{idea.name}</span>}</div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-black leading-tight text-gray-950">{idea.name}</h3>
                <p lang="bn" className="mt-0.5 text-sm font-semibold text-orange-800">{idea.nameBn}</p>
                <p className="mt-2 text-sm leading-6 text-gray-600">{idea.line}</p>
                <ul className="mt-4 space-y-1.5 text-sm font-medium text-gray-800">{idea.items.map((item) => <li key={item} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: idea.colors[0] }} />{item}</li>)}</ul>
                <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                  <span className="text-sm font-black text-gray-950">{idea.soldOut ? "Not available now" : idea.price ? <>From {formatPrice(idea.price)}{idea.oldPrice ? <s className="ml-1.5 text-xs font-semibold text-gray-400">{formatPrice(idea.oldPrice)}</s> : null}</> : "Priced for your date"}</span>
                  <button type="button" disabled={idea.soldOut && !chosen} aria-pressed={chosen} aria-label={`${chosen ? "Remove" : "Choose"} ${idea.name}`} onClick={() => enquiry.change(idea, chosen ? -enquiry.quantityOf(idea.slug) : 1)} className={`inline-flex min-h-11 items-center gap-1.5 rounded-2xl px-4 text-sm font-black ${chosen ? "bg-orange-700 text-white" : "bg-gray-950 text-white hover:bg-gray-800 disabled:bg-gray-200 disabled:text-gray-500"}`}>
                    {chosen ? <Check className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}{chosen ? "Chosen" : "Choose"}
                  </button>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ul>
      {!all && shown.length > FIRST && <button type="button" onClick={() => setAll(true)} className="mx-auto mt-8 flex min-h-12 items-center rounded-2xl bg-gray-950 px-7 font-black text-white hover:bg-gray-800">Show all {shown.length} hampers</button>}
      <p className="mt-5 text-xs leading-5 text-gray-500">Photos show the mood or one part of the gift, not a finished hamper. Wrapping, flowers and brands will differ. We send a photo of similar work or the finished hamper on WhatsApp. Fresh flowers, cakes and balloons depend on your area, so please ask before planning a delivery outside Dhaka.</p>
      <EnquiryBar count={enquiry.count} onClear={enquiry.clear} total={enquiry.lines.reduce((sum, line) => sum + (hampers.find((item) => item.slug === line.slug)?.price ?? 0) * line.quantity, 0)} noun={["hamper chosen", "hampers chosen"]} message={enquiryMessage("Hi Trynext, please tell me the price of:", enquiry.lines, [budget && `Budget: ${budget}`, date && `Delivery date: ${date}`])} />
    </section>
  );
}
