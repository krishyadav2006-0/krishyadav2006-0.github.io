import { Atom, Binary, Braces, Brain, CircuitBoard, CodeXml, Cpu, GitBranch, MemoryStick, MessagesSquare, Palette, PenTool, Plug, Radar, Route, Server, SquareCode, Table, Terminal, Waves, Wifi, Wind, Worm, type LucideIcon } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { skills, type Icon } from '../content';
import { GitHubIcon, Reveal, Section, Tilt } from './ui';

const icons: Record<Icon, LucideIcon | typeof GitHubIcon> = {
  code: CodeXml, palette: Palette, braces: Braces, atom: Atom, wind: Wind, server: Server, route: Route, plug: Plug, terminal: Terminal, binary: Binary, snake: Worm, chip: Cpu, memory: MemoryStick,
  radar: Radar, circuit: CircuitBoard, wifi: Wifi, branch: GitBranch, github: GitHubIcon, editor: SquareCode, pen: PenTool, wave: Waves, table: Table, brain: Brain, speech: MessagesSquare,
};

export function Skills() {
  const [at, setAt] = useState(0);
  const calm = useReducedMotion();
  const tabs = useRef<HTMLDivElement>(null);
  const group = skills[at];
  const key = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + skills.length) % skills.length;
    setAt(next);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };
  return (
    <Section id="skills" title="Skills & technologies" intro="Pick a layer, from the screen down to the circuit.">
      <Reveal className="grid gap-8 lg:grid-cols-[280px_1fr] lg:gap-14">
        <div ref={tabs} role="tablist" aria-label="Skill groups" onKeyDown={key} className="flex flex-wrap gap-1.5 lg:flex-col">
          {skills.map((s, i) => (
            <button key={s.group} role="tab" id={`tab-${i}`} aria-selected={i === at} aria-controls="skill-panel" tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}
              className={`relative rounded-2xl px-4 py-2.5 text-left font-display font-medium transition-colors lg:py-3 lg:text-xl ${i === at ? 'text-text' : 'text-muted hover:text-text'}`}>
              {i === at && <motion.span layoutId="skill" className="glass absolute inset-0 rounded-2xl" transition={{ type: 'spring', stiffness: 360, damping: 32 }} />}
              <span className="relative">{s.group}</span>
            </button>
          ))}
        </div>
        <div id="skill-panel" role="tabpanel" aria-labelledby={`tab-${at}`} className="lg:min-h-[470px]">
          <p className="mb-5 text-lg text-muted">{group.line}</p>
          <AnimatePresence mode="wait">
            <motion.ul key={group.group} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4" exit={{ opacity: 0, transition: { duration: .14 } }}>
              {group.items.map((s, i) => {
                const Glyph = icons[s.icon];
                return (
                  <motion.li key={s.name} initial={calm ? false : { opacity: 0, y: 24, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: i * .05, type: 'spring', stiffness: 260, damping: 24 }}>
                    <Tilt className="lit glass h-full rounded-3xl p-4 sm:p-5">
                      <Glyph size={28} className="relative mb-7 text-blue" aria-hidden />
                      <p className="relative font-display text-[17px] leading-tight font-medium sm:text-lg">{s.name}</p>
                      <p className="relative mt-1.5 text-[15px] leading-snug text-muted">{s.use}</p>
                    </Tilt>
                  </motion.li>
                );
              })}
            </motion.ul>
          </AnimatePresence>
        </div>
      </Reveal>
    </Section>
  );
}
