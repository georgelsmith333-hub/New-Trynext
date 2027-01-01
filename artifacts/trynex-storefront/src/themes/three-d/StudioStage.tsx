import { STAGES } from "./cast";
import { StageRing } from "./StageRing";

const BLANKS = STAGES.studio;

/** Blank and printed products beside "Design your own" on the homepage. */
export default function StudioStage() {
  return <div className="studio-stage"><StageRing photos={BLANKS} every={3.4} label="Products you can print on. Drag to turn them." /></div>;
}
