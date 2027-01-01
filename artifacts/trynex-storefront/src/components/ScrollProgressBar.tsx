import { useEffect, useRef } from "react";

/** The thin line at the top that shows how far down the page you are. */
export function ScrollProgressBar() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const room = document.documentElement.scrollHeight - window.innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${room > 0 ? Math.min(window.scrollY / room, 1).toFixed(4) : 0})`;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(draw); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return <div ref={bar} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[9995] h-[3px] origin-left" style={{ transform: "scaleX(0)", background: "linear-gradient(90deg, #E85D04, #FB8500, #FFC947)" }} />;
}
