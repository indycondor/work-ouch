// Small id helper. crypto.randomUUID is available in modern browsers and in the
// Capacitor WebView, so it is safe for core logic (BRD §8: avoid web-only APIs
// that block a native wrap — this is not one).
export function nanoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
