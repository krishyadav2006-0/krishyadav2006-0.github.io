import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import type { ComponentProps, PointerEvent, ReactNode } from 'react';
import { PencilLine } from 'lucide-react';
import { SHOW_TODOS } from '../content';
import { moveLight } from '../lib/hooks';

const ease = [.2, .8, .2, 1] as const;

/** Fades content up the first time it is seen. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const calm = useReducedMotion();
  return (
    <motion.div className={className} initial={calm ? false : { opacity: 0, y: 34 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px' }} transition={{ duration: .8, delay, ease }}>
      {children}
    </motion.div>
  );
}

export function Section({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="relative py-20 outline-none sm:py-28 lg:py-36">
      <div className="wrap">
        <Reveal className="mb-10 max-w-3xl sm:mb-14">
          <h2 id={`${id}-title`} className="text-[clamp(32px,5vw,60px)] leading-[1.06] font-semibold">{title}</h2>
          {intro && <p className="mt-4 max-w-xl text-lg text-muted">{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}

type Look = 'primary' | 'glass';
const base = 'group relative inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[16px] font-medium whitespace-nowrap transition-[box-shadow,background-color] duration-300';
const looks: Record<Look, string> = {
  primary: 'bg-[linear-gradient(100deg,#2f6bff,#7a4dff)] text-white shadow-[0_0_34px_-6px_var(--glow),inset_0_1px_0_rgb(255_255_255/.35)] hover:shadow-[0_0_60px_0_var(--glow),inset_0_1px_0_rgb(255_255_255/.35)]',
  glass: 'glass hover:bg-glass-2 hover:shadow-[0_0_40px_-8px_var(--glow)]',
};

/** A link that leans towards the pointer. */
export function Magnetic({ look = 'glass', className = '', ...props }: { look?: Look } & ComponentProps<typeof motion.a>) {
  const calm = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 16 }), y = useSpring(0, { stiffness: 220, damping: 16 });
  const lean = (e: PointerEvent<HTMLAnchorElement>) => {
    if (calm || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left - box.width / 2) * .28);
    y.set((e.clientY - box.top - box.height / 2) * .4);
  };
  return <motion.a {...props} className={`${base} ${looks[look]} ${className}`} style={{ x, y }} whileTap={{ scale: .96 }} onPointerMove={lean} onPointerLeave={() => { x.set(0); y.set(0); }} />;
}
export const buttonClass = (look: Look = 'glass') => `${base} ${looks[look]}`;

/** Tilts its content in 3D under a mouse. */
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  const calm = useReducedMotion();
  const px = useMotionValue(0), py = useMotionValue(0);
  const spring = { stiffness: 180, damping: 20 };
  const rotateY = useSpring(useTransform(px, [-.5, .5], [-8, 8]), spring), rotateX = useSpring(useTransform(py, [-.5, .5], [7, -7]), spring);
  return (
    <motion.div className={className} style={{ rotateX, rotateY, transformPerspective: 1100 }}
      onPointerMove={e => {
        moveLight(e);
        if (calm || e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - box.left) / box.width - .5);
        py.set((e.clientY - box.top) / box.height - .5);
      }}
      onPointerLeave={() => { px.set(0); py.set(0); }}>
      {children}
    </motion.div>
  );
}

/** A gap that only Krish can fill. Hidden when SHOW_TODOS is false. */
export function Gap({ children, className = '' }: { children: string; className?: string }) {
  if (!SHOW_TODOS) return null;
  return <span className={`todo inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[15px] ${className}`}><PencilLine size={16} className="shrink-0 text-violet" aria-hidden />{children}</span>;
}

type Brand = { size?: number; className?: string };
export const GitHubIcon = ({ size = 20, className }: Brand) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}><path d="M12 .7a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.2.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.2-1.3-5.2-5.7 0-1.300.5-2.300 1.200-3.100-.1-.3-.5-1.500.1-3.100 0 0 1-.3 3.200 1.200a11 11 0 0 1 5.800 0c2.200-1.500 3.200-1.200 3.200-1.200.6 1.600.2 2.800.1 3.100.8.8 1.200 1.900 1.200 3.100 0 4.400-2.700 5.400-5.200 5.700.4.400.8 1.100.8 2.200v3.200c0 .4.2.7.8.6A11.500 11.500 0 0 0 12 .7z" /></svg>;
export const LinkedInIcon = ({ size = 20, className }: Brand) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}><path d="M4.980 3.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM3 9.750h4V21H3zM9.500 9.750h3.800v1.540h.06c.53-1 1.820-2.050 3.750-2.050 4 0 4.750 2.640 4.750 6.070V21h-4v-5.040c0-1.200-.02-2.750-1.670-2.750-1.680 0-1.940 1.310-1.940 2.660V21h-4z" /></svg>;
export const InstagramIcon = ({ size = 20, className }: Brand) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className={className}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.300" cy="6.700" r=".6" fill="currentColor" /></svg>;
