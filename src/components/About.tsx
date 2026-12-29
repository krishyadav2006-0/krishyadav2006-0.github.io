import { UserRound } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useRef } from 'react';
import { about, isTodo, person, SHOW_TODOS } from '../content';
import { Reveal, Section, Tilt } from './ui';

export function About() {
  const calm = useReducedMotion();
  const line = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: line, offset: ['start 80%', 'end 60%'] });
  const drawn = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const portrait = person.portrait;
  const showPortrait = !isTodo(portrait) || SHOW_TODOS;
  return (
    <Section id="about" title={about.title}>
      <div className={`grid gap-10 ${showPortrait ? 'lg:grid-cols-[340px_1fr] lg:gap-16' : ''}`}>
        {showPortrait && <Reveal>
          <Tilt className="lit mx-auto max-w-[240px] lg:max-w-[340px] rounded-[28px]">
            {isTodo(portrait)
              ? <div className="todo grid aspect-[4/5] place-items-center rounded-[28px] text-center"><span><UserRound size={72} strokeWidth={1} className="mx-auto mb-4 text-violet" aria-hidden />{portrait.todo}</span></div>
              : <img src={portrait} alt={person.name} className="aspect-[4/5] w-full rounded-[28px] border border-line object-cover" />}
          </Tilt>
        </Reveal>}
        <div>
          {about.paragraphs.map((p, i) => <Reveal key={p} delay={i * .08}><p className={`mb-5 max-w-[38em] ${i ? 'text-lg text-muted' : 'text-xl sm:text-2xl sm:leading-snug'}`}>{p}</p></Reveal>)}
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {about.highlights.map((h, i) => <motion.li key={h} initial={calm ? false : { opacity: 0, scale: .8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 260, damping: 18, delay: .1 + i * .07 }} className="glass rounded-full px-4 py-2 text-[15px]">{h}</motion.li>)}
          </ul>
        </div>
      </div>
      <Reveal className="mt-20"><h3 className="text-2xl font-semibold sm:text-3xl">The journey so far</h3></Reveal>
      <ol ref={line} className="relative mt-8 grid gap-7 pl-8 lg:grid-cols-6 lg:gap-5 lg:pt-9 lg:pl-0">
        <span aria-hidden className="absolute top-2 bottom-2 left-[7px] w-0.5 bg-line lg:hidden"><motion.span className="block size-full origin-top bg-[linear-gradient(var(--cyan),var(--violet))]" style={{ scaleY: drawn }} /></span>
        <span aria-hidden className="absolute inset-x-0 top-[7px] hidden h-0.5 bg-line lg:block"><motion.span className="block size-full origin-left bg-[linear-gradient(90deg,var(--cyan),var(--violet))]" style={{ scaleX: drawn }} /></span>
        {about.journey.map((j, i) => (
          <li key={j.what} className="relative">
            <span aria-hidden className="absolute top-1.5 -left-8 size-4 rounded-full border-[3px] border-blue bg-bg lg:-top-9 lg:left-0" />
            <Reveal delay={i * .06}><p className="text-[15px] text-cyan">{j.when}</p><p className="mt-1 leading-snug font-medium">{j.what}</p><p className="mt-1 text-[15px] leading-snug text-muted">{j.detail}</p></Reveal>
          </li>
        ))}
      </ol>
    </Section>
  );
}
