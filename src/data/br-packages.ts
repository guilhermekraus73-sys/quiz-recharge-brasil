export const brPackages = [
  { id: 1, name: 'OPERADOR', emoji: '🎖️', cp: 1800, bonus: 1800, amount: 2990, boxes: 20, badge: '' },
  { id: 2, name: 'ELITE', emoji: '🔥', cp: 3750, bonus: 3750, amount: 4990, boxes: 35, badge: 'MAIS POPULAR' },
  { id: 3, name: 'COMANDANTE', emoji: '👑', cp: 7500, bonus: 7500, amount: 6990, boxes: 75, badge: 'MELHOR VALOR' },
  { id: 4, name: 'BLACK OPS', emoji: '💀', cp: 11250, bonus: 11250, amount: 8990, boxes: 150, badge: 'EDIÇÃO LIMITADA' },
] as const;

export function getBrPackage(id: number) {
  const pkg = brPackages.find((item) => item.id === id);
  if (!pkg) throw new Error('Pacote de recarga inválido.');
  return pkg;
}
export const formatBRL = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatCP = (cp: number) => cp.toLocaleString('pt-BR');