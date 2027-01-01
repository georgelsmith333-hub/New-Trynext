import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { Flame, Megaphone, Gift, Zap, CreditCard, Award, Star, X } from "lucide-react";

const ICON_MAP = [Flame, Star, Gift, Zap, CreditCard, Award];

export function AnnouncementBar() {
  const settings = useSiteSettings();
  const enabled = settings.announcementEnabled !== false;
  const autoHide = settings.announcementAutoHide === true;
  const barColor = settings.announcementColor || "#E85D04";

  const [visible, setVisible] = useState(true);
  const barRef = useRef<HTMLDivElement>(null);

  const announcements = settings.announcementBar
    ? settings.announcementBar.split('|').map(t => t.trim()).filter(Boolean)
    : [];
  // The storefront ticker is fixed to the top of the viewport; the admin
  // console has its own header and does not reserve space for it, so the bar
  // covered the admin top bar on every admin page.
  const [location] = useLocation();
  const isAdminRoute = location.startsWith("/admin");
  const showing = enabled && visible && announcements.length > 0 && !isAdminRoute;

  // Reset visibility whenever the bar is re-enabled or messages change so admin toggles take effect.
  useEffect(() => {
    setVisible(enabled);
  }, [enabled, settings.announcementBar]);

  // Keep the CSS layout variable in sync with the bar's actual rendered height.
  // A ResizeObserver (rather than a one-shot measurement) tracks every cause of
  // a height change — including the announcement text arriving asynchronously
  // after first mount, when the settings fetch resolves — not just window
  // resizes. Without this, --announcement-height can get stuck at 0px from an
  // early render where the bar didn't exist yet, leaving the fixed header
  // positioned too high and overlapped by this still-visible, higher z-index bar.
  //
  // --announcement-space is the room kept at the top of the page. It stays when
  // the bar hides by itself and while settings load, so the page never jumps.
  useEffect(() => {
    if (!showing || !barRef.current) {
      document.documentElement.style.setProperty('--announcement-height', '0px');
      if (isAdminRoute || (settings.isLoaded && (!enabled || announcements.length === 0))) {
        document.documentElement.style.setProperty('--announcement-space', '0px');
      }
      return;
    }
    const el = barRef.current;
    const update = () => {
      document.documentElement.style.setProperty('--announcement-height', `${el.offsetHeight}px`);
      document.documentElement.style.setProperty('--announcement-space', `${el.offsetHeight}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [showing, isAdminRoute, enabled, settings.isLoaded, announcements.length]);

  // Optional auto-hide (admin-configurable, default OFF).
  useEffect(() => {
    if (!enabled || !autoHide || !visible) return;
    const t = setTimeout(() => {
      setVisible(false);
      document.documentElement.style.setProperty('--announcement-height', '0px');
    }, 6000);
    return () => clearTimeout(t);
  }, [visible, enabled, autoHide]);

  if (!showing) return null;

  const handleClose = () => {
    setVisible(false);
    document.documentElement.style.setProperty('--announcement-space', '0px');
    document.documentElement.style.setProperty('--announcement-height', '0px');
  };

  const doubled = [...announcements, ...announcements];

  return (
    <div
      ref={barRef}
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        transform: visible ? 'translateY(0)' : 'translateY(-100%)',
        opacity: visible ? 1 : 0,
        transition: 'transform 0.5s cubic-bezier(0.4,0,0.2,1), opacity 0.4s ease',
        pointerEvents: visible ? 'auto' : 'none',
        background: `linear-gradient(90deg, ${barColor}, ${barColor}cc, ${barColor})`,
        height: '36px',
      }}
    >
      <div className="overflow-hidden h-full flex items-center relative pr-8">
        <div className="animate-ticker flex items-center">
          {doubled.map((text, i) => {
            const Icon = ICON_MAP[i % ICON_MAP.length];
            return (
              <span key={i} className="flex items-center gap-2 whitespace-nowrap px-8 text-white/95 text-[13px] font-semibold">
                <Icon className="w-3.5 h-3.5 text-orange-200 shrink-0" />
                <span>{text}</span>
                <span className="mx-4 text-orange-300/40">◆</span>
              </span>
            );
          })}
        </div>
        <button
          onClick={handleClose}
          style={{ background: `linear-gradient(90deg, transparent, ${barColor} 35%)` }}
          className="absolute right-0 inset-y-0 w-14 pl-3 flex items-center justify-center text-white/80 hover:text-white transition-colors flex-shrink-0 z-10"
          aria-label="Close announcement"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
