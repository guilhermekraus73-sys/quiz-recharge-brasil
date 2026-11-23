import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { User, ChevronRight } from 'lucide-react';
import { BrLayout, brNavigate } from './BrLayout';

export default function BrIdentify() {
  const [id, setId] = useState('');
  const [error, setError] = useState('');
  return <BrLayout page="identify_br"><section className="mx-auto max-w-xl py-4">
    <h1 className="font-display mb-6 flex items-center gap-3 text-xl"><User className="text-primary" />Identifique sua conta</h1>
    <form onSubmit={e => { e.preventDefault(); if (!/^\d{5,30}$/.test(id.trim())) { setError('Informe um ID numérico válido, com pelo menos 5 dígitos.'); return; } sessionStorage.setItem('codm_br_player_id', id.trim()); brNavigate('/br/recarga'); }} className="space-y-5">
      <label className="block space-y-2"><span>ID do jogador</span><Input inputMode="numeric" maxLength={30} placeholder="Digite seu ID do COD Mobile" value={id} onChange={e => { setId(e.target.value); setError(''); }} className="h-12" required /></label>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <p className="text-muted-foreground text-sm">Confira seu ID antes de continuar. Os CP serão destinados à conta informada no pedido.</p>
      <Button type="submit" disabled={!id.trim()} className="btn-tactical min-h-12 h-auto w-full whitespace-normal py-4">Ver recargas <ChevronRight /></Button>
    </form>
  </section></BrLayout>;
}