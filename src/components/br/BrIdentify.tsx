import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, ChevronRight } from 'lucide-react';
import strip from '@/assets/codm-strip-br.png';
import { BannerSlider } from '@/components/BannerSlider';
import { BrLayout, brNavigate } from './BrLayout';

export default function BrIdentify() {
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  return <BrLayout page="identify_br" cover={false}><section>
    <BannerSlider className="mb-6 rounded-xl" pauseLabel="Pausar banner" playLabel="Reproduzir banner" />
    <p className="mb-3 text-sm italic text-muted-foreground">Seleção de jogo</p>
    <img src={strip} alt="Call of Duty Mobile — Pagamento seguro" className="mb-6 aspect-[7/1] w-full rounded-xl object-cover" />
    <div className="rounded-xl border border-border bg-card p-5">
    <div className="mb-4 flex items-center gap-3">
      <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">1</div>
      <h1 className="flex items-center gap-2 text-lg font-semibold"><User className="size-5 text-primary" />Identifique sua conta</h1>
    </div>
    <form onSubmit={e => { e.preventDefault(); if (!/^\d{5,30}$/.test(id.trim())) { setError('Informe um ID numérico válido, com pelo menos 5 dígitos.'); return; } sessionStorage.setItem('codm_br_player_id', id.trim()); brNavigate('/br/recarga'); }} className="space-y-5">
      <label className="block space-y-2"><span>ID do jogador</span><Input inputMode="numeric" maxLength={30} placeholder="Digite seu ID do COD Mobile" value={id} onChange={e => { setId(e.target.value); setError(''); }} className="h-12" required /></label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <p className="text-muted-foreground text-sm">Confira seu ID antes de continuar. Os CP serão destinados à conta informada no pedido.</p>
      <Button type="submit" disabled={!id.trim()} className="btn-tactical min-h-12 h-auto w-full whitespace-normal py-4">Ver recargas <ChevronRight /></Button>
    </form>
    </div>
  </section></BrLayout>;
}