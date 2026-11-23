import { Target, Crosshair, Shield, Loader2, Gift, Users } from 'lucide-react';
import { useEffect, useState, memo } from 'react';
import codmHeroAsset from '@/assets/codm-hero-main.png.asset.json';
import codmBanner from '@/assets/codm-banner.png';
import codmIcon from '@/assets/codm-icon.png';
import codmHeroBanner from '@/assets/codm-hero-banner.png';
import cpCoin from '@/assets/cp-coin.png';
import { codmQuestions } from '@/data/questions';
import { useImagePreloader, preloadNextPageImages } from '@/hooks/useImagePreloader';

interface QuizIntroProps {
  onStart: () => void;
}

// All quiz images to preload
const quizImages = codmQuestions.map(q => q.image);

// Next page images (Identificar)
const nextPageImages = [
  codmBanner,
  codmIcon,
  codmHeroBanner,
  cpCoin,
];

const QuizIntro = memo(({ onStart }: QuizIntroProps) => {
  const { isLoading, isReady } = useImagePreloader([codmHeroAsset.url, ...quizImages], true);

  // Preload next page images when quiz images are ready
  useEffect(() => {
    if (isReady) {
      preloadNextPageImages(nextPageImages);
    }
  }, [isReady]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">Cargando quiz...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="relative w-full h-64 md:h-80 overflow-hidden">
        <img 
          src={codmHeroAsset.url} 
          alt="Call of Duty Mobile" 
          className="w-full h-full object-cover object-top"
          loading="eager"
          decoding="async"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />

        {/* Live players badge */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-cod-dark/80 backdrop-blur-sm border border-border shadow-lg">
            <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-success font-bold text-sm">279</span>
            <span className="text-muted-foreground text-sm">jugando ahora</span>
          </div>
        </div>
      </div>


      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 -mt-16 relative z-10">
        <div className="w-full max-w-lg animate-slide-up">
          {/* Card */}
          <div className="card-military rounded-xl p-6 space-y-6">
            {/* Badge + Title */}
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md border border-primary/40 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                <span className="font-display text-primary text-xs font-semibold tracking-widest uppercase">
                  Operación Especial
                </span>
              </div>
              <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient-gold glow-text mb-3">
                DESAFÍO COD MOBILE
              </h1>
              <p className="text-muted-foreground text-base">
                ¡Supera el reto y obtén hasta{' '}
                <span className="text-primary font-bold">90% OFF</span> en paquetes de CP!
              </p>
            </div>

            {/* Objective Section */}
            <div className="bg-cod-dark/50 rounded-lg p-4 border border-primary/20">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center flex-shrink-0">
                  <Gift className="w-5 h-5 text-primary" />
                </div>
                <span className="font-display text-cod-text font-semibold">
                  Objetivo de la Misión
                </span>
              </div>
              <p className="text-cod-text text-sm">
                ¡Acierta <span className="text-primary font-bold">90%+</span> y accede a descuentos exclusivos!
              </p>
            </div>

            {/* Tactical Report Section */}
            <div className="bg-cod-dark/50 rounded-lg p-4 border border-border">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-secondary" />
                </div>
                <span className="font-display text-cod-text font-semibold">
                  Informe Táctico
                </span>
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Crosshair className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>10 preguntas sobre COD Mobile</span>
                </li>
                <li className="flex items-start gap-2">
                  <Crosshair className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Completa la misión en menos de 2 minutos</span>
                </li>
                <li className="flex items-start gap-2">
                  <Target className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                  <span>Oferta disponible por tiempo limitado</span>
                </li>
              </ul>
            </div>

            {/* Start Button */}
            <button
              onClick={onStart}
              className="btn-tactical w-full py-4 rounded-lg text-lg relative z-10 animate-pulse-gold"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                COMENZAR MISIÓN 🔥
              </span>
            </button>

            {/* Footer count */}
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
              <Users className="w-4 h-4" />
              <span>+15.000 soldados ya completaron</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
});

QuizIntro.displayName = 'QuizIntro';

export default QuizIntro;
