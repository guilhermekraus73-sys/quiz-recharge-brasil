export const brPackages = [
  { id: 1, name: 'OPERADOR', emoji: '🎖️', cp: 1800, bonus: 1800, amount: 2990, boxes: 20, badge: '', badgeIcon: '', caktoOfferId: 'yaba262' as string, checkoutUrl: 'https://pay.kirvano.com/c8376607-d863-455b-8434-f71910069b5d' },
  { id: 2, name: 'ELITE', emoji: '🔥', cp: 3750, bonus: 3750, amount: 4990, boxes: 35, badge: 'MAIS POPULAR', badgeIcon: '⭐', caktoOfferId: '368ca6z' as string, checkoutUrl: 'https://pay.kirvano.com/89ce1816-4eca-49dc-86b1-1ba1af7d9a6c' },
  { id: 3, name: 'COMANDANTE', emoji: '👑', cp: 7500, bonus: 7500, amount: 6990, boxes: 75, badge: 'MELHOR VALOR', badgeIcon: '🔥', caktoOfferId: 'fvc3y3g' as string, checkoutUrl: 'https://pay.kirvano.com/1805828b-b164-41ea-b898-352dd88be3c7' },
  { id: 4, name: 'BLACK OPS', emoji: '💀', cp: 11250, bonus: 11250, amount: 8990, boxes: 150, badge: 'EDIÇÃO LIMITADA', badgeIcon: '🚀', caktoOfferId: '37sa3j7' as string, checkoutUrl: 'https://pay.kirvano.com/47a4084d-7209-44e3-b239-01fb86d1c04b' },
  { id: 5, name: 'LENDÁRIO', emoji: '⚡', cp: 15000, bonus: 15000, amount: 10990, boxes: 225, badge: '', badgeIcon: '', caktoOfferId: 'p2iv5ae' as string, checkoutUrl: 'https://pay.kirvano.com/ac815c4c-d786-44c0-8d5e-2dc584d39b06' },
  { id: 6, name: 'SUPREMO', emoji: '💎', cp: 20000, bonus: 20000, amount: 12990, boxes: 350, badge: 'VALOR MÁXIMO', badgeIcon: '💎', caktoOfferId: '36z7f65' as string, checkoutUrl: 'https://pay.kirvano.com/8423c462-aa7c-406d-8ead-714a1b41200b' },
] as const;
// Recharge buttons use checkoutUrl; Cakto offer IDs remain for the existing integrated checkout and Método COD plans.

export function getBrPackage(id: number) {
  const pkg = brPackages.find((item) => item.id === id);
  if (!pkg) throw new Error('Pacote de recarga inválido.');
  return pkg;
}
export const formatBRL = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatCP = (cp: number) => cp.toLocaleString('pt-BR');