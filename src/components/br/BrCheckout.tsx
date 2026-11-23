import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import QRCode from 'qrcode';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Copy, CheckCircle2, Loader2, QrCode, ArrowLeft, RefreshCw, LockKeyhole } from 'lucide-react';
import { getBrPackage, formatBRL, formatCP } from '@/data/br-packages';
import { checkoutSchema } from '@/lib/br-checkout-schema';
import { createBrPix, checkBrPix } from '@/lib/freepay.functions';
import { BrLayout, brNavigate } from './BrLayout';
import box from '@/assets/cp-box-2x.png';

type Payment = { orderId: string; code: string | null; status: string; amount: number; expiresAt: string | null };
type Access = { orderId: string; token: string };
export default function BrCheckout({ packageId }: { packageId: number }) {
  const pkg = getBrPackage(packageId);
  const create = useServerFn(createBrPix);
  const check = useServerFn(checkBrPix);
  const [playerId, setPlayerId] = useState('');
  const [fields, setFields] = useState({ name: '', email: '', cpf: '', phone: '' });
  const [access, setAccess] = useState<Access | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [qr, setQr] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const id = sessionStorage.getItem('codm_br_player_id');
    if (!id) { brNavigate('/br/identificar'); return; }
    setPlayerId(id);
    const saved = sessionStorage.getItem(`br_pix_${packageId}_${id}`);
    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && 'orderId' in parsed && 'token' in parsed && typeof parsed.orderId === 'string' && typeof parsed.token === 'string') {
          setAccess({ orderId: parsed.orderId, token: parsed.token });
          setBusy(true);
          check({ data: { orderId: parsed.orderId, token: parsed.token } }).then(setPayment).catch(e => setError(e instanceof Error ? e.message : 'Não foi possível recuperar o pedido.')).finally(() => setBusy(false));
        }
      } catch { setError('Não foi possível recuperar o pedido nesta sessão.'); }
    }
  }, [packageId, check]);
  useEffect(() => {
    if (!payment?.code) return;
    let active = true;
    // QR colors are semantic CSS tokens for bank-readable contrast.
    const styles = getComputedStyle(document.documentElement);
    const dark = styles.getPropertyValue('--pix-ink').trim();
    const light = styles.getPropertyValue('--pix-paper').trim();
    QRCode.toDataURL(payment.code, { width: 280, margin: 2, color: { dark, light } }).then(value => { if (active) setQr(value); }).catch(() => setError('Use o código copia e cola abaixo.'));
    return () => { active = false; };
  }, [payment?.code]);
  async function refresh() {
    if (!access || busy) return;
    setBusy(true); setError('');
    try { setPayment(await check({ data: access })); } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível consultar o pagamento.'); } finally { setBusy(false); }
  }
  useEffect(() => {
    if (!access || payment?.status !== 'PENDING') return;
    const interval = setInterval(() => {
      check({ data: access }).then(setPayment).catch(() => {});
    }, 15000);
    return () => clearInterval(interval);
  }, [access, payment?.status, check]);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (busy || access) return;
    const credentials = { orderId: crypto.randomUUID(), token: crypto.randomUUID() };
    const parsed = checkoutSchema.safeParse({ ...fields, ...credentials, packageId, playerId });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Confira os dados.'); return; }
    setBusy(true); setError(''); setAccess(credentials);
    sessionStorage.setItem(`br_pix_${packageId}_${playerId}`, JSON.stringify(credentials));
    try { setPayment(await create({ data: { ...parsed.data, utm: collectUtms() } })); } catch (e) { setError(e instanceof Error ? e.message : 'Não foi possível gerar o pagamento.'); } finally { setBusy(false); }
  }
  const terminal = payment && ['EXPIRED', 'REFUSED', 'REFUNDED', 'FAILED', 'ERROR', 'CHARGEBACK', 'PRECHARGEBACK'].includes(payment.status);
  return <BrLayout page="checkout_br" cover={false}>
    <Button variant="ghost" onClick={() => brNavigate('/br/recarga')} className="mb-5 px-0"><ArrowLeft />Voltar às recargas</Button>
    <h1 className="font-display text-2xl text-primary mb-6">Pagamento seguro</h1>
    <div className="grid gap-8 md:grid-cols-[1fr_0.8fr]">
      <section className="min-w-0">
        {!access && <form onSubmit={submit} className="space-y-5"><h2 className="font-display text-lg">Dados do comprador</h2>
          {([{ key: 'name', label: 'Nome completo', type: 'text', auto: 'name', placeholder: 'Seu nome completo' }, { key: 'email', label: 'E-mail', type: 'email', auto: 'email', placeholder: 'voce@exemplo.com' }, { key: 'cpf', label: 'CPF', type: 'text', auto: 'off', placeholder: '000.000.000-00' }, { key: 'phone', label: 'Telefone com DDD', type: 'tel', auto: 'tel-national', placeholder: '(11) 99999-9999' }] as const).map(field => <label key={field.key} className="block space-y-2"><span>{field.label}</span><Input value={fields[field.key]} onChange={e => setFields(prev => ({ ...prev, [field.key]: e.target.value }))} type={field.type} autoComplete={field.auto} placeholder={field.placeholder} inputMode={field.key === 'cpf' ? 'numeric' : undefined} maxLength={field.key === 'cpf' ? 14 : field.key === 'phone' ? 16 : 150} required className="h-12" /></label>)}
          <p className="text-sm text-muted-foreground">Pagamento seguro. Confira o ID do jogador no resumo.</p>
          <Button type="submit" disabled={busy || !playerId} className="btn-tactical min-h-14 h-auto w-full whitespace-normal py-4"><QrCode />Pagar agora — {formatBRL(pkg.amount)}</Button>
        </form>}
        {access && !payment && <div className="py-6 space-y-4" role="status">{busy && <Loader2 className="size-10 animate-spin text-primary" />}<h2 className="font-display text-lg">{busy ? 'Preparando seu pagamento...' : 'Pedido solicitado'}</h2><p className="text-muted-foreground">Aguarde a resposta antes de gerar outra cobrança.</p>{!busy && <Button onClick={refresh} variant="outline"><RefreshCw />Consultar pedido</Button>}</div>}
        {payment?.status === 'PAID' && <div role="status" className="py-6 space-y-5"><CheckCircle2 className="size-16 text-success" /><h2 className="font-display text-xl text-success">Pagamento confirmado!</h2><p>Recebemos o pagamento de {formatBRL(payment.amount)}. Seu pedido de {formatCP(pkg.cp + pkg.bonus)} CP foi registrado para o ID {playerId}.</p><p className="text-muted-foreground text-sm break-all">Pedido: {payment.orderId}</p></div>}
        {payment && payment.status !== 'PAID' && !terminal && <div className="space-y-5"><h2 className="font-display text-lg">Aguardando pagamento</h2><p className="text-muted-foreground">Escaneie o QR Code com o aplicativo do seu banco ou use o código copia e cola.</p>{qr && <img src={qr} alt="QR Code do pagamento" className="size-64 max-w-full rounded-lg" />}{payment.code && <><textarea aria-label="Código copia e cola" readOnly value={payment.code} className="w-full rounded-lg border border-input bg-card p-3 text-sm break-all text-card-foreground" rows={3} /><Button className="w-full min-h-12" onClick={async () => { try { await navigator.clipboard.writeText(payment.code ?? ''); setCopied(true); } catch { setError('Selecione e copie o código acima.'); } }}><Copy />{copied ? 'Código copiado!' : 'Copiar código'}</Button></>}<Button onClick={refresh} disabled={busy} variant="outline" className="w-full min-h-12">{busy ? <Loader2 className="animate-spin" /> : <RefreshCw />}Verificar pagamento</Button>{payment.expiresAt && <p className="text-sm text-muted-foreground">Validade: {new Date(payment.expiresAt).toLocaleString('pt-BR')}</p>}<p className="text-xs text-muted-foreground break-all">Pedido: {payment.orderId}</p></div>}
        {terminal && <div role="status" className="space-y-4"><h2 className="font-display text-lg">{payment?.status === 'EXPIRED' ? 'Pagamento expirado' : payment?.status === 'REFUNDED' ? 'Pagamento estornado' : 'Pagamento não concluído'}</h2><p className="text-muted-foreground">Nenhuma nova cobrança será gerada automaticamente.</p>{payment?.status === 'EXPIRED' && <Button onClick={() => { sessionStorage.removeItem(`br_pix_${packageId}_${playerId}`); setAccess(null); setPayment(null); }}>Gerar novo pedido</Button>}<Button variant="outline" onClick={refresh} disabled={busy}><RefreshCw />Consultar novamente</Button></div>}
        {error && <p role="alert" className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-destructive break-words">{error}</p>}
      </section>
      <aside className="border-t border-border pt-6 md:border-l md:border-t-0 md:pl-8 md:pt-0"><h2 className="font-display text-lg mb-5">Resumo do pedido</h2><div className="flex items-center gap-4"><img src={box} alt="Pacote de CP" className="size-24 object-contain" /><div><h3 className="font-display font-semibold">{pkg.name}</h3><p>{formatCP(pkg.cp)} CP</p><p className="text-primary">+ {formatCP(pkg.bonus)} CP bônus</p></div></div><dl className="mt-6 space-y-3 text-sm"><div className="flex justify-between gap-3"><dt className="text-muted-foreground">ID do jogador</dt><dd className="break-all">{playerId || 'Carregando...'}</dd></div><div className="flex justify-between"><dt className="text-muted-foreground">CP no total</dt><dd>{formatCP(pkg.cp + pkg.bonus)}</dd></div><div className="flex justify-between border-t border-border pt-4 text-xl"><dt>Total</dt><dd className="text-primary font-bold">{formatBRL(pkg.amount)}</dd></div></dl><p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground"><LockKeyhole className="size-4" />Pagamento seguro</p></aside>
    </div>
  </BrLayout>;
}
function collectUtms(): Record<string, string> {
  const keys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','src','sck','xcod','fbclid','ttclid'];
  const q = new URLSearchParams(window.location.search); const out: Record<string, string> = {};
  let saved: Record<string, string> = {};
  try { saved = JSON.parse(localStorage.getItem('br_utms') || '{}'); } catch { /* ignore */ }
  for (const k of keys) { const v = q.get(k) || saved[k]; if (v) out[k] = v.slice(0, 500); }
  return out;
}
