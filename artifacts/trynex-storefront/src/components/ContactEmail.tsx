import { Link } from "wouter";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const LINK = "text-orange-600 font-bold hover:underline";

/** The shop's e-mail address from the admin settings, or the contact page when none is set. */
export function ContactEmail() {
  const email = useSiteSettings().email?.trim();
  return email ? <a href={`mailto:${email}`} className={`${LINK} break-all`}>{email}</a> : <Link href="/contact" className={LINK}>our contact page</Link>;
}
