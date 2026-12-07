import { useEffect, useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import { brPackages, getBrPackage, formatBRL, formatCP } from '@/data/br-packages';
import box from '@/assets/cp-box-2x.png';
import strip from '@/assets/codm-strip-br.png';
import { BannerSlider } from '@/components/BannerSlider';
import { BrLayout, brNavigate } from './BrLayout';
import { cn } from '@/lib/utils';

function Step({ n, title }: { n: number; title: string }) {
  return <div className="mb-4 flex items-center gap-3">
    <div className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{n}</div>
    <h2 className="text-lg font-semibold">{title}</h2>
  </div>;
}

export default function BrRecharge() {
  const [id, setId] = useState<string | null>(null);
  const [selected, setSelected] = useState(1);
  useEffect(() => { const value = sessionStorage.getItem('codm_br_player_id'); if (!value) brNavigate('/br/identificar'); else setId(value); }, []);
  const pkg = getBrPackage(selected);
  return <BrLayout page="recharge_br" cover={false}><section>
    <h1 className="sr-only">Recarga de CP — Call of Duty Mobile</h1>
    <BannerSlider className="mb-6 rounded-xl" pauseLabel="Pausar banner" playLabel="Reproduzir banner" />
    <p className="mb-3 text-sm italic text-muted-foreground">Seleção de jogo</p>
    <img src={strip} alt="Call of Duty Mobile — Pagamento seguro" className="mb-6 aspect-[7/1] w-full rounded-xl object-cover" />

    <div className="mb-6 rounded-xl border border-border bg-card p-5">
      <Step n={1} title="Conta" />
      <div className="flex items-center gap-4 rounded-lg border border-border bg-background p-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success/20"><Check className="size-5 text-success" /></div>
        <div className="min-w-0">
          <p className="font-medium">Jogador identificado</p>
          <p className="text-sm text-primary">70% de desconto desbloqueado</p>
          <p className="mt-1 truncate text-xs text-muted-foreground">ID: {id ?? 'Carregando...'} · <button type="button" onClick={() => brNavigate('/br/identificar')} className="underline">Alterar ID</button></p>
        </div>
      </div>
    </div>

    <div className="mb-6 rounded-xl border border-border bg-card p-5">
      <Step n={2} title="Valor da recarga" />
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">{brPackages.map(item => {
        const active = selected === item.id;
        return <button type="button" key={item.id} aria-pressed={active} onClick={() => setSelected(item.id)} className={cn('relative flex min-w-0 flex-col overflow-hidden rounded-xl bg-background text-center transition-all', active ? 'border-2 border-primary shadow-[0_0_25px_hsl(var(--primary)/0.35)]' : 'border border-border hover:border-primary/50')}>
          {item.badge && <div className="absolute inset-x-0 top-0 z-10 bg-primary py-1 text-center text-[9px] font-bold leading-tight text-primary-foreground sm:text-xs">{item.badgeIcon} {item.badge}</div>}
          <div className={cn('flex flex-1 flex-col px-2.5 pb-3 sm:px-4 sm:pb-4', item.badge ? 'pt-7 sm:pt-8' : 'pt-3 sm:pt-4')}>
            <div className="mb-1 font-display text-sm font-bold leading-tight sm:text-lg">{item.emoji} {item.name}</div>
            <div className="mb-2 text-[10px] text-muted-foreground sm:mb-3 sm:text-xs">Limite: 1</div>
            <div className="relative mx-auto mb-2 flex size-16 items-center justify-center sm:mb-3 sm:size-24">
              <img src={box} alt={`Pacote ${item.name} de CP`} loading="lazy" className="h-full w-full object-contain" />
              <span className="absolute -right-2 -top-2 rounded-md bg-primary px-1.5 py-0.5 text-[9px] font-bold text-primary-foreground shadow-md sm:text-[10px]">2X CP</span>
            </div>
            <div className="text-sm font-bold leading-tight sm:text-lg">{formatCP(item.cp + item.bonus)} CP</div>
            <div className="mt-2 border-t border-border pt-2 text-[10px] leading-tight text-muted-foreground sm:mt-3 sm:pt-3 sm:text-xs">🎁 {item.boxes} Caixas Sol da Meia-Noite</div>
            <div className="mt-auto pt-2 sm:pt-3">
              <div className={cn('rounded-lg py-2', active ? 'bg-primary/15' : 'bg-card')}>
                <div className="font-display text-base font-bold leading-tight text-primary sm:text-xl">{formatBRL(item.amount)}</div>
                <div className="mt-0.5 text-[9px] text-muted-foreground sm:text-[10px]">Termina em: 26d 7h 21m</div>
              </div>
            </div>
          </div>
        </button>;
      })}</div>
      <p className="mt-5 text-center text-xs text-muted-foreground">Seus créditos serão adicionados à sua conta de jogo assim que recebermos a confirmação do pagamento.</p>
      <p className="mt-2 text-center text-xs font-medium text-primary">Todos os preços estão em reais (R$). Pagamento via Pix ou cartão.</p>
    </div>

    <div className="mb-4 rounded-xl border border-border bg-card p-5 text-center">
      <p className="text-base sm:text-lg">Total: <strong className="text-primary">{formatBRL(pkg.amount)}</strong> <span className="text-muted-foreground">por</span> <strong>{formatCP(pkg.cp + pkg.bonus)} CP</strong> <span className="text-muted-foreground">({pkg.name})</span></p>
    </div>
    <button type="button" disabled={!id} onClick={() => { if (pkg.caktoOfferId) brNavigate(`/br/checkout?pacote=${pkg.id}`); else window.location.href = withUtms(pkg.checkoutUrl); }} className="go-to-checkout btn-tactical animate-pulse-gold flex w-full items-center justify-center gap-2 rounded-xl py-4 text-lg disabled:opacity-60"><ShoppingCart className="size-5" />Comprar agora</button>
  </section></BrLayout>;
}

function withUtms(base: string) {
  const url = new URL(base);
  let saved: Record<string, string> = {};
  try { saved = JSON.parse(localStorage.getItem('br_utms') || '{}'); } catch { /* ignore */ }
  const current = new URLSearchParams(window.location.search);
  current.forEach((v, k) => { if (v) saved[k] = v; });
  for (const [k, v] of Object.entries(saved)) if (/^(utm_(source|medium|campaign|content|term)|src|sck|xcod|fbclid|ttclid)$/.test(k) && v && !url.searchParams.has(k)) url.searchParams.set(k, v);
  return url.toString();
}
