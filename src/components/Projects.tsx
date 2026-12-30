import { ArrowRight, ArrowUpRight, Check, Copy, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { categories, isTodo, projects, visible, type Project } from '../content';
import { sources, wirings } from '../sources';
import { Art } from './Art';
import { originOf, type Origin } from './Expand';
import { buttonClass, Gap, GitHubIcon, Reveal, Section, Tilt } from './ui';

function Picture({ project }: { project: Project }) {
  return project.image
    ? <img src={project.image.src} alt={project.image.alt} width={1280} height={800} loading="lazy" className="size-full object-cover object-top" />
    : <div className="size-full bg-[radial-gradient(70%_90%_at_50%_20%,#1c2747,#0a0d17)] p-3">{project.art && <Art name={project.art} />}</div>;
}

function Links({ project, small }: { project: Project; small?: boolean }) {
  const size = small ? 'min-h-11! px-4! text-[15px]!' : '';
  return (
    <div className="relative z-10 flex flex-wrap items-center gap-2.5">
      {typeof project.demo === 'string' && <a href={project.demo} target="_blank" rel="noopener" className={`${buttonClass(small ? 'glass' : 'primary')} ${size}`}>{project.demoLabel ?? 'Live demo'}<ArrowUpRight size={17} aria-hidden /><span className="sr-only"> of {project.name}</span></a>}
      {typeof project.code === 'string' && <a href={project.code} target="_blank" rel="noopener" className={`${buttonClass()} ${size}`}><GitHubIcon size={17} />GitHub<span className="sr-only"> code of {project.name}</span></a>}
      {isTodo(project.demo) && <Gap>{project.demo.todo}</Gap>}
      {isTodo(project.code) && <Gap>{project.code.todo}</Gap>}
      {!small && project.code === null && <span className="inline-flex items-center gap-2 text-[15px] text-muted"><Lock size={15} aria-hidden />Code is private</span>}
    </div>
  );
}

/** Column widths out of 6 that never leave a hole in the last row. */
function spans(list: Project[]) {
  const wide = list.filter(p => p.image).length, small = list.length - wide, halves = small % 3 === 2 ? 2 : small % 3 === 1 ? Math.min(4, small) : 0;
  let seen = 0;
  return list.map(p => (p.image ? 'lg:col-span-3' : ++seen > small - halves ? 'lg:col-span-3' : 'lg:col-span-2'));
}

export function Projects({ onOpen }: { onOpen: (id: string, origin: Origin) => void }) {
  const [filter, setFilter] = useState<(typeof categories)[number]>('All');
  const list = projects.filter(p => filter === 'All' || p.categories.includes(filter));
  const width = spans(list);
  return (
    <Section id="projects" title="Things I have built" intro="Web apps, circuits, and a few that are both. Open any of them.">
      <div role="group" aria-label="Filter projects" className="mb-8 flex flex-wrap gap-2">
        {categories.map(c => (
          <button key={c} aria-pressed={filter === c} onClick={() => setFilter(c)} className={`relative min-h-11 rounded-full px-5 text-[15px] font-medium transition-colors ${filter === c ? 'text-white' : 'glass text-muted hover:text-text'}`}>
            {filter === c && <motion.span layoutId="filter" className="absolute inset-0 rounded-full bg-[linear-gradient(100deg,#2f6bff,#7a4dff)]" transition={{ type: 'spring', stiffness: 360, damping: 32 }} />}
            <span className="relative">{c}</span>
          </button>
        ))}
      </div>
      <Reveal>
        <motion.ul layout className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, scale: .92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .92 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className={`${width[i]} ${p.image ? 'sm:col-span-2' : ''}`}>
                <Tilt className="h-full">
                  <article className="lit glass flex h-full flex-col overflow-hidden rounded-[26px]">
                    <div className={`overflow-hidden border-b border-line ${p.image ? 'aspect-[16/10]' : 'h-52'}`}><Picture project={p} /></div>
                    <div className="flex grow flex-col p-5 sm:p-6">
                      <h3 className="text-xl font-semibold sm:text-2xl">
                        <button data-open className="text-left after:absolute after:inset-0 after:rounded-[26px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-cyan" onClick={e => onOpen(p.id, originOf(e.currentTarget.closest('article')))}>{p.name}</button>
                      </h3>
                      <p className="mt-2 text-muted">{p.line}</p>
                      <p className="mt-3 mb-5 text-[15px] text-cyan">{p.tech.join(', ')}</p>
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                        <Links project={p} small />
                        <span aria-hidden className="ml-auto inline-flex items-center gap-1.5 text-[15px] font-medium">Details<ArrowRight size={17} /></span>
                      </div>
                    </div>
                  </article>
                </Tilt>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </Reveal>
    </Section>
  );
}

function Source({ file, code }: { file: string; code: string }) {
  const [copied, setCopied] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(code); setCopied('Copied'); } catch { setCopied('Copying is blocked'); }
    setTimeout(() => setCopied(''), 2000);
  };
  return (
    <div className="glass overflow-hidden rounded-[20px]">
      <div className="flex items-center justify-between gap-4 border-b border-line py-2 pr-2 pl-5"><span className="min-w-0 truncate text-[15px] text-muted">{file}</span>
        <button onClick={copy} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium hover:bg-glass-2"><Copy size={16} aria-hidden /><span role="status">{copied || 'Copy'}</span></button></div>
      <pre tabIndex={0} aria-label={`Code of ${file}`} data-lenis-prevent className="max-h-[460px] overflow-auto p-5 font-mono text-[13.5px] leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

export function ProjectPage({ project, onNext }: { project: Project; onNext: (id: string) => void }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  return (
    <motion.article key={project.id} className="wrap relative pb-20" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0, transition: { delay: .28, duration: .5, ease: [.2, .8, .2, 1] } }}>
      <div className="max-w-3xl">
        <p className="text-cyan">{project.categories.join(', ')}</p>
        <h2 className="mt-2 text-[clamp(36px,6vw,72px)] leading-[1.03] font-semibold">{project.name}</h2>
        <p className="mt-4 mb-7 text-xl text-muted">{project.line}</p>
        <Links project={project} />
      </div>
      <div className={`mt-10 overflow-hidden rounded-[28px] border border-line ${project.image ? '' : 'h-[clamp(240px,42vw,460px)]'}`}><Picture project={project} /></div>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
        <div>
          <p className="max-w-[36em] text-lg sm:text-xl sm:leading-relaxed">{project.story}</p>
          <h3 className="mt-10 mb-3 text-xl font-semibold">Built with</h3>
          <ul className="flex flex-wrap gap-2">{project.tech.map(t => <li key={t} className="glass rounded-full px-4 py-1.5 text-[15px]">{t}</li>)}</ul>
        </div>
        <div>
          <h3 className="mb-4 text-xl font-semibold">Key features</h3>
          <ul className="grid gap-3.5">
            {visible(project.features).map((f, i) => <li key={i} className="flex gap-3">{isTodo(f) ? <Gap>{f.todo}</Gap> : <><Check size={20} className="mt-1 shrink-0 text-cyan" aria-hidden />{f}</>}</li>)}
          </ul>
        </div>
      </div>
      {project.wiring && (
        <section className="mt-14">
          <h3 className="mb-4 text-xl font-semibold">Wiring diagram</h3>
          <div className="overflow-x-auto" tabIndex={0} role="group" aria-label="Wiring diagram"><img src={wirings[project.id]} {...project.wiring} className="h-auto w-full max-w-[760px] min-w-[540px] rounded-[20px] border border-line" /></div>
        </section>
      )}
      {sources[project.id] && (
        <section className="mt-14">
          <h3 className="mb-4 text-xl font-semibold">Arduino code</h3>
          <div className="grid gap-4">{sources[project.id].map(s => <Source key={s.file} {...s} />)}</div>
        </section>
      )}
      {project.phones && <div className="mt-14 flex flex-wrap justify-center gap-5 sm:gap-8">{project.phones.map(s => <img key={s.src} {...s} width={520} height={1067} className="h-auto w-[min(260px,42vw)] rounded-[26px] border border-line" />)}</div>}
      <button onClick={() => onNext(next.id)} className="lit glass mt-16 flex w-full items-center justify-between gap-6 rounded-[26px] p-6 text-left sm:p-8">
        <span><span className="block text-[15px] text-muted">Next project</span><span className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{next.name}</span></span><ArrowRight size={28} className="shrink-0 text-blue" aria-hidden />
      </button>
    </motion.article>
  );
}
