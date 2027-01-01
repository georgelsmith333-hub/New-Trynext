import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { around, landOn, type Spot } from "./wheel";

interface Options {
  count: number;
  /** Places the cards for one frame. */
  spot: (distance: number, size: { stage: number; card: number }) => Spot;
  /** Cards per second while nobody touches it; 0 stands still. */
  drift?: number;
  /** Seconds each card stays in front; used instead of `drift`. */
  every?: number;
  still?: boolean;
  /** True while a stage has a small movement of its own, so it keeps drawing at rest. */
  alive?: () => boolean;
  /** Draw somewhere else (a canvas) instead of on the list items. */
  onDraw?: (position: number) => void;
}

/**
 * One row of cards that turns: drag or swipe it, use the buttons, or let it
 * run. Vertical swipes always scroll the page. It works only while on screen.
 */
export function useWheel(stage: RefObject<HTMLElement | null>, { count, spot, drift = 0, every = 0, still = false, alive, onDraw }: Options) {
  const [front, setFront] = useState(0);
  const [paused, setPaused] = useState(false);
  const [near, setNear] = useState(false);
  const live = useRef({ at: 0, goal: 0, speed: 0, hold: 0, since: 0, last: 0, frame: 0, seen: false, over: false, drag: null as null | { id: number; x: number; y: number; from: number; on: boolean; t: number; lastX: number }, moved: false });
  const options = useRef({ count, spot, drift, every, still, alive, paused, onDraw });
  options.current = { count, spot, drift, every, still, alive, paused, onDraw };

  const paint = useCallback(() => {
    const el = stage.current, m = live.current, o = options.current;
    if (!el || !o.count) return;
    const index = ((Math.round(m.at) % o.count) + o.count) % o.count;
    setFront(index);
    if (o.onDraw) { o.onDraw(m.at); return; }
    const cards = el.querySelectorAll<HTMLElement>("[data-wheel-card]");
    const size = { stage: el.clientWidth, card: cards[0]?.offsetWidth ?? 0 };
    cards.forEach((card, i) => {
      const d = around(i - m.at, o.count);
      const s = o.spot(d, size);
      card.style.transform = `translate3d(${s.x.toFixed(1)}px,0,${s.z.toFixed(1)}px) rotateY(${s.turn.toFixed(2)}deg)`;
      card.style.zIndex = String(500 - Math.round(Math.abs(d) * 20));
      card.style.visibility = s.visible ? "visible" : "hidden";
      card.style.setProperty("--shade", s.shade.toFixed(3));
    });
  }, [stage]);

  const tick = useCallback((now: number) => {
    const m = live.current, o = options.current;
    m.frame = 0;
    const delta = Math.min(0.05, m.last ? (now - m.last) / 1000 : 0.016);
    m.last = now;
    const free = m.seen && !document.hidden && !o.paused && !o.still && !m.drag && !m.over && now > m.hold;
    if (!m.drag) {
      if (free && o.drift) m.goal += o.drift * delta;
      if (free && o.every) { m.since += delta; if (m.since > o.every) { m.since = 0; m.goal = Math.round(m.goal) + 1; } }
      m.at += (m.goal - m.at) * (o.still ? 1 : Math.min(1, delta * 7));
    }
    paint();
    const resting = Math.abs(m.goal - m.at) < 0.0008 && !m.drag;
    if (resting) m.at = m.goal;
    const waiting = m.seen && !document.hidden && !o.paused && !o.still && (o.drift > 0 || o.every > 0 || o.alive?.());
    if (!resting || waiting) m.frame = requestAnimationFrame(tick); else m.last = 0;
  }, [paint]);
  const wake = useCallback(() => { if (!live.current.frame) live.current.frame = requestAnimationFrame(tick); }, [tick]);

  const turn = useCallback((steps: number) => { const m = live.current; m.goal = Math.round(m.goal) + steps; m.hold = performance.now() + 7000; m.since = 0; wake(); }, [wake]);
  const show = useCallback((index: number) => { const m = live.current; m.goal = Math.round(m.at + around(index - m.at, options.current.count)); m.hold = performance.now() + 7000; m.since = 0; wake(); }, [wake]);

  useEffect(() => { wake(); }, [wake, count, paused, still]);

  useEffect(() => {
    const el = stage.current, m = live.current;
    if (!el) return;
    const pitch = () => { const card = el.querySelector<HTMLElement>("[data-wheel-card]")?.offsetWidth ?? el.clientWidth * 0.5; return Math.max(90, card * 0.7); };
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      m.moved = false;
      m.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, from: m.at, on: false, t: event.timeStamp, lastX: event.clientX };
      m.speed = 0;
    };
    const move = (event: PointerEvent) => {
      const g = m.drag;
      if (!g || g.id !== event.pointerId) return;
      const dx = event.clientX - g.x;
      if (!g.on) {
        if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(event.clientY - g.y)) return;
        g.on = true; m.moved = true;
        try { el.setPointerCapture(event.pointerId); } catch { /* the pointer is already gone */ }
      }
      const step = Math.max(1, event.timeStamp - g.t);
      m.speed = m.speed * 0.6 + (-(event.clientX - g.lastX) / pitch() / (step / 1000)) * 0.4;
      g.t = event.timeStamp; g.lastX = event.clientX;
      m.at = m.goal = g.from - dx / pitch();
      wake();
    };
    const up = (event: PointerEvent) => {
      const g = m.drag;
      if (!g || g.id !== event.pointerId) return;
      m.drag = null;
      if (g.on) { m.goal = landOn(m.at, event.timeStamp - g.t > 90 ? 0 : m.speed); m.hold = performance.now() + 5000; m.since = 0; }
      wake();
    };
    // A drag that ends on a link must not open it.
    const click = (event: MouseEvent) => { if (m.moved) { event.preventDefault(); event.stopPropagation(); m.moved = false; } };
    const enter = (event: PointerEvent) => { if (event.pointerType === "mouse") m.over = true; };
    const leave = () => { m.over = false; wake(); };
    const key = (event: KeyboardEvent) => { if (event.key === "ArrowLeft") turn(-1); else if (event.key === "ArrowRight") turn(1); else return; event.preventDefault(); };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("keydown", key);
    const seen = new IntersectionObserver((entries) => { m.seen = entries[entries.length - 1].isIntersecting; if (m.seen) wake(); }, { threshold: 0.1 });
    seen.observe(el);
    const nearby = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) { setNear(true); nearby.disconnect(); } }, { rootMargin: "900px 0px" });
    nearby.observe(el);
    const sized = new ResizeObserver(() => wake());
    sized.observe(el);
    const visible = () => wake();
    document.addEventListener("visibilitychange", visible);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("keydown", key);
      seen.disconnect(); nearby.disconnect(); sized.disconnect();
      document.removeEventListener("visibilitychange", visible);
      cancelAnimationFrame(m.frame); m.frame = 0;
    };
  }, [stage, turn, wake]);

  return { front, near, paused, setPaused, turn, show, wake };
}
