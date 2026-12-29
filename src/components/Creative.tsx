import { motion, useReducedMotion } from 'motion/react';
import { Lightbulb, Send } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { creative } from '../content';
import { buttonClass, Reveal, Section, Tilt } from './ui';

const bitsOf = (ch: string) => ch.charCodeAt(0).toString(2).padStart(8, '0');

/** Sends a word across the gap one letter at a time, as eight moving lights. */
function LightToy() {
  const calm = useReducedMotion();
  const [text, setText] = useState('HELLO');
  const [run, setRun] = useState({ word: '', at: 0, id: 0 });
  const busy = run.at < run.word.length;
  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => setRun(r => ({ ...r, at: r.at + 1 })), calm ? 350 : 1250);
    return () => clearTimeout(t);
  }, [run, busy, calm]);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const word = text.replace(/[^\x20-\x7e]/g, '').trim();
    if (word && !busy) setRun(r => ({ word, at: 0, id: r.id + 1 }));
  };
  const letter = busy ? run.word[run.at] : null;
  return (
    <div className="glass rounded-[28px] p-5 sm:p-8">
      <h3 className="text-2xl font-semibold sm:text-3xl">{creative.toy.title}</h3>
      <p className="mt-2 max-w-[34em] text-muted">{creative.toy.text}</p>
      <div className="mt-7 flex items-center gap-2.5 rounded-3xl border border-[#ffffff1f] bg-[#0a0d17] p-3 text-[#eef1f8] sm:gap-5 sm:p-6">
        <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#5a8bff88] bg-[#121726] font-display text-2xl font-semibold sm:size-18">{letter ?? <Lightbulb size={26} aria-hidden />}</div>
        <div className="relative h-14 min-w-0 grow" style={{ containerType: 'inline-size' }}>
          <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-[#ffffff26]" />
          {letter && [...bitsOf(letter)].map((b, i) => (
            <motion.span key={`${run.id}-${run.at}-${i}`} aria-hidden className={`absolute top-1/2 left-0 -mt-2 size-4 rounded-full border-2 border-[#67e4f2] ${b === '1' ? 'bg-[#67e4f2]' : ''}`}
              initial={calm ? { x: `${(7 - i) * 11.5}cqw`, opacity: 1 } : { x: '0cqw', opacity: 0 }} animate={calm ? {} : { x: '94cqw', opacity: [0, 1, 1, 0] }} transition={{ duration: .72, delay: i * .065, ease: 'linear' }} />
          ))}
        </div>
        <div className="grid h-14 w-24 shrink-0 place-items-center rounded-2xl border border-[#9a75ff88] bg-[#121726] font-display text-[15px] font-semibold sm:tracking-wider sm:h-18 sm:w-48 sm:text-2xl"><span>{run.word.slice(0, run.at)}<span className="caret text-[#9a75ff]" aria-hidden>_</span></span></div>
      </div>
      <p className="mt-3 min-h-7 font-mono text-[15px] text-muted">{letter ? `${letter} = ${bitsOf(letter)}` : ''}</p>
      <p role="status" className="sr-only">{!busy && run.word ? `Received: ${run.word}` : ''}</p>
      <form onSubmit={send} className="mt-2 flex flex-wrap gap-3">
        <label className="min-w-0 grow basis-44"><span className="sr-only">Word to send, up to 8 letters</span><input value={text} onChange={e => setText(e.target.value)} maxLength={8} autoComplete="off" className="h-12 w-full rounded-full border border-line bg-raise px-5 font-medium" /></label>
        <button disabled={busy} className={`${buttonClass('primary')} disabled:opacity-60`}><Send size={17} aria-hidden />{busy ? 'Sending' : 'Send'}</button>
      </form>
    </div>
  );
}

export function Creative() {
  const [one, two] = creative.notes;
  return (
    <Section id="creative" title="My creative side">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-20">
        <Reveal className="lg:col-span-7"><p className="font-display text-[clamp(26px,3.6vw,46px)] leading-[1.16] font-medium tracking-tight">{creative.title}</p><p className="mt-6 max-w-[34em] text-lg text-muted">{creative.text}</p></Reveal>
        <Reveal delay={.1} className="flex items-end gap-5 lg:col-span-5 lg:justify-end">
          <Tilt className="w-[46%] max-w-[230px]"><img src="./img/kal-phone.webp" alt="Two large picture buttons on the first screen of Kal Se Aa Jao" width={520} height={1067} loading="lazy" className="h-auto rounded-3xl border border-line" /></Tilt>
          <div className="max-w-[220px] pb-4"><h3 className="text-xl font-semibold">{one.title}</h3><p className="mt-2 text-muted">{one.text}</p></div>
        </Reveal>
        <Reveal className="lg:col-span-4 lg:self-center"><Tilt className="overflow-hidden rounded-3xl border border-line"><img src="./img/postvoice.webp" alt="PostVoice home page" width={1280} height={800} loading="lazy" className="h-auto w-full" /></Tilt><h3 className="mt-6 text-xl font-semibold">{two.title}</h3><p className="mt-2 text-muted">{two.text}</p></Reveal>
        <Reveal delay={.1} className="lg:col-span-8"><LightToy /></Reveal>
      </div>
    </Section>
  );
}
