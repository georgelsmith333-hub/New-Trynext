/**
 * The number in the form wa.me needs: country code first, digits only. The shop
 * number is saved the local way ("01…"), and wa.me rejects that.
 */
export function waNumber(...saved: (string | null | undefined)[]): string {
  const raw = saved.find((value) => value?.trim()) ?? "";
  const digits = raw.replace(/\D/g, "").replace(/^00/, "");
  if (/^01\d{9}$/.test(digits)) return `88${digits}`;
  if (/^1\d{9}$/.test(digits)) return `880${digits}`;
  return digits;
}
