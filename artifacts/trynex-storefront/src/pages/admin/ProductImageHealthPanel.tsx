import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle, ChevronDown, ImageIcon } from "lucide-react";
import {
  auditProductImages,
  summarizeImageHealth,
  IMAGE_ISSUE_LABELS,
  type ImageHealthProduct,
  type ProductImageIssue,
} from "@/lib/product-image-health";

const SEVERITY_ORDER = { high: 0, medium: 1, low: 2 } as const;
const SEVERITY_STYLE = {
  high: "border-red-200 bg-red-50 text-red-700",
  medium: "border-amber-200 bg-amber-50 text-amber-800",
  low: "border-slate-200 bg-slate-50 text-slate-600",
} as const;

interface Props {
  products: readonly ImageHealthProduct[];
  onEdit?: (productId: number) => void;
}

/**
 * Shows, from the live catalogue the admin already loaded, which products have
 * image problems (missing, shared, stock, externally hosted, single-picture).
 * Read-only: it never changes a product.
 */
export function ProductImageHealthPanel({ products, onEdit }: Props) {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<ProductImageIssue | "all">("all");

  const rows = useMemo(() => auditProductImages(products), [products]);
  const summary = useMemo(() => summarizeImageHealth(rows), [rows]);

  const issueKinds = (Object.keys(IMAGE_ISSUE_LABELS) as ProductImageIssue[])
    .filter((kind) => summary.counts[kind] > 0)
    .sort((a, b) => SEVERITY_ORDER[IMAGE_ISSUE_LABELS[a].severity] - SEVERITY_ORDER[IMAGE_ISSUE_LABELS[b].severity]);

  const flagged = rows
    .filter((row) => row.issues.length > 0 && (filter === "all" || row.issues.includes(filter)))
    .sort((a, b) => a.name.localeCompare(b.name));

  if (products.length === 0) return null;
  const urgent = summary.counts["no-image"] + summary.counts.placeholder + summary.counts["retired-mockup"];

  return (
    <section className="admin-panel overflow-hidden" aria-label="Product image health" data-testid="panel-image-health">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-3 p-4 text-left"
        data-testid="button-toggle-image-health"
      >
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${urgent > 0 ? "bg-red-50 text-red-600" : summary.withIssues > 0 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}>
          {summary.withIssues === 0 ? <CheckCircle className="h-5 w-5" /> : urgent > 0 ? <AlertTriangle className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-black">Image health</span>
          <span className="block text-xs text-[#788277]" data-testid="text-image-health-summary">
            {summary.healthy} of {summary.total} products have a complete, self-hosted gallery
            {urgent > 0 ? ` · ${urgent} need urgent attention` : ""}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 text-[#8b948a] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="border-t border-[#e8ede6] p-4">
          {issueKinds.length === 0 ? (
            <p className="text-sm text-emerald-700">Every product has a primary image, a gallery and Trynext-hosted pictures.</p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by image issue">
                <button type="button" onClick={() => setFilter("all")} aria-pressed={filter === "all"} className={`rounded-full border px-3 py-1 text-xs font-bold ${filter === "all" ? "border-[#e85d04] bg-[#fff1e6] text-[#c94e00]" : "border-[#dfe5dd] bg-white text-[#687468]"}`}>
                  All issues ({summary.withIssues})
                </button>
                {issueKinds.map((kind) => (
                  <button key={kind} type="button" onClick={() => setFilter(kind)} aria-pressed={filter === kind} title={IMAGE_ISSUE_LABELS[kind].hint} className={`rounded-full border px-3 py-1 text-xs font-bold ${filter === kind ? "border-[#e85d04] bg-[#fff1e6] text-[#c94e00]" : SEVERITY_STYLE[IMAGE_ISSUE_LABELS[kind].severity]}`}>
                    {IMAGE_ISSUE_LABELS[kind].label} ({summary.counts[kind]})
                  </button>
                ))}
              </div>
              {filter !== "all" && <p className="mt-2 text-xs text-[#788277]">{IMAGE_ISSUE_LABELS[filter].hint}</p>}

              <ul className="mt-3 max-h-80 divide-y divide-[#eef2ec] overflow-y-auto rounded-xl border border-[#e8ede6]" data-testid="list-image-health">
                {flagged.map((row) => (
                  <li key={row.id} className="flex flex-wrap items-center gap-2 px-3 py-2 text-xs">
                    <span className="min-w-0 flex-1 truncate font-bold text-[#273127]">{row.name}</span>
                    <span className="text-[#8b948a]">{row.imageCount} image{row.imageCount === 1 ? "" : "s"}</span>
                    {row.issues.map((issue) => (
                      <span key={issue} className={`rounded-full border px-2 py-0.5 font-bold ${SEVERITY_STYLE[IMAGE_ISSUE_LABELS[issue].severity]}`}>
                        {IMAGE_ISSUE_LABELS[issue].label}
                      </span>
                    ))}
                    {row.sharedWith.length > 0 && <span className="text-[#8b948a]">shares with {row.sharedWith.slice(0, 2).join(", ")}{row.sharedWith.length > 2 ? "…" : ""}</span>}
                    {onEdit && (
                      <button type="button" onClick={() => onEdit(row.id)} className="rounded-lg border border-[#dfe5dd] px-2 py-1 font-bold text-[#c94e00] hover:bg-[#fff7f0]">
                        Edit
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </section>
  );
}
