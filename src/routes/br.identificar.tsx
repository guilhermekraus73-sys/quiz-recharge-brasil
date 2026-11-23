import { createFileRoute } from '@tanstack/react-router';
import BrIdentify from '@/components/br/BrIdentify';
import { brMeta } from '@/lib/br-meta';
export const Route = createFileRoute('/br/identificar')({ head: () => brMeta('Identificar jogador — COD Mobile Brasil', 'Informe o ID do jogador para escolher sua recarga de CP em reais.'), component: BrIdentify });