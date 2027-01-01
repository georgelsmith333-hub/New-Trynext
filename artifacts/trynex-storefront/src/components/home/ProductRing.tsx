import { useMemo, useRef } from "react";
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import type { Product } from "@workspace/api-client-react";
import { WheelControls } from "@/components/three/WheelControls";
import { ringSpot } from "@/components/three/wheel";
import { useStill } from "@/components/three/motion";
import { useWheel } from "@/components/three/useWheel";
import { cutoutName, cutoutUrl } from "@/data/cutouts";
import { formatPrice } from "@/lib/utils";

/** One product of every kind in turn, so a mug stands between a hoodie and a cap. Only products with a cut-out photo. */
export function ringProducts(products: Product[], limit = 10): Product[] {
  const kinds = new Map<unknown, Product[]>();
  for (const product of products) if (cutoutName(product.imageUrl)) kinds.set(product.categoryId, [...(kinds.get(product.categoryId) ?? []), product]);
  const rows = [...kinds.values()], picked: Product[] = [];
  for (let round = 0; picked.length < limit && rows.some((row) => row[round]); round++) for (const row of rows) if (row[round] && picked.length < limit) picked.push(row[round]);
  return picked;
}

/** Best sellers on a round table that turns. Drag it, or tap a product to bring it to the front. */
export function ProductRing({ products, title }: { products: Product[]; title?: string }) {
  const items = useMemo(() => ringProducts(products), [products]);
  // The table is its own component, so its drag and turning start when the products are there.
  return items.length < 5 ? null : <RingTable items={items} title={title} />;
}

function RingTable({ items, title }: { items: Product[]; title?: string }) {
  const stage = useRef<HTMLUListElement>(null);
  const still = useStill();
  const wheel = useWheel(stage, {
    count: items.length, drift: 0.16, still,
    spot: (d, { stage: width, card }) => ringSpot(d, items.length, Math.min(width / 2 - card * 0.3, card * 2.05)),
  });
  const front = items[wheel.front] ?? items[0];
  const price = Number(front.discountPrice) > 0 && Number(front.discountPrice) < Number(front.price) ? Number(front.discountPrice) : Number(front.price);

  return (
    <section className="product-ring" data-testid="section-product-ring" aria-labelledby="ring-heading">
      <div className="container-wide mx-auto text-center">
        <h2 id="ring-heading" className="font-display text-3xl font-black leading-[1.05] tracking-tight text-gray-950 sm:text-5xl">{title || "Turn the table. Pick yours."}</h2>
        <p className="mx-auto mt-3 max-w-lg text-base leading-7 text-gray-600">Drag to turn. Tap a product to bring it to the front.</p>
      </div>
      <div className="ring-room">
        <div className="ring-table" aria-hidden="true" />
        <ul ref={stage} className="ring-stage" role="group" aria-label="Best selling products. Use the arrow keys to turn." tabIndex={0}>
          {items.map((product, index) => (
            <li key={product.id} data-wheel-card className="ring-item">
              <Link href={`/product/${product.slug || product.id}`} draggable={false} tabIndex={index === wheel.front ? 0 : -1} aria-hidden={index !== wheel.front} aria-label={product.name}
                onClick={(event) => { if (index !== wheel.front) { event.preventDefault(); wheel.show(index); } }}>
                <img src={wheel.near ? cutoutUrl(cutoutName(product.imageUrl)!) : undefined} alt="" width={800} height={800} decoding="async" draggable={false} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="container-wide relative mx-auto">
        <WheelControls what="product" paused={wheel.paused} onPause={wheel.setPaused} onTurn={wheel.turn} showPause={!still} />
        <div className="mt-5 flex flex-col items-center gap-4 text-center" aria-live="off">
          <p className="min-h-[3.5rem]"><span className="block font-display text-xl font-black leading-tight text-gray-950">{front.name}</span><span className="mt-1 block text-lg font-black text-orange-700">{formatPrice(price)}</span></p>
          <Link href={`/product/${front.slug || front.id}`} className="storefront-motion-target inline-flex min-h-12 items-center gap-2 rounded-2xl bg-gray-950 px-7 text-sm font-black text-white hover:bg-gray-800">See this product <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
