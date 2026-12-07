import { useEffect } from 'react';
import { Check, ChevronRight, Coins, Crosshair, LockKeyhole, PackageOpen, ShieldCheck, Swords, Trophy } from 'lucide-react';
import { BannerSlider } from '@/components/BannerSlider';
import { usePageTracking } from '@/hooks/usePageTracking';
import { initUTMTracking, trackPageView } from '@/lib/utmify';
import { saveUtms, withUtms } from '@/lib/br-utms';
import { metodoPlans } from '@/data/metodo-plans';
import { formatBRL } from '@/data/br-packages';

const pillars = [
  { icon: Coins, title: 'Ganhar CP', text: 'Onde o jogo devolve CP, quais eventos valem a pena e a hora certa de gastar para render mais.' },
  { icon: PackageOpen, title: 'Abrir caixas', text: 'Como os sorteios funcionam, quanto cada tentativa custa e quando parar para não desperdiçar.' },
  { icon: Trophy, title: 'Subir de patente', text: 'A rota do Novato ao Lendário no ranqueado, com classes, mapas e hábitos de quem sobe rápido.' },
  { icon: Crosshair, title: 'Jogar melhor', text: 'Sensibilidade, HUD, movimentação e mira ajustadas para você ganhar mais trocas de tiro.' },
];

const steps = [
  { n: '01', title: 'Escolha seu plano', text: 'Cada plano libera mais módulos e mais segredos do método.' },
  { n: '02', title: 'Receba o acesso', text: 'Depois do pagamento, o guia chega no e-mail informado na compra.' },
  { n: '03', title: 'Aplique no jogo', text: 'Siga o passo a passo no seu ritmo e acompanhe sua evolução.' },
];

const faqs = [
  { q: 'O que é o Método COD?', a: 'É um guia digital em português com o passo a passo para aproveitar melhor seus CP, abrir caixas com estratégia e subir de patente no Call of Duty Mobile.' },
  { q: 'O guia dá CP grátis ou usa hack?', a: 'Não. O método ensina apenas caminhos permitidos pelo próprio jogo: eventos, Passe de Batalha, missões e boas decisões de compra. Nada de trapaça, nada que coloque sua conta em risco.' },
  { q: 'Qual a diferença entre os planos?', a: 'O Recruta cobre o essencial de CP e caixas. O Veterano acrescenta a rota de patente. O Lendário libera o método completo, com os segredos avançados e as atualizações de temporada.' },
  { q: 'Como eu pago?', a: 'Pelo checkout seguro, com Pix ou cartão.' },
];

export default function MetodoCod() {
  usePageTracking('metodo');
  useEffect(() => {
    initUTMTracking(); trackPageView('metodo'); saveUtms();
    const previous = document.documentElement.lang;
    document.documentElement.lang = 'pt-BR';
    return () => { document.documentElement.lang = previous; };
  }, []);

  return (
    <main lang="pt-BR" className="min-h-screen bg-background text-card-foreground">
      <header className="border-b border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 text-sm">
          <span className="min-w-0 truncate"><strong className="font-display tracking-wider text-primary">MÉTODO COD</strong><span className="text-muted-foreground"> | GUIA TÁTICO</span></span>
          <a href="#planos" className="shrink-0 rounded-md border border-primary/60 px-3 py-1.5 font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground">Ver planos</a>
        </div>
      </header>

      <section className="mx-auto w-full max-w-5xl px-4 pt-4">
        <BannerSlider className="rounded-xl border border-border" pauseLabel="Pausar banners" playLabel="Reproduzir banners" />
        <div className="card-military relative z-10 -mt-2 rounded-xl p-6 text-center sm:p-10">
          <p className="mb-3 inline-block rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-primary">Operação: evolução</p>
          <h1 className="font-display text-4xl font-black leading-tight text-gradient-gold glow-text sm:text-6xl">MÉTODO COD</h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg font-medium text-card-foreground sm:text-xl">O guia que ensina a <span className="text-primary">ganhar CP</span>, <span className="text-primary">abrir caixas</span> do jeito certo e <span className="text-primary">subir de patente</span> no Call of Duty Mobile.</p>
          <a href="#planos" className="btn-tactical animate-pulse-gold mx-auto mt-7 flex w-full max-w-sm items-center justify-center gap-2 rounded-xl py-4 text-lg">Quero o método <ChevronRight className="size-5" /></a>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="size-4 text-success" />Só estratégias permitidas pelo jogo, sem hack</p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-12">
        <h2 className="font-display text-center text-2xl font-bold text-primary sm:text-3xl">O que você vai dominar</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {pillars.map(({ icon: Icon, title, text }) => (
            <article key={title} className="card-military flex gap-4 rounded-xl p-5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-primary/10"><Icon className="size-6 text-primary" /></div>
              <div className="min-w-0"><h3 className="font-display text-lg font-bold">{title}</h3><p className="mt-1 text-muted-foreground">{text}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto w-full max-w-5xl px-4 py-12">
          <h2 className="font-display text-center text-2xl font-bold text-primary sm:text-3xl">Como funciona</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="text-center">
                <span className="font-display text-4xl font-black text-primary/40">{s.n}</span>
                <h3 className="font-display mt-2 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="planos" className="mx-auto w-full max-w-5xl scroll-mt-4 px-4 py-12">
        <h2 className="font-display text-center text-2xl font-bold text-primary sm:text-3xl">Escolha seu plano</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">Quanto maior o plano, mais módulos, mais conquistas e mais segredos liberados.</p>
        <div className="mt-10 grid items-stretch gap-6 md:grid-cols-3">
          {metodoPlans.map((plan, i) => {
            const featured = i === 1;
            return (
              <article key={plan.name} className={`card-military relative flex flex-col rounded-xl p-6 ${featured ? 'border-primary glow-gold md:-my-3' : ''}`}>
                {plan.badge && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-3 py-1 text-xs font-bold tracking-wider text-primary-foreground">{plan.badge}</span>}
                <div className="flex items-center gap-2 text-primary">{Array.from({ length: i + 1 }, (_, n) => <Swords key={n} className="size-5" />)}</div>
                <h3 className="font-display mt-3 text-2xl font-black">{plan.name}</h3>
                <p className="mt-1 text-muted-foreground">{plan.tagline}</p>
                <p className="mt-5 font-display text-4xl font-black text-primary">{formatBRL(plan.amount)}</p>
                <p className="text-sm text-muted-foreground">pagamento único</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {plan.includes.map((item) => (
                    <li key={item} className="flex gap-2"><Check className="mt-0.5 size-5 shrink-0 text-success" /><span>{item}</span></li>
                  ))}
                </ul>
                <button type="button" onClick={() => { window.location.href = withUtms(plan.checkoutUrl); }} className={`btn-tactical mt-7 w-full rounded-xl py-4 text-base ${featured ? 'animate-pulse-gold' : ''}`}>Quero o plano {plan.name}</button>
              </article>
            );
          })}
        </div>
        <p className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground"><LockKeyhole className="size-4" />Pagamento seguro com Pix ou cartão</p>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto w-full max-w-3xl px-4 py-12">
          <h2 className="font-display text-center text-2xl font-bold text-primary sm:text-3xl">Perguntas frequentes</h2>
          <div className="mt-8 space-y-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-lg border border-border bg-background p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-lg font-semibold">{f.q}<ChevronRight className="size-5 shrink-0 text-primary transition-transform group-open:rotate-90" /></summary>
                <p className="mt-3 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-border px-4 py-6 text-center text-xs text-muted-foreground">
        <p>Método COD · Guia digital independente · Valores em reais</p>
        <p className="mt-1">Este produto não é afiliado, patrocinado ou endossado pela Activision. Call of Duty é marca registrada de sua respectiva dona.</p>
      </footer>
    </main>
  );
}
