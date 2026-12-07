import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, Crosshair, Trophy, RefreshCw, Check, Gift, Shield, Target, Users } from 'lucide-react';
import { BannerSlider } from '@/components/BannerSlider';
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
  return <BrLayout page="quiz_br" cover={false}><div className="mx-auto max-w-lg">
    {stage === 'intro' && <section className="animate-slide-up">
      <div className="relative">
        <BannerSlider className="rounded-xl" pauseLabel="Pausar banner" playLabel="Reproduzir banner" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 rounded-b-xl bg-linear-to-b from-transparent to-background" />
        <div className="absolute left-1/2 top-7 z-20 -translate-x-1/2">
          <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-border bg-cod-dark/80 px-4 py-2 shadow-lg backdrop-blur-sm">
            <span className="size-2 rounded-full bg-success" />
            <Users className="size-4 text-muted-foreground" />
            <span className="text-sm font-bold text-success">279</span>
            <span className="text-sm text-muted-foreground">jogando agora</span>
          </div>
        </div>
      </div>
      <div className="card-military relative z-10 -mt-2 space-y-6 rounded-xl p-6">
        <div className="text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-primary/40 px-3 py-1">
            <span className="size-1.5 rounded-full bg-primary" />
            <span className="font-display text-xs font-semibold uppercase text-primary">Operação Especial</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-gradient-gold glow-text mb-3 md:text-4xl">DESAFIO COD MOBILE</h1>
          <p className="text-base text-muted-foreground">Supere o desafio e desbloqueie <span className="font-bold text-primary">bônus em dobro</span> em pacotes de CP!</p>
        </div>
        <div className="rounded-lg border border-primary/20 bg-cod-dark/50 p-4">
          <div className="mb-2 flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/20"><Gift className="size-5 text-primary" /></div>
            <h2 className="font-display font-semibold text-cod-text">Objetivo da Missão</h2>
          </div>
          <p className="text-sm text-cod-text">Acerte <span className="font-bold text-primary">70%+</span> e resgate sua oferta exclusiva!</p>
        </div>
        <div className="rounded-lg border border-border bg-cod-dark/50 p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary/20"><Shield className="size-5 text-secondary" /></div>
            <h2 className="font-display font-semibold text-cod-text">Relatório Tático</h2>
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2"><Crosshair className="mt-0.5 size-4 shrink-0 text-primary" /><span>10 perguntas sobre COD Mobile</span></li>
            <li className="flex items-start gap-2"><Crosshair className="mt-0.5 size-4 shrink-0 text-primary" /><span>Complete a missão em menos de 2 minutos</span></li>
            <li className="flex items-start gap-2"><Target className="mt-0.5 size-4 shrink-0 text-success" /><span>Oferta disponível por tempo limitado</span></li>
          </ul>
        </div>
        <Button onClick={() => setStage('playing')} className="btn-tactical h-auto min-h-12 w-full whitespace-normal rounded-lg py-4 text-lg">COMEÇAR MISSÃO 🔥</Button>
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><Users className="size-4" />+15.000 soldados já completaram</p>
      </div>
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