import { CircleAlert, CircleCheck, Mail, MapPin, Send } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { isTodo, person } from '../content';
import { buttonClass, Gap, GitHubIcon, InstagramIcon, LinkedInIcon, Reveal, Section } from './ui';

const endpoint: string = import.meta.env.VITE_FORM_ENDPOINT ?? '';
type Field = 'name' | 'email' | 'message';
const fields: Field[] = ['name', 'email', 'message'];
const checks: Record<Field, (v: string) => string> = {
  name: v => (v.length < 2 ? 'Please enter your name.' : ''),
  email: v => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter an email address like name@example.com.'),
  message: v => (v.length < 10 ? 'Please write at least 10 characters.' : ''),
};

function Form() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'mail' | 'failed'>('idle');
  const form = useRef<HTMLFormElement>(null);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const data = new FormData(form.current!);
    const value = (f: string) => String(data.get(f) ?? '').trim();
    const found = Object.fromEntries(fields.map(f => [f, checks[f](value(f))]).filter(([, m]) => m)) as typeof errors;
    setErrors(found);
    const first = fields.find(f => found[f]);
    if (first) { setState('idle'); (form.current!.elements.namedItem(first) as HTMLElement).focus(); return; }
    if (value('website')) { setState('sent'); return; } // only bots fill this in
    if (!endpoint) {
      location.href = `mailto:${person.email}?subject=${encodeURIComponent(`Message from ${value('name')}`)}&body=${encodeURIComponent(`${value('message')}\n\n${value('name')}\n${value('email')}`)}`;
      setState('mail');
      return;
    }
    setState('sending');
    try {
      const reply = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: value('name'), email: value('email'), message: value('message') }) });
      if (!reply.ok) throw new Error(String(reply.status));
      form.current!.reset();
      setState('sent');
    } catch { setState('failed'); }
  };
  const field = (f: Field, label: string, rest: { type?: string; autoComplete?: string }) => {
    const props = { id: f, name: f, maxLength: f === 'message' ? 3000 : 120, 'aria-invalid': !!errors[f], 'aria-describedby': errors[f] ? `${f}-error` : undefined, onChange: () => errors[f] && setErrors(x => ({ ...x, [f]: undefined })), className: `w-full rounded-2xl border bg-raise px-4 py-3 transition-colors focus:border-blue ${errors[f] ? 'border-[#ff6b7d]' : 'border-line'}` };
    return (
      <div>
        <label htmlFor={f} className="mb-1.5 block font-medium">{label}</label>
        {f === 'message' ? <textarea rows={5} {...props} /> : <input {...rest} {...props} />}
        {errors[f] && <p id={`${f}-error`} className="mt-1.5 flex items-center gap-2 text-[15px] text-[#e2405a] in-data-[mode=dark]:text-[#ff8b99]"><CircleAlert size={16} className="shrink-0" aria-hidden />{errors[f]}</p>}
      </div>
    );
  };
  return (
    <form ref={form} noValidate onSubmit={submit} className="glass grid gap-5 rounded-[28px] p-5 sm:p-8">
      {field('name', 'Your name', { autoComplete: 'name' })}
      {field('email', 'Your email', { type: 'email', autoComplete: 'email' })}
      {field('message', 'Message', {})}
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <button disabled={state === 'sending'} className={`${buttonClass('primary')} disabled:opacity-60`}><Send size={18} aria-hidden />{state === 'sending' ? 'Sending' : endpoint ? 'Send message' : 'Write in my email app'}</button>
      <p role="status" className="min-h-7 text-[16px]">
        {state === 'sent' && <span className="flex gap-2"><CircleCheck size={20} className="mt-0.5 shrink-0 text-cyan" aria-hidden />Message sent. Thank you for writing.</span>}
        {state === 'mail' && <span className="flex gap-2"><Mail size={20} className="mt-0.5 shrink-0 text-cyan" aria-hidden /><span>Your email app should open with the message filled in. Press send there. If nothing opened, write to {person.email}.</span></span>}
        {state === 'failed' && <span className="flex gap-2"><CircleAlert size={20} className="mt-0.5 shrink-0 text-[#ff6b7d]" aria-hidden /><span>The message was not sent. Please try again, or write to {person.email}.</span></span>}
      </p>
    </form>
  );
}

export function Contact() {
  const row = 'flex min-h-14 items-center gap-4 rounded-2xl px-4 transition-colors hover:bg-glass-2 break-all';
  return (
    <Section id="contact" title="Let's build something." intro="Have a project, a question or an idea? Write to me.">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <Reveal>
          <p className="glass mb-6 inline-flex items-center gap-3 rounded-full px-4 py-2 text-[15px]"><span aria-hidden className="size-2.5 rounded-full bg-[#38d996] shadow-[0_0_12px_#38d996]" />{person.availability}</p>
          <ul className="-ml-4 grid gap-1 text-lg">
            <li><a className={row} href={`mailto:${person.email}`}><Mail className="shrink-0 text-blue" aria-hidden />{person.email}</a></li>
            <li><a className={row} href={person.linkedin} target="_blank" rel="noopener"><LinkedInIcon size={24} className="shrink-0 text-blue" />LinkedIn</a></li>
            <li><a className={row} href={person.github} target="_blank" rel="noopener"><GitHubIcon size={24} className="shrink-0 text-blue" />GitHub</a></li>
            {isTodo(person.instagram) ? <li className="px-4 py-2"><Gap>{person.instagram.todo}</Gap></li> : <li><a className={row} href={person.instagram} target="_blank" rel="noopener"><InstagramIcon size={24} className="shrink-0 text-blue" />Instagram</a></li>}
            <li className="flex min-h-14 items-center gap-4 px-4"><MapPin className="shrink-0 text-blue" aria-hidden />{person.location}</li>
          </ul>
        </Reveal>
        <Reveal delay={.1}><Form /></Reveal>
      </div>
    </Section>
  );
}
