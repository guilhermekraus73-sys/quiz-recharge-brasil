export const brPackages = [
  { id: 1, name: 'OPERADOR', emoji: '🎖️', cp: 1800, bonus: 1800, amount: 2990, boxes: 20, badge: '', badgeIcon: '', caktoOfferId: 'yaba262' as string, checkoutUrl: 'https://pay.kirvano.com/61293457-1ab1-4fe9-98e8-9cf2b63df2ed' },
  { id: 2, name: 'ELITE', emoji: '🔥', cp: 3750, bonus: 3750, amount: 4990, boxes: 35, badge: 'MAIS POPULAR', badgeIcon: '⭐', caktoOfferId: '368ca6z' as string, checkoutUrl: 'https://pay.kirvano.com/0005493c-9049-4ef6-83ec-35854b0f229f' },
  { id: 3, name: 'COMANDANTE', emoji: '👑', cp: 7500, bonus: 7500, amount: 6990, boxes: 75, badge: 'MELHOR VALOR', badgeIcon: '🔥', caktoOfferId: 'fvc3y3g' as string, checkoutUrl: 'https://pay.kirvano.com/dcdb12ca-f02e-4435-a3c4-10b25169edf4' },
  { id: 4, name: 'BLACK OPS', emoji: '💀', cp: 11250, bonus: 11250, amount: 8990, boxes: 150, badge: 'EDIÇÃO LIMITADA', badgeIcon: '🚀', caktoOfferId: '37sa3j7' as string, checkoutUrl: 'https://pay.kirvano.com/9f4320b0-a0fb-4ee6-8a17-388278cc6354' },
  { id: 5, name: 'LENDÁRIO', emoji: '⚡', cp: 15000, bonus: 15000, amount: 10990, boxes: 225, badge: '', badgeIcon: '', caktoOfferId: 'p2iv5ae' as string, checkoutUrl: '' },
  { id: 6, name: 'SUPREMO', emoji: '💎', cp: 20000, bonus: 20000, amount: 12990, boxes: 350, badge: 'VALOR MÁXIMO', badgeIcon: '💎', caktoOfferId: '36z7f65' as string, checkoutUrl: '' },
] as const;
// Fill caktoOfferId with each Cakto offer id; empty ids keep the Kirvano link. Packages 5 and 6 have no Kirvano link.

export function getBrPackage(id: number) {
  const pkg = brPackages.find((item) => item.id === id);
  if (!pkg) throw new Error('Pacote de recarga inválido.');
  return pkg;
}
export const formatBRL = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatCP = (cp: number) => cp.toLocaleString('pt-BR');