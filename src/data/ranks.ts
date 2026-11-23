export interface Rank {
  name: string;
  emoji: string;
  min: number;
  max: number;
}

// Patentes según aciertos (0-10)
export const ranks: Rank[] = [
  { name: 'Recluta', emoji: '🎖️', min: 0, max: 2 },
  { name: 'Soldado', emoji: '🪖', min: 3, max: 4 },
  { name: 'Veterano', emoji: '⭐', min: 5, max: 6 },
  { name: 'Elite', emoji: '🔥', min: 7, max: 8 },
  { name: 'Operador Especial', emoji: '👑', min: 9, max: 10 },
];

export const XP_PER_CORRECT = 100;

export const getRank = (correct: number): Rank => {
  return (
    ranks.find((r) => correct >= r.min && correct <= r.max) ?? ranks[0]
  );
};
