import { useCallback, useEffect, useState } from "react";

// A short list of things the customer wants a price for. It is not a cart: no
// price, order or payment is involved until the team replies.

export type EnquiryLine = { slug: string; name: string; quantity: number };

const MAX_LINES = 30;

export function readLines(raw: string | null): EnquiryLine[] {
  try {
    const value = JSON.parse(raw ?? "[]");
    if (!Array.isArray(value)) return [];
    return value
      .filter((line) => typeof line?.slug === "string" && typeof line?.name === "string" && Number.isInteger(line?.quantity) && line.quantity > 0)
      .slice(0, MAX_LINES)
      .map(({ slug, name, quantity }) => ({ slug, name, quantity: Math.min(99, quantity) }));
  } catch {
    return [];
  }
}

export function changeLine(lines: EnquiryLine[], item: { slug: string; name: string }, delta: number): EnquiryLine[] {
  const found = lines.find((line) => line.slug === item.slug);
  if (!found) return delta > 0 && lines.length < MAX_LINES ? [...lines, { slug: item.slug, name: item.name, quantity: Math.min(99, delta) }] : lines;
  return lines
    .map((line) => (line === found ? { ...line, quantity: Math.min(99, line.quantity + delta) } : line))
    .filter((line) => line.quantity > 0);
}

export function enquiryMessage(intro: string, lines: EnquiryLine[], details: string[] = []): string {
  return [intro, ...lines.map((line) => `- ${line.name} x ${line.quantity}`), ...details.filter(Boolean)].join("\n");
}

export function useEnquiry(storageKey: string) {
  const [lines, setLines] = useState<EnquiryLine[]>(() => {
    try { return readLines(localStorage.getItem(storageKey)); } catch { return []; }
  });
  useEffect(() => {
    try { localStorage.setItem(storageKey, JSON.stringify(lines)); } catch { /* storage blocked */ }
  }, [lines, storageKey]);
  const change = useCallback((item: { slug: string; name: string }, delta: number) => setLines((current) => changeLine(current, item, delta)), []);
  const clear = useCallback(() => setLines([]), []);
  const quantityOf = (slug: string) => lines.find((line) => line.slug === slug)?.quantity ?? 0;
  return { lines, change, clear, quantityOf, count: lines.reduce((sum, line) => sum + line.quantity, 0) };
}
