import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import slide1 from '@/assets/codm-slide-1.webp.asset.json';
import slide2 from '@/assets/codm-slide-2.webp.asset.json';

const slides = [slide1.url, slide2.url];
const DURATION = 5000;

export function BannerSlider({ className = '', pauseLabel, playLabel }: { className?: string; pauseLabel: string; playLabel: string }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);

  // Decided after mount: the server cannot read the visitor's motion setting.
  useEffect(() => {
    setPlaying(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), DURATION);
    return () => window.clearTimeout(id);
  }, [playing, index]);

  return (
    <div className={`relative aspect-[4/3] overflow-hidden sm:aspect-[21/9] ${className}`}>
      {slides.map((src, n) => (
        <img
          key={src}
          src={src}
          alt="Call of Duty Mobile"
          width={1320}
          height={566}
          fetchPriority={n === 0 ? 'high' : 'low'}
          decoding="async"
          className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-in-out ${n === index ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute left-4 right-4 top-3 z-10 flex gap-2">
        {slides.map((src, n) => (
          <div key={src} className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/20">
            {n < index && <div className="h-full w-full rounded-full bg-primary" />}
            {n === index && (playing
              ? <div key={index} className="banner-progress h-full rounded-full bg-primary" style={{ animationDuration: `${DURATION}ms` }} />
              : <div className="h-full w-full rounded-full bg-primary" />)}
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? pauseLabel : playLabel}
        className="absolute bottom-3 right-3 z-10 flex size-9 items-center justify-center rounded-full border border-border bg-background/70 text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>
    </div>
  );
}
