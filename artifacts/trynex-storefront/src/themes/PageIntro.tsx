import { lazy, Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import type { PageStageProps } from "./three-d/PageStage";
import { useSiteTheme } from "./SiteTheme";

const PageStage = lazy(() => import("./three-d/PageStage"));

/** The part of a page that only the General theme shows, usually its heading. */
export function GeneralOnly({ children }: { children: ReactNode }) {
  return useSiteTheme() === "general" ? <>{children}</> : null;
}

/** The lit stage at the top of a page in the 3D theme. General shows nothing here. */
export function PageIntro(props: PageStageProps) {
  if (useSiteTheme() !== "3d-dynamic") return null;
  const plain = <section className="page-stage bg-[#1a0c05] text-white" data-slim={props.slim || undefined} data-header={props.header || undefined}><div className="page-stage-copy"><h1 className="font-display font-black">{props.title}</h1></div></section>;
  return <ErrorBoundary section="page stage" fallback={plain}><Suspense fallback={plain}><PageStage {...props} /></Suspense></ErrorBoundary>;
}
