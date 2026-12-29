import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { holdScroll } from '../lib/scroll';

export type Origin = { top: number; right: number; bottom: number; left: number } | null;
export const originOf = (el: Element | null): Origin => {
  const box = el?.getBoundingClientRect();
  return box ? { top: box.top, right: innerWidth - box.right, bottom: innerHeight - box.bottom, left: box.left } : null;
};

/** A full page that grows out of the card that was clicked, and shrinks back into it. */
export function Expand({ label, origin, onClose, children }: { label: string; origin: Origin; onClose: () => void; children: ReactNode }) {
  const calm = useReducedMotion();
  const close = useRef<HTMLButtonElement>(null);
  const latest = useRef(onClose);
  latest.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    close.current?.focus({ preventScroll: true });
    holdScroll(true);
    document.documentElement.style.overflow = 'hidden';
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') latest.current(); };
    addEventListener('keydown', key);
    return () => {
      removeEventListener('keydown', key);
      document.documentElement.style.overflow = '';
      holdScroll(false);
      requestAnimationFrame(() => before?.focus({ preventScroll: true }));
    };
  }, []);
  const o = origin ?? { top: innerHeight * .35, right: innerWidth * .3, bottom: innerHeight * .35, left: innerWidth * .3 };
  const small = `inset(${Math.max(0, o.top)}px ${Math.max(0, o.right)}px ${Math.max(0, o.bottom)}px ${Math.max(0, o.left)}px round 26px)`;
  const shut = calm ? { opacity: 0 } : { clipPath: small, opacity: 0 };
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={label} data-lenis-prevent
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-bg"
      initial={calm ? shut : { clipPath: small, opacity: .4 }} animate={calm ? { opacity: 1 } : { clipPath: 'inset(0px 0px 0px 0px round 0px)', opacity: 1 }} exit={shut}
      transition={{ duration: calm ? .15 : .6, ease: [.7, 0, .15, 1], opacity: { duration: .25, delay: 0 } }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] bg-[radial-gradient(60%_80%_at_70%_0%,var(--glow),transparent)]" />
      <div className="wrap sticky top-0 z-10 flex justify-end py-4">
        <button ref={close} onClick={onClose} aria-label="Close" className="glass grid size-12 place-items-center rounded-full bg-raise!"><X size={22} /></button>
      </div>
      {children}
    </motion.div>
  );
}
