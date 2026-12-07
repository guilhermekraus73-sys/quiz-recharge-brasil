import { z } from 'zod';
export function validCPF(value: string) {
  const digits = value.replace(/\D/g, '');
  if (!/^\d{11}$/.test(digits) || /^(\d)\1{10}$/.test(digits)) return false;
  for (let n = 9; n < 11; n++) {
    const sum = Array.from(digits.slice(0, n)).reduce((s, d, i) => s + Number(d) * (n + 1 - i), 0);
    const digit = (sum * 10 % 11) % 10;
    if (Number(digits[n]) !== digit) return false;
  }
  return true;
}
export const checkoutSchema = z.object({
  orderId: z.string().uuid(), token: z.string().uuid(),
  packageId: z.number().int().min(1).max(6),
  playerId: z.string().trim().regex(/^\d{5,30}$/, 'Informe um ID de jogador válido.'),
  name: z.string().trim().min(3, 'Informe seu nome completo.').max(100),
  email: z.string().email('Informe um e-mail válido.').max(150),
  cpf: z.string().transform(v => v.replace(/\D/g, '')).refine(validCPF, 'Informe um CPF válido.'),
  phone: z.string().transform(v => v.replace(/\D/g, '')).refine(v => /^\d{10,11}$/.test(v), 'Informe um telefone com DDD.'),
  utm: z.record(z.string().regex(/^(utm_(source|medium|campaign|content|term)|src|sck|xcod|fbclid|ttclid)$/), z.string().max(500)).optional(),
});
export const orderAccessSchema = z.object({ orderId: z.string().uuid(), token: z.string().uuid() });export const cardCheckoutSchema = checkoutSchema.extend({ cardToken: z.string().min(1).max(500), antifraudRef: z.string().min(1).max(500) });
