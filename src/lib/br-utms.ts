const KEY = /^(utm_(source|medium|campaign|content|term)|src|sck|xcod|fbclid|ttclid)$/;

function read(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem('br_utms') || '{}') as Record<string, string>; } catch { return {}; }
}

/** Remembers the campaign parameters of the current URL for later checkout links. */
export function saveUtms() {
  const saved = read();
  new URLSearchParams(window.location.search).forEach((v, k) => { if (KEY.test(k) && v) saved[k] = v.slice(0, 500); });
  try { localStorage.setItem('br_utms', JSON.stringify(saved)); } catch { /* ignore */ }
}

/** Appends the remembered campaign parameters to an external checkout link. */
export function withUtms(base: string) {
  const url = new URL(base);
  const saved = read();
  new URLSearchParams(window.location.search).forEach((v, k) => { if (v) saved[k] = v; });
  for (const [k, v] of Object.entries(saved)) if (KEY.test(k) && v && !url.searchParams.has(k)) url.searchParams.set(k, v);
  return url.toString();
}
