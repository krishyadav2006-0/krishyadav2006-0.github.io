import { AnimatePresence, MotionConfig } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { About } from './components/About';
import { Achievements } from './components/Achievements';
import { Cursor, Footer, Loader, Nav } from './components/Chrome';
import { Contact } from './components/Contact';
import { Creative } from './components/Creative';
import { Expand, type Origin } from './components/Expand';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { ProjectPage, Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { projects } from './content';
import { useMode } from './lib/hooks';
import { startSmoothScroll } from './lib/scroll';

const fromHash = () => projects.find(p => `#${p.id}` === location.hash) ?? null;

export default function App() {
  const [mode, toggleMode] = useMode();
  const [project, setProject] = useState(fromHash);
  const [certificate, setCertificate] = useState(false);
  const origin = useRef<Origin>(null);
  const opened = useRef(false); // whether this page put the project into the history
  useEffect(startSmoothScroll, []);
  // The open project lives in the address, so Back closes it and links to it work.
  useEffect(() => {
    const read = () => { const p = fromHash(); if (!p) opened.current = false; setProject(p); };
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  const open = (id: string, from: Origin) => { origin.current = from; opened.current = true; location.hash = id; };
  const next = (id: string) => { history.replaceState(null, '', `#${id}`); setProject(fromHash()); document.querySelector('[role="dialog"]')?.scrollTo({ top: 0 }); };
  const close = () => {
    if (opened.current) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); setProject(null); }
  };
  return (
    <MotionConfig reducedMotion="user">
      <Loader />
      <div inert={!!project}>
        <div inert={certificate}><Nav mode={mode} onMode={toggleMode} /></div>
        <main>
          <Hero mode={mode} />
          <About />
          <Skills />
          <Projects onOpen={open} />
          <Experience />
          <Achievements onOverlay={setCertificate} />
          <Creative />
          <Contact />
        </main>
        <Footer />
      </div>
      <AnimatePresence>
        {project && <Expand key="project" label={project.name} origin={origin.current} onClose={close}><ProjectPage key={project.id} project={project} onNext={next} /></Expand>}
      </AnimatePresence>
      <Cursor />
    </MotionConfig>
  );
}
