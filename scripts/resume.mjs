// Makes public/Krish-Resume.pdf from src/content.ts. Run: npm run resume
// Needs Playwright with Chromium: npm i -g playwright && npx playwright install chromium
import { createRequire } from 'node:module';
import { awards, isTodo, person, projects, skills, timeline } from '../src/content.ts';

const { chromium } = createRequire(import.meta.url)('playwright');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const short = url => url.replace(/^https?:\/\//, '');
const link = (url, text) => `<a href="${url}">${text}</a>`;
const entry = (title, right, text = '') => `<div class="e"><div class="r"><span><b>${title}</b></span><i>${right}</i></div>${text ? `<p>${text}</p>` : ''}</div>`;
const part = name => timeline.find(t => t.name === name).entries.filter(e => !isTodo(e));
const site = url => short(url).replace(/\/$/, '');
const list = web => projects.filter(p => p.categories.includes('Web Development') === web);
const project = p => {
  if (!p.image) return `<div class="e r"><p><b>${esc(p.name)}:</b> ${esc(p.resume)}</p><i>${esc(p.tech.join(', '))}</i></div>`;
  const links = [typeof p.demo === 'string' && link(p.demo, 'Live app'), typeof p.code === 'string' && link(p.code, 'Code')].filter(Boolean).join(', ');
  return entry(esc(p.name) + (links ? `</b> &nbsp;${links}<b>` : ''), esc(p.tech.join(', ')), esc(p.resume));
};
const record = name => awards.find(a => !isTodo(a) && a.check && a.from.startsWith(name))?.check;
const training = e => entry(esc(`${e.title}, ${e.place}`) + (record(e.place) ? `</b> &nbsp;${link(record(e.place), 'Verify certificate')}<b>` : ''), esc(e.when), esc(e.text));
// A skill that is in two groups on the site is printed once.
const seen = new Set();
const skillLines = skills.map(s => {
  const items = s.items.filter(i => !seen.has(i.name) && seen.add(i.name)).map(i => (s.group === 'Languages' ? `${i.name} (${i.use.toLowerCase()})` : i.name));
  return `<p class="s"><b>${s.group}</b><span>${esc(items.join(', '))}</span></p>`;
}).join('');

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${person.name}, resume</title><style>
@page{size:A4;margin:9mm 13mm}*{margin:0;box-sizing:border-box}body{font:9pt/1.31 "Liberation Sans",Arial,sans-serif;color:#141824}
h1{font-size:21pt;letter-spacing:-.02em;line-height:1.05}h2{font-size:10.4pt;color:#1f5be8;border-bottom:1px solid #c9d3ea;padding-bottom:1px;margin:7px 0 3.5px}
.sub{color:#444f66;margin-top:2px}.e{margin-bottom:3px;break-inside:avoid}.r{display:flex;justify-content:space-between;gap:14px}i{font-style:normal;color:#444f66;white-space:nowrap}
.s{display:flex}.s b{flex:0 0 25mm}a{color:#1f5be8;text-decoration:none}</style>
<h1>${person.name}</h1><p class="sub">${esc(person.roles.slice(0, 2).join(' | '))} | ${person.location}</p>
<p class="sub">${link(`mailto:${person.email}`, person.email)} &nbsp;|&nbsp; ${link(person.linkedin, site(person.linkedin))} &nbsp;|&nbsp; ${link(person.github, site(person.github))}</p>
<p class="sub"><b>Portfolio:</b> ${link(person.site, site(person.site))}</p>
<h2>Summary</h2><p>${esc(person.summary)}</p>
<h2>Web projects</h2>${list(true).map(project).join('')}
<h2>Electronics projects</h2>${list(false).map(project).join('')}
<h2>Experience</h2>${part('Experience').map(e => entry(esc(`${e.title}, ${e.place}`), esc(e.when), esc(e.text))).join('')}
<h2>Training and certificates</h2>${part('Training').map(training).join('')}${awards.filter(a => !isTodo(a) && a.kind === 'Programme certificate').map(a => entry(esc(`${a.title}, ${a.from}`), 'Certificate')).join('')}
<h2>Education</h2>${part('Education').map(e => entry(esc(e.title), esc(e.when), esc(e.place))).join('')}
<h2>Skills</h2>${skillLines}</html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
await page.pdf({ path: 'public/Krish-Resume.pdf', preferCSSPageSize: true, printBackground: true });
await browser.close();
