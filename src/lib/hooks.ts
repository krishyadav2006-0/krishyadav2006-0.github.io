import { useEffect, useState, type PointerEvent } from 'react';

/** Follows a media query such as "(pointer: fine)". */
export function useMedia(query: string) {
  const [matches, setMatches] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const list = matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export type Mode = 'dark' | 'light';
const KEY = 'krish-mode';
/** Dark or light. The choice is remembered on this device. */
export function useMode() {
  const [mode, setMode] = useState<Mode>(() => {
    try { return localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'; } catch { return 'dark'; }
  });
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'dark' ? '#07080c' : '#f4f6fb');
    try { localStorage.setItem(KEY, mode); } catch { /* private browsing */ }
  }, [mode]);
  return [mode, () => setMode(m => (m === 'dark' ? 'light' : 'dark'))] as const;
}

/** The id of the section in the middle of the screen. */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const watcher = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) setActive(e.target.id);
        else setActive(a => (a === e.target.id ? '' : a));
      }),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    ids.forEach(id => { const el = document.getElementById(id); if (el) watcher.observe(el); });
    return () => watcher.disconnect();
  }, [ids]);
  return active;
}

/** Moves the light on a `.lit` card to the pointer. */
export function moveLight(event: PointerEvent<HTMLElement>) {
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty('--x', `${event.clientX - box.left}px`);
  event.currentTarget.style.setProperty('--y', `${event.clientY - box.top}px`);
}
