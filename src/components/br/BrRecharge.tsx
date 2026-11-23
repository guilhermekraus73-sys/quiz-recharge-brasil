import { useEffect, useState } from 'react';
import { ShoppingCart, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { brPackages, getBrPackage, formatBRL, formatCP } from '@/data/br-packages';
import box from '@/assets/cp-box-2x.png';
import { BrLayout, brNavigate } from './BrLayout';
import { cn } from '@/lib/utils';

export default function BrRecharge() {
  const [id, setId] = useState<string | null>(null);
  const [selected, setSelected] = useState(1);
  useEffect(() => { const value = sessionStorage.getItem('codm_br_player_id'); if (!value) brNavigate('/br/identificar'); else setId(value); }, []);
  const pkg = getBrPackage(selected);
  return <BrLayout page="recharge_br"><section>
    <div className="border-b border-border pb-6 mb-6"><h1 className="font-display text-xl mb-3">Sua recarga de CP</h1><p className="flex items-center gap-2"><Check className="text-success size-5" />ID informado: {id ?? 'Carregando...'}</p><Button variant="link" onClick={() => brNavigate('/br/identificar')} className="px-0 text-muted-foreground">Alterar ID</Button></div>
    <h2 className="font-display text-lg mb-5">Escolha o pacote</h2>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{brPackages.map(item => <Button key={item.id} aria-pressed={selected === item.id} variant="outline" onClick={() => setSelected(item.id)} className={cn('relative h-auto min-w-0 flex-col justify-start overflow-hidden whitespace-normal rounded-lg px-3 pb-4 pt-9 text-center', selected === item.id ? 'border-2 border-primary bg-primary/5' : 'border-border bg-card')}>
      <span className={cn('absolute inset-x-0 top-0 min-h-6 py-1 text-[10px] font-bold', item.badge ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>{item.badge || 'PACOTE DE CP'}</span>
      <span className="font-display text-xs sm:text-base">{item.emoji} {item.name}</span><span className="text-muted-foreground text-xs">Limite: 1</span>
      <img src={box} alt={`Pacote ${item.name} de CP com bônus em dobro`} className="my-3 size-20 sm:size-24 object-contain" />
      <span className="font-bold text-base sm:text-xl">{formatCP(item.cp)} CP</span><span className="text-primary text-xs sm:text-sm">+ {formatCP(item.bonus)} CP BÔNUS</span><span className="text-muted-foreground text-xs">{formatCP(item.cp + item.bonus)} CP NO TOTAL</span>
      <span className="my-3 border-t border-border pt-3 text-xs">🎁 {item.boxes} caixas Sol da Meia-Noite</span><span className="mt-auto text-primary font-display text-lg font-bold">{formatBRL(item.amount)}</span>
    </Button>)}</div>
    <div className="mt-6 border-y border-border py-5 text-center"><p className="text-lg">Total: <strong className="text-primary">{formatBRL(pkg.amount)}</strong></p><p className="text-muted-foreground">{formatCP(pkg.cp + pkg.bonus)} CP com bônus · {pkg.name}</p></div>
    <Button disabled={!id} onClick={() => { if (pkg.caktoOfferId) brNavigate(`/br/checkout?pacote=${pkg.id}`); else window.location.href = withUtms(pkg.checkoutUrl); }} className="go-to-checkout btn-tactical mt-5 min-h-14 h-auto w-full whitespace-normal py-4"><ShoppingCart />Comprar agora</Button>
    <p className="mt-3 text-center text-sm text-muted-foreground">Pagamento em reais via Pix.</p>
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
