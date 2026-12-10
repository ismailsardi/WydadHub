/**
 * Number ranges such as season labels ("2021–22") or scores ("10–0") read backwards inside Arabic text,
 * because the en dash takes the direction of the surrounding right-to-left text. Wrapping each range in
 * a left-to-right isolate (U+2066 ... U+2069) keeps it in reading order. Invisible otherwise.
 */
const RANGE = /\d+(?:\s?[–-]\s?\d+)+/g;

export const isolateRanges = (s: string): string => s.replace(RANGE, (m) => `⁦${m}⁩`);

/** Apply isolateRanges to every string, and every string a function returns, in a nested object. */
export function isolateDeep<T>(value: T): T {
  if (typeof value === "string") return isolateRanges(value) as T;
  if (typeof value === "function") {
    const fn = value as unknown as (...args: unknown[]) => unknown;
    return ((...args: unknown[]) => isolateDeep(fn(...args))) as T;
  }
  if (Array.isArray(value)) return value.map(isolateDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, isolateDeep(v)])) as T;
  }
  return value;
}
