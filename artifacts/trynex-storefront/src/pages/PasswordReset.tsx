import { GeneralOnly, PageIntro } from "@/themes/PageIntro";
import { waNumber } from "@/lib/whatsapp";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "wouter";
import { Loader2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SEOHead } from "@/components/SEOHead";
import { useSiteSettings } from "@/context/SiteSettingsContext";
import { getApiUrl } from "@/lib/utils";

const field = "w-full rounded-xl border border-gray-300 px-4 py-3 text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";
const button = "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-700 px-5 font-semibold text-white hover:bg-orange-800 disabled:opacity-60";

async function post(path: string, body: object): Promise<{ ok: boolean; error?: string; message: string }> {
  try {
    const response = await fetch(getApiUrl(path), {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({})) as { error?: string; message?: string };
    return { ok: response.ok, error: data.error, message: data.message || "Something went wrong. Please try again." };
  } catch {
    return { ok: false, message: "No connection. Check your internet and try again." };
  }
}

function Shell({ title, intro, children }: { title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <SEOHead title={title} description="Reset the password of your Trynext account" noindex />
      <Navbar />
      <PageIntro header stage="mug" slim title={title} text={intro} />
      <main className="flex flex-1 items-center justify-center px-4 pb-20 pt-header-lg">
        <div className="w-full max-w-md rounded-2xl border border-gray-100 bg-white p-6 shadow-lg sm:p-8">
          <GeneralOnly><h1 className="font-display text-3xl font-black text-gray-900">{title}</h1></GeneralOnly>
          {intro && <p className="mt-2 text-sm leading-6 text-gray-600">{intro}</p>}
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

function WhatsAppHelp({ email }: { email?: string }) {
  const settings = useSiteSettings();
  const number = waNumber(settings.whatsappNumber, settings.phone);
  if (!number) return <Link href="/contact" className="mt-4 inline-flex min-h-11 items-center font-bold text-orange-700">Contact us for help</Link>;
  const text = `Hi Trynext! I forgot my account password. Please send me a reset link.${email ? ` My email: ${email}` : ""}`;
  return (
    <a href={`https://wa.me/${number}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer"
      className="mt-4 flex min-h-12 items-center justify-center rounded-xl border border-green-700 px-5 font-semibold text-green-800 hover:bg-green-50">
      Get a reset link on WhatsApp
    </a>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; error?: string; message: string } | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setResult(await post("/api/auth/forgot-password", { email: email.trim() }));
    setBusy(false);
  };

  return (
    <Shell title="Forgot your password?" intro="Type the email of your account and we will send you a link to choose a new password.">
      {result?.ok ? (
        <p role="status" className="mt-6 rounded-xl bg-green-50 p-4 text-sm font-medium text-green-800">{result.message}</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
            <input id="forgot-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className={field} />
          </div>
          {result && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{result.message}</p>}
          <button type="submit" disabled={busy} className={button}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Send reset link</button>
        </form>
      )}
      {result && <WhatsAppHelp email={email.trim()} />}
      <Link href="/login" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold text-orange-700">Back to sign in</Link>
    </Shell>
  );
}

let linkToken = "";
/**
 * Takes the one-time token out of the address bar and history. It is kept here
 * because the page can be mounted twice while it loads, and the second mount
 * would find the address already cleaned.
 */
function takeToken(): string {
  const value = new URLSearchParams(window.location.hash.slice(1)).get("token");
  if (value) {
    linkToken = value;
    window.history.replaceState(null, "", window.location.pathname);
  }
  return linkToken;
}

export function ResetPassword() {
  const [token] = useState(takeToken);
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 6) { setError("Use at least 6 characters."); return; }
    if (password !== again) { setError("The two passwords are not the same."); return; }
    setBusy(true);
    setError("");
    const result = await post("/api/auth/reset-password", { token, newPassword: password });
    if (result.ok) { linkToken = ""; setDone(true); } else setError(result.message);
    setBusy(false);
  };

  if (!token) {
    return (
      <Shell title="This link is not complete" intro="Open the full link from your message, or ask for a new one.">
        <Link href="/forgot-password" className={`${button} mt-6`}>Get a new link</Link>
      </Shell>
    );
  }
  if (done) {
    return (
      <Shell title="Password changed" intro="You can sign in with your new password now.">
        <Link href="/login" className={`${button} mt-6`}>Sign in</Link>
      </Shell>
    );
  }
  return (
    <Shell title="Choose a new password">
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="new-password" className="mb-1.5 block text-sm font-medium text-gray-700">New password</label>
          <input id="new-password" type="password" required autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className={field} />
        </div>
        <div>
          <label htmlFor="new-password-again" className="mb-1.5 block text-sm font-medium text-gray-700">Type it again</label>
          <input id="new-password-again" type="password" required autoComplete="new-password" value={again} onChange={(event) => setAgain(event.target.value)} className={field} />
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error} {error.includes("expired") && <Link href="/forgot-password" className="font-bold underline">Get a new link</Link>}</p>}
        <button type="submit" disabled={busy} className={button}>{busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}Save new password</button>
      </form>
    </Shell>
  );
}
