import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { person } from '../content';
import { useActiveSection, useMedia, type Mode } from '../lib/hooks';
import { scrollToId } from '../lib/scroll';

const links = [['about', 'About'], ['skills', 'Skills'], ['projects', 'Projects'], ['experience', 'Experience'], ['achievements', 'Awards'], ['creative', 'Creative'], ['contact', 'Contact']] as const;
const ids = links.map(([id]) => id);

const Mark = ({ className = 'size-9' }) => <svg viewBox="0 0 32 32" className={className} aria-hidden><rect x=".5" y=".5" width="31" height="31" rx="8" fill="#0b0d14" stroke="#ffffff33" /><path d="M11 7v18M22 7l-9 9 9 9" fill="none" stroke="#5a8bff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function Nav({ mode, onMode }: { mode: Mode; onMode: () => void }) {
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const go = (id: string) => (e: { preventDefault(): void }) => { e.preventDefault(); setOpen(false); scrollToId(id); };
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 160, damping: 30 });
  return (
    <header className="fixed inset-x-0 top-0 z-40">
      <motion.div aria-hidden className="h-[3px] origin-left bg-[linear-gradient(90deg,var(--cyan),var(--blue),var(--violet))]" style={{ scaleX: progress }} />
      <div className="wrap pt-3">
        <nav aria-label="Main" className="glass flex h-15 items-center justify-between rounded-full bg-[color-mix(in_srgb,var(--bg)_90%,transparent)]! pr-2 pl-3">
          <a href="#top" onClick={go('top')} className="flex items-center gap-3 rounded-full font-display text-[17px] font-semibold tracking-tight"><Mark />{person.name}</a>
          <ul className="hidden items-center lg:flex">
            {links.map(([id, name]) => (
              <li key={id}><a href={`#${id}`} onClick={go(id)} aria-current={active === id ? 'true' : undefined} className={`relative block rounded-full px-4 py-2 text-[15px] transition-colors hover:text-text ${active === id ? 'text-text' : 'text-muted'}`}>
                {active === id && <motion.span layoutId="nav" className="absolute inset-0 rounded-full border border-line bg-glass-2" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{name}</span>
              </a></li>
            ))}
          </ul>
          <div className="flex items-center">
            <button onClick={onMode} aria-label={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} className="grid size-11 place-items-center rounded-full hover:bg-glass-2">{mode === 'dark' ? <Sun size={19} /> : <Moon size={19} />}</button>
            <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} className="grid size-11 place-items-center rounded-full hover:bg-glass-2 lg:hidden">{open ? <X size={21} /> : <Menu size={21} />}</button>
          </div>
        </nav>
        <AnimatePresence>
          {open && (
            <motion.ul id="menu" className="mt-2 rounded-3xl border border-line bg-raise p-3 shadow-2xl lg:hidden" initial={{ opacity: 0, y: -14, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: .98 }} transition={{ duration: .22 }}>
              {links.map(([id, name]) => <li key={id}><a href={`#${id}`} onClick={go(id)} className={`block rounded-2xl px-4 py-3 font-display text-xl font-medium ${active === id ? 'bg-glass-2' : ''}`}>{name}</a></li>)}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

/** Short opening: the K draws itself, then the page appears. */
export function Loader() {
  const calm = useReducedMotion();
  const [show, setShow] = useState(!calm);
  useEffect(() => { const t = setTimeout(() => setShow(false), 1150); return () => clearTimeout(t); }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div aria-hidden className="pointer-events-none fixed inset-0 z-[70] grid place-items-center bg-[#07080c]" exit={{ opacity: 0 }} transition={{ duration: .5 }}>
          <motion.svg viewBox="0 0 32 32" className="size-28" exit={{ scale: 2.4, opacity: 0 }} transition={{ duration: .5 }}>
            {['M11 6v20', 'M23 6L13 16l10 10'].map((d, i) => <motion.path key={d} d={d} fill="none" stroke={i ? '#8f6bff' : '#4d86ff'} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: .55, delay: i * .3, ease: 'easeInOut' }} />)}
          </motion.svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A ring that trails the mouse and opens up over things you can click. */
export function Cursor() {
  const fine = useMedia('(hover: hover) and (pointer: fine)');
  const calm = useReducedMotion();
  const x = useMotionValue(-100), y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: .6 }), ry = useSpring(y, { stiffness: 420, damping: 34, mass: .6 });
  const [state, setState] = useState<'off' | 'idle' | 'link' | 'text'>('off');
  const on = fine && !calm;
  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      root.classList.add('has-cursor');
      x.set(e.clientX); y.set(e.clientY);
      const t = e.target instanceof Element ? e.target : null;
      setState(t?.closest('input, textarea') ? 'text' : t?.closest('a, button, label, [data-open]') ? 'link' : 'idle');
    };
    const leave = () => setState('off');
    addEventListener('pointermove', move, { passive: true });
    root.addEventListener('mouseleave', leave);
    return () => { root.classList.remove('has-cursor'); removeEventListener('pointermove', move); root.removeEventListener('mouseleave', leave); };
  }, [on, x, y]);
  if (!on) return null;
  const seen = state === 'idle' || state === 'link';
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      <motion.span className="absolute -mt-1 -ml-1 size-2 rounded-full bg-cyan" style={{ x, y }} animate={{ opacity: seen ? 1 : 0 }} transition={{ duration: .15 }} />
      <motion.span className="absolute -mt-4.5 -ml-4.5 size-9 rounded-full border-[1.5px] border-blue" style={{ x: rx, y: ry }} animate={{ opacity: seen ? 1 : 0, scale: state === 'link' ? 1.6 : 1, backgroundColor: state === 'link' ? 'rgba(77,134,255,.18)' : 'rgba(77,134,255,0)' }} transition={{ duration: .2 }} />
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line py-8">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 text-[15px] text-muted">
        <span className="flex items-center gap-3"><Mark className="size-7" />{person.name}, {new Date().getFullYear()}</span>
        <a href="#top" onClick={e => { e.preventDefault(); scrollToId('top'); }} className="rounded py-2 hover:text-text">Back to top</a>
      </div>
    </footer>
  );
}
