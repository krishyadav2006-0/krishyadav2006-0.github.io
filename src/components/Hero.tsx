import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDown, FileDown, MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { person } from '../content';
import type { Mode } from '../lib/hooks';
import { scrollToId } from '../lib/scroll';
import type { ChipScene } from './ChipScene';
import { Magnetic } from './ui';

function Chip({ mode }: { mode: Mode }) {
  const canvas = useRef<HTMLCanvasElement>(null), scene = useRef<ChipScene | null>(null), latest = useRef(mode);
  const calm = !!useReducedMotion();
  const [state, setState] = useState<'wait' | 'on' | 'none'>('wait');
  latest.current = mode;
  useEffect(() => {
    let gone = false;
    // three.js is large, so it loads after the words are on screen.
    import('./ChipScene').then(({ startChip }) => {
      if (gone || !canvas.current) return;
      scene.current = startChip(canvas.current, calm, latest.current === 'light');
      setState('on');
    }).catch(() => { if (!gone) setState('none'); });
    return () => { gone = true; scene.current?.dispose(); scene.current = null; };
  }, [calm]);
  useEffect(() => { scene.current?.setLight(mode === 'light'); }, [mode]);
  return (
    <div aria-hidden className="absolute inset-0">
      <div className="absolute inset-0 bg-[radial-gradient(46%_50%_at_50%_26%,var(--glow),transparent)] opacity-60 lg:bg-[radial-gradient(40%_60%_at_74%_50%,var(--glow),transparent)]" />
      {state !== 'none' && <canvas key={String(calm)} ref={canvas} className={`size-full transition-opacity duration-1000 ${state === 'on' ? 'opacity-100' : 'opacity-0'}`} />}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_34%,transparent_64%)] lg:bg-[linear-gradient(to_right,var(--bg)_24%,transparent_60%),linear-gradient(to_top,var(--bg),transparent_18%)]" />
    </div>
  );
}

function Roles() {
  const calm = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (calm) return;
    const t = setInterval(() => setN(v => (v + 1) % person.roles.length), 3200);
    return () => clearInterval(t);
  }, [calm]);
  return (
    <p className="mt-4 max-w-[30em] min-h-[3.2em] text-[17px] leading-[1.5] font-medium text-cyan sm:min-h-[1.6em] sm:text-xl">
      <span className="sr-only">{person.roles.join(', ')}</span>
      <AnimatePresence mode="wait">
        <motion.span key={n} aria-hidden className="block" initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }} transition={{ duration: .35 }}>{calm ? person.roles.join(' · ') : person.roles[n]}</motion.span>
      </AnimatePresence>
    </p>
  );
}

export function Hero({ mode }: { mode: Mode }) {
  const calm = useReducedMotion();
  const rise = (delay: number) => ({ initial: calm ? false as const : { opacity: 0, y: 26 }, animate: { opacity: 1, y: 0 }, transition: { duration: .8, delay: 1 + delay, ease: [.2, .8, .2, 1] as const } });
  const go = (id: string) => (e: { preventDefault(): void }) => { e.preventDefault(); scrollToId(id); };
  return (
    <section id="top" tabIndex={-1} className="relative flex min-h-svh items-end outline-none lg:items-center">
      <Chip mode={mode} />
      <div className="wrap relative pt-[41svh] pb-14 lg:py-28">
        <h1 aria-label={person.hello} className="max-w-[9.5em] text-[clamp(46px,8.2vw,112px)] leading-[.98] font-semibold">
          {person.hello.split(' ').map((word, w) => (
            <span key={w} aria-hidden className="inline-block whitespace-nowrap">
              {[...word].map((ch, i) => <motion.span key={i} className="inline-block" initial={calm ? false : { opacity: 0, y: '.5em', rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: .7, delay: .9 + w * .12 + i * .035, ease: [.2, .9, .2, 1] }}>{ch}</motion.span>)}
              &nbsp;
            </span>
          ))}
        </h1>
        <motion.p {...rise(.35)} className="gradient-text mt-5 max-w-[17em] pb-1 text-balance font-display text-[clamp(23px,3vw,38px)] leading-[1.18] font-medium tracking-tight">{person.headline}</motion.p>
        <motion.div {...rise(.45)}><Roles /></motion.div>
        <motion.p {...rise(.55)} className="mt-3 max-w-[33em] text-[17px] text-muted sm:text-lg">{person.intro}</motion.p>
        <motion.div {...rise(.65)} className="mt-7 flex flex-wrap gap-2.5 sm:gap-3">
          <Magnetic look="primary" href="#projects" onClick={go('projects')}>Explore My Work<ArrowDown size={18} aria-hidden /></Magnetic>
          <Magnetic href="#contact" onClick={go('contact')}><MessageCircle size={18} aria-hidden />Let's Connect</Magnetic>
          <Magnetic href={person.resume} download><FileDown size={18} aria-hidden />Download Resume</Magnetic>
        </motion.div>
      </div>
    </section>
  );
}
