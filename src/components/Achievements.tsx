import { AnimatePresence } from 'motion/react';
import { BadgeCheck, Maximize2, Medal } from 'lucide-react';
import { useState } from 'react';
import { awards, isTodo, visible } from '../content';
import { Expand, originOf, type Origin } from './Expand';
import { Gap, Reveal, Section, Tilt } from './ui';

type Picture = { src: string; alt: string; width: number; height: number };

export function Achievements({ onOverlay }: { onOverlay: (open: boolean) => void }) {
  const [open, setOpen] = useState<{ image: Picture; title: string; origin: Origin } | null>(null);
  const show = (v: typeof open) => { setOpen(v); onOverlay(!!v); };
  return (
    <Section id="achievements" title="Achievements & certifications" intro="Select a certificate to see it in full.">
      <ul className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        {visible(awards).map((a, i) => (
          <li key={i}><Reveal delay={(i % 2) * .08} className="h-full">
            {isTodo(a) ? <div className="todo flex h-full flex-col justify-center gap-3 rounded-[26px] p-6"><p className="text-[15px]">{a.kind}</p><Gap className="self-start border-0! bg-transparent! p-0! text-text">{a.todo}</Gap></div> : (
              <Tilt className="lit glass flex h-full flex-col overflow-hidden rounded-[26px]">
                {a.image
                  ? <button aria-label={`See the ${a.title} certificate`} onClick={e => a.image && show({ image: a.image, title: a.title, origin: originOf(e.currentTarget) })} className="group relative block aspect-[4/3] overflow-hidden border-b border-line bg-white p-3">
                      <img {...a.image} loading="lazy" className="size-full object-contain transition-transform duration-500 group-hover:scale-[1.03]" />
                      <span aria-hidden className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-[#0b0d14] text-white"><Maximize2 size={18} /></span>
                    </button>
                  : <Medal size={44} strokeWidth={1.4} className="relative mt-6 ml-6 text-violet" aria-hidden />}
                <div className="relative p-6">
                  <p className="text-[15px] text-cyan">{a.kind}</p>
                  <h3 className="mt-1 text-xl font-semibold sm:text-2xl">{a.title}</h3>
                  <p className="mt-1.5 text-muted">{a.from}</p>
                  {a.check && <a href={a.check} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-11 items-center gap-2 font-medium text-blue underline-offset-4 hover:underline"><BadgeCheck size={19} aria-hidden />Check the official record</a>}
                </div>
              </Tilt>
            )}
          </Reveal></li>
        ))}
      </ul>
      <AnimatePresence>
        {open && <Expand key="certificate" label={open.title} origin={open.origin} onClose={() => show(null)}><div className="wrap relative pb-14"><img {...open.image} className="mx-auto h-auto max-h-[80vh] w-auto max-w-full rounded-xl bg-white" /></div></Expand>}
      </AnimatePresence>
    </Section>
  );
}
