import type { ReactNode } from "react";
import { STAGES, type StageName } from "./cast";
import { StageRing } from "./StageRing";

export interface PageStageProps { title: ReactNode; text?: ReactNode; stage: StageName; children?: ReactNode; slim?: boolean;
  /** The page has no room for the menu of its own, so the stage leaves it. */
  header?: boolean }

/** Keeps words like "T-shirt" on one line. */
const whole = (title: ReactNode) => typeof title === "string" ? title.split(/(\S+-\S+)/).map((part, index) => index % 2 ? <span key={index} className="whitespace-nowrap">{part}</span> : part) : title;

/** The lit stage at the top of a page: the heading and real products that turn. */
export default function PageStage({ title, text, stage, children, slim, header }: PageStageProps) {
  return (
    <section className="page-stage" data-slim={slim || undefined} data-header={header || undefined} data-testid="page-stage">
      <div className="stage-beam" aria-hidden="true" />
      <div className="page-stage-copy">
        <h1 className="font-display font-black">{whole(title)}</h1>
        {text && <p>{text}</p>}
        {children && <div className="stage-actions">{children}</div>}
      </div>
      <div className="page-stage-show"><StageRing photos={STAGES[stage]} label="Products on a stage. Drag or use the arrow keys to turn." fill={slim ? [0.8, 0.84] : [0.66, 0.84]} /></div>
    </section>
  );
}
