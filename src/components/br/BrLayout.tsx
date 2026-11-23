import { useEffect, type ReactNode } from 'react';
import { usePageTracking } from '@/hooks/usePageTracking';
import { initUTMTracking, trackPageView } from '@/lib/utmify';
import hero from '@/assets/codm-hero-main.png.asset.json';
import strip from '@/assets/codm-strip-br.png';

export function BrLayout({ children, page, cover = true }: { children: ReactNode; page: string; cover?: boolean }) {
  usePageTracking(page);
  useEffect(() => {
    initUTMTracking(); trackPageView(page);
    try {
      const q = new URLSearchParams(window.location.search); const saved = JSON.parse(localStorage.getItem('br_utms') || '{}');
      let changed = false; q.forEach((v, k) => { if (/^(utm_(source|medium|campaign|content|term)|src|sck|xcod|fbclid|ttclid)$/.test(k) && v) { saved[k] = v.slice(0, 500); changed = true; } });
      if (changed) localStorage.setItem('br_utms', JSON.stringify(saved));
    } catch { /* ignore */ }
    const previous = document.documentElement.lang;
    document.documentElement.lang = 'pt-BR';
    return () => { document.documentElement.lang = previous; };
  }, [page]);
  return <main lang="pt-BR" className="br-version min-h-screen bg-background text-card-foreground">
    <header className="border-b border-border bg-card px-4 py-3"><div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 text-sm"><strong>CALL OF DUTY</strong><span className="text-muted-foreground">| LOJA BRASIL</span></div></header>
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      {cover && <><img src={hero.url} alt="Call of Duty Mobile" className="mb-5 w-full rounded-lg" fetchPriority="high" /><img src={strip} alt="Call of Duty Mobile — Pagamento seguro" className="mb-6 aspect-[7/1] w-full rounded-lg object-cover" /></>}
      {children}
    </div>
    <footer className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">Call of Duty Mobile · Brasil · Valores em reais</footer>
  </main>;
}
export function brNavigate(path: string) {
  const url = new URL(path, window.location.origin);
  const current = new URLSearchParams(window.location.search);
  for (const [key, value] of current) if (/^(utm_|xcod$|sck$|fbclid$|ttclid$)/.test(key) && !url.searchParams.has(key)) url.searchParams.set(key, value);
  window.location.assign(url.pathname + url.search);
}