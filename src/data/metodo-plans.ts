import { getBrPackage } from './br-packages';

// Each plan reuses a BR Cakto offer, so its price always follows the shared catalog.
const plan = (packageId: number, name: string, tagline: string, badge: string, includes: string[]) => {
  const pkg = getBrPackage(packageId);
  return { packageId, name, tagline, badge, includes, amount: pkg.amount, checkoutUrl: `https://pay.cakto.com.br/${pkg.caktoOfferId}` };
};

export const metodoPlans = [
  plan(1, 'RECRUTA', 'O essencial para começar certo', '', [
    'Guia de CP: onde juntar e quando gastar',
    'Como funcionam as caixas e os sorteios',
    'Configuração de sensibilidade e HUD',
    'Checklist diário de missões',
  ]),
  plan(2, 'VETERANO', 'Para subir de patente de verdade', 'MAIS ESCOLHIDO', [
    'Tudo do plano Recruta',
    'Rota de patente: do Novato ao Lendário',
    'Classes e armas para cada mapa',
    'Segredos do Passe de Batalha',
    'Estratégia de caixas: quando parar',
  ]),
  plan(3, 'LENDÁRIO', 'O método completo, sem nada trancado', 'COMPLETO', [
    'Tudo do plano Veterano',
    'Segredos avançados de Battle Royale',
    'Táticas de esquadrão e rotação',
    'Plano semanal de eventos e recompensas',
    'Guia de skins e camuflagens raras',
    'Atualizações a cada nova temporada',
  ]),
] as const;
