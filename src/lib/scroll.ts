import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

let lenis: Lenis | null = null;

/** Smooth scrolling, unless the visitor asked for less motion. */
export function startSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  lenis = new Lenis({ autoRaf: true, lerp: .11 });
  return () => { lenis?.destroy(); lenis = null; };
}
export function scrollToId(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  if (lenis) lenis.scrollTo(target, { offset: id === 'top' ? 0 : -70 });
  else target.scrollIntoView();
  target.focus({ preventScroll: true });
}
export function holdScroll(hold: boolean) {
  if (hold) lenis?.stop(); else lenis?.start();
}
