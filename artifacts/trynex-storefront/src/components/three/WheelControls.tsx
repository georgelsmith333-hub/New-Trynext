import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const BUTTON = "wheel-button grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-gray-950 shadow-[0_8px_22px_-8px_rgba(60,24,4,0.45)] ring-1 ring-black/5 transition-transform active:scale-95";

/** Previous, pause and next for everything that turns by itself. */
export function WheelControls({ what, paused, onPause, onTurn, showPause = true, children }: { what: string; paused: boolean; onPause: (paused: boolean) => void; onTurn: (steps: number) => void; showPause?: boolean; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-center gap-3">
      <button type="button" className={BUTTON} onClick={() => onTurn(-1)} aria-label={`Previous ${what}`}><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
      {children}
      {showPause && <button type="button" className={BUTTON} onClick={() => onPause(!paused)} aria-label={paused ? "Play the movement" : "Pause the movement"}>{paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}</button>}
      <button type="button" className={BUTTON} onClick={() => onTurn(1)} aria-label={`Next ${what}`}><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
    </div>
  );
}
