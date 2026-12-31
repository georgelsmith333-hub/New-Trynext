import { useState } from "react";
import { Pause, Play } from "lucide-react";

// A slowly moving wall of real catalogue products. The photos are the light
// card copies in public/product-cards. Decorative: every product is linked
// from the showcase further down the page.

const COLUMNS = [
  ["draft-short-sleeve-t-shirt-sunset-over-bengal", "draft-hoodie-night-market", "draft-mug-morning-dhaka", "draft-cap-good-energy", "draft-long-sleeve-shirt-rainy-day-club"],
  ["draft-hoodie-cloud-break", "draft-mug-bengal-sun", "graphic-print-tee", "draft-long-sleeve-shirt-heritage-type", "draft-cap-weekend-route"],
  ["draft-cap-dhaka-coordinates", "draft-short-sleeve-t-shirt-old-town-lettering", "draft-hoodie-city-shelter", "draft-mug-small-joys", "draft-long-sleeve-shirt-river-current"],
];
const src = (name: string) => `/product-cards/${name}.webp`;

function Photo({ name, eager }: { name: string; eager?: boolean }) {
  return <img src={src(name)} alt="" width={320} height={320} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} className="hero-wall-photo" />;
}

export function HeroWall({ still }: { still: boolean }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="hero-wall" data-paused={paused || still}>
      <div className="hero-wall-stage hero-depth" aria-hidden="true">
        {COLUMNS.map((names, column) => (
          <div key={names[0]} className="hero-wall-column" data-reverse={column === 1}>
            {[...names, ...names].map((name, index) => <Photo key={index} name={name} eager={index < 2} />)}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play the moving photos" : "Pause the moving photos"} className="hero-wall-pause">
        {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );
}
