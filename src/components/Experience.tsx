import { Factory, GraduationCap, Sparkles, Wrench } from 'lucide-react';
import { isTodo, timeline, visible } from '../content';
import { moveLight } from '../lib/hooks';
import { Gap, Reveal, Section } from './ui';

const icons = { school: GraduationCap, factory: Factory, spark: Sparkles, tool: Wrench };

export function Experience() {
  return (
    <Section id="experience" title="Experience & education" intro="Classrooms, factory floors and training rooms.">
      <div className="grid gap-14 lg:gap-20">
        {timeline.map(part => {
          const entries = visible(part.entries), Glyph = icons[part.icon];
          if (!entries.length) return null;
          return (
            <div key={part.name} className="grid gap-6 lg:grid-cols-[280px_1fr] lg:gap-14">
              <Reveal><h3 className="flex items-center gap-3 text-2xl font-semibold lg:sticky lg:top-28"><Glyph size={26} className="text-violet" aria-hidden />{part.name}</h3></Reveal>
              <ol className="relative grid gap-4 border-l border-line pl-6 sm:pl-9">
                {entries.map((e, i) => (
                  <li key={i} className="relative">
                    <span aria-hidden className="absolute top-7 -left-6 size-3 -translate-x-1/2 rounded-full bg-blue shadow-[0_0_16px_2px_var(--glow)] sm:-left-9" />
                    <Reveal delay={i * .05}>
                      {isTodo(e) ? <Gap className="mt-3">{e.todo}</Gap> : (
                        <div onPointerMove={moveLight} className="lit glass rounded-3xl p-5 sm:p-6">
                          <div className="relative flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h4 className="font-display text-lg leading-snug font-medium tracking-tight sm:text-xl">{e.title}</h4><p className="text-[15px] text-cyan">{e.when}</p></div>
                          <p className="relative mt-1 text-muted">{e.place}</p>
                          {e.text && <p className="relative mt-3 max-w-[40em]">{e.text}</p>}
                        </div>
                      )}
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
