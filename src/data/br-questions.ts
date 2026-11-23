import { codmQuestions } from './questions';
import pointsBR from '@/assets/q1-pontos-br.jpg';
import determinedBR from '@/assets/q9-determinado-br.jpg';

const translations = [
  ['Qual é a moeda premium usada para comprar itens em Call of Duty: Mobile?', ['Créditos', 'CP (COD Points)', 'Diamantes', 'Moedas de ouro']],
  ['Qual modo de jogo permite até 100 jogadores em um mapa grande?', ['Multijogador', 'Zumbis', 'Battle Royale', 'Tiroteio']],
  ['Qual é o nome do personagem icônico com máscara de caveira em COD Mobile?', ['Price', 'Ghost', 'Soap', 'Alex Mason']],
  ['Quantos jogadores formam uma equipe no modo Buscar e Destruir?', ['4 jogadores', '5 jogadores', '6 jogadores', '8 jogadores']],
  ['Qual classe permite curar aliados no Battle Royale?', ['Batedor', 'Médico', 'Ninja', 'Defensor']],
  ['Qual arma é conhecida como AK-47 no jogo?', ['AK117', 'AK-47', 'ASM10', 'Man-O-War']],
  ['Qual pontuação é necessária para desbloquear a série de pontuação VTOL?', ['1.200 pontos', '1.400 pontos', '1.600 pontos', '1.800 pontos']],
  ['Em qual mapa clássico de COD você pode jogar no modo Multijogador?', ['Verdansk', 'Nuketown', 'Erangel', 'Pochinki']],
  ['Qual vantagem permite se recuperar mais rápido de granadas táticas?', ['Persistência', 'Fantasma', 'Determinado', 'Leve']],
  ['Qual empresa desenvolveu Call of Duty: Mobile?', ['TiMi Studios', 'Epic Games', 'Supercell', 'Riot Games']],
] as const;

export const brQuestions = codmQuestions.map((q, index) => {
  const text = translations[index];
  if (!text) throw new Error('Tradução da pergunta ausente.');
  return { ...q, image: index === 0 ? pointsBR : index === 8 ? determinedBR : q.image, question: text[0], options: [...text[1]] };
});
export function scoreBrAnswers(answers: (number | null)[]) {
  const correct = brQuestions.reduce((n, q, i) => n + (answers[i] === q.correctAnswer ? 1 : 0), 0);
  return { correct, total: brQuestions.length, percentage: Math.round(correct / brQuestions.length * 100) };
}