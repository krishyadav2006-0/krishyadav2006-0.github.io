// Makes public/Krish-Resume.pdf from src/content.ts. Run: npm run resume
// Needs Playwright with Chromium: npm i -g playwright && npx playwright install chromium
import { createRequire } from 'node:module';
import { awards, isTodo, person, projects, skills, timeline } from '../src/content.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const short = url => url.replace(/^https?:\/\//, '');
const entry = (title, right, text) => `<div class="e"><div class="r"><b>${esc(title)}</b><span>${esc(right)}</span></div>${text ? `<p>${esc(text)}</p>` : ''}</div>`;
const part = name => timeline.find(t => t.name === name).entries.filter(e => !isTodo(e));
const picked = ['kal-se-aa-jao', 'postvoice', 'smart-dustbin', 'lifi', 'rain-detection', 'attendance', 'fir-windows', 'defect-tracker'].map(id => projects.find(p => p.id === id));

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${person.name}, resume</title><style>
@page{size:A4;margin:10mm 14mm}*{margin:0;box-sizing:border-box}body{font:9.1pt/1.34 "Liberation Sans",Arial,sans-serif;color:#141824}
h1{font-size:22pt;letter-spacing:-.02em;line-height:1.1}h2{font-size:10.8pt;color:#1f5be8;border-bottom:1px solid #c9d3ea;padding-bottom:2px;margin:8px 0 4px}
.sub{color:#444f66;margin-top:3px}p b{font-weight:700}.e{margin-bottom:4px;break-inside:avoid}.r{display:flex;justify-content:space-between;gap:14px}.r span{color:#444f66;white-space:nowrap}a{color:#1f5be8;text-decoration:none}</style>
<h1>${person.name}</h1><p class="sub">${esc(person.roles.slice(0, 2).join(' | '))}</p>
<p class="sub"><a href="mailto:${person.email}">${person.email}</a> &nbsp;|&nbsp; <a href="${person.linkedin}">${short(person.linkedin)}</a> &nbsp;|&nbsp; <a href="${person.github}">${short(person.github)}</a></p>
<p class="sub"><b>Portfolio:</b> <a href="${person.site}">${short(person.site).replace(/\/$/, '')}</a> &nbsp;|&nbsp; ${person.location}</p>
<h2>Education</h2>${part('Education').map(e => entry(e.title, e.when, e.place)).join('')}
<h2>Experience</h2>${part('Experience').map(e => entry(`${e.title}, ${e.place}`, e.when, e.text)).join('')}
<h2>Projects</h2>${picked.map(p => p.image ? entry(p.name, p.tech.join(', '), `${p.line} ${p.features.filter(f => !isTodo(f)).join('. ')}.`) : `<div class="e r"><p><b>${esc(p.name)}:</b> ${esc(p.line)}</p><span>${esc(p.tech.join(', '))}</span></div>`).join('')}
<h2>Training and certificates</h2>${part('Training').map(e => entry(`${e.title}, ${e.place}`, e.when, e.text)).join('')}${awards.filter(a => !isTodo(a) && a.kind === 'Programme certificate').map(a => entry(`${a.title}, ${a.from}`, 'Completed', '')).join('')}
<h2>Skills</h2>${skills.map(s => `<p><b>${s.group}:</b> ${esc(s.items.map(i => (s.group === 'Languages' ? `${i.name} (${i.use.toLowerCase()})` : i.name)).join(', '))}</p>`).join('')}</html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
await page.pdf({ path: 'public/Krish-Resume.pdf', preferCSSPageSize: true, printBackground: true });
await browser.close();
