import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, Crosshair, Trophy, RefreshCw, Check, X } from 'lucide-react';
import { brQuestions, scoreBrAnswers } from '@/data/br-questions';
import { BrLayout, brNavigate } from './BrLayout';
import { cn } from '@/lib/utils';

export default function BrQuiz() {
  const [stage, setStage] = useState<'intro' | 'playing' | 'result'>('intro');
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const q = brQuestions[index];
  const score = scoreBrAnswers(answers);
  function reset() { setStage('intro'); setIndex(0); setAnswers([]); setSelected(null); setFeedback(false); }
  function confirm() {
    if (!q || selected === null || feedback) return;
    setAnswers(prev => [...prev, selected]); setFeedback(true);
    timer.current = setTimeout(() => {
      if (index === brQuestions.length - 1) setStage('result');
      else setIndex(i => i + 1);
      setSelected(null); setFeedback(false);
    }, 800);
  }
  return <BrLayout page="quiz_br" cover={stage === 'intro'}><div className="mx-auto max-w-lg">
    {stage === 'intro' && <section className="space-y-6 py-2 text-center animate-slide-up">
      <p className="text-primary font-display text-xs">OPERAÇÃO ESPECIAL</p>
      <h1 className="font-display text-3xl font-bold text-primary">DESAFIO COD MOBILE</h1>
      <p className="text-muted-foreground text-lg">Supere o desafio e desbloqueie ofertas em pacotes de CP!</p>
      <div className="border-y border-border py-5 text-left space-y-3"><h2 className="font-display font-semibold">Objetivo da missão</h2><p>Acerte pelo menos 70% das perguntas e resgate sua oferta.</p><p className="flex items-center gap-2 text-muted-foreground"><Crosshair className="size-4 text-primary" />10 perguntas sobre COD Mobile</p><p className="text-muted-foreground">Complete a missão e descubra sua pontuação.</p></div>
      <Button onClick={() => setStage('playing')} className="btn-tactical h-auto min-h-12 w-full whitespace-normal py-4">COMEÇAR MISSÃO <ChevronRight /></Button>
    </section>}
    {stage === 'playing' && q && <section key={index} className="animate-fade-in">
      <div className="mb-4 flex justify-between text-sm"><span>Pergunta {index + 1} de 10</span><span className="text-primary">{score.correct * 100} XP</span></div>
      <progress className="mb-6 h-2 w-full accent-primary" value={index + 1} max={10} />
      <img src={q.image} alt={`Imagem da pergunta ${index + 1}`} className="mb-5 aspect-[16/9] w-full rounded-lg object-cover" />
      <h1 className="font-display text-xl font-semibold leading-snug mb-5">{q.question}</h1>
      <div className="space-y-3 mb-5">{q.options.map((option, i) => <Button key={option} variant="outline" aria-pressed={selected === i} onClick={() => setSelected(i)} disabled={feedback} className={cn('h-auto min-h-14 w-full justify-start whitespace-normal text-left p-3 text-base', selected === i && 'border-primary bg-primary/10', feedback && i === q.correctAnswer && 'border-success text-success', feedback && selected === i && i !== q.correctAnswer && 'border-destructive text-destructive')}><span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-current">{feedback && i === q.correctAnswer ? <Check /> : String.fromCharCode(65 + i)}</span>{option}</Button>)}</div>
      {feedback ? <p role="status" className={cn('py-4 text-center font-semibold', selected === q.correctAnswer ? 'text-success' : 'text-destructive')}>{selected === q.correctAnswer ? 'Resposta correta!' : 'Resposta incorreta!'}</p> : <Button className="btn-tactical h-auto min-h-12 w-full whitespace-normal py-4" disabled={selected === null} onClick={confirm}>Confirmar resposta <ChevronRight /></Button>}
    </section>}
    {stage === 'result' && <section className="py-8 text-center space-y-6 animate-slide-up"><Trophy className="mx-auto size-20 text-primary" /><h1 className="font-display text-2xl text-primary">Parabéns, soldado!</h1><p>{score.correct} de {score.total} respostas corretas · {score.percentage}% de acertos</p><p>Você desbloqueou os pacotes de CP com bônus em dobro!</p><Button className="btn-tactical w-full min-h-12 h-auto whitespace-normal py-4" onClick={() => brNavigate('/br/identificar')}>Resgatar oferta <ChevronRight /></Button><Button variant="outline" onClick={reset} className="w-full min-h-12"><RefreshCw />Jogar novamente</Button></section>}
  </div></BrLayout>;
}