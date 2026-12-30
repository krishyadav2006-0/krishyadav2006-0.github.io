import '../shared/page.js';
import { pretendServer } from './pretend.js';

const $ = id => document.getElementById(id);
const el = (tag, text, className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
const CHOICES = {
  linkedin: [['PUBLIC', 'Everyone'], ['CONNECTIONS', 'My connections']],
  youtube: [['private', 'Only me'], ['unlisted', 'Anyone with the link'], ['public', 'Everyone']],
};
const MEANING = {
  'POST api.linkedin.com/rest/posts': 'Publishes the text on LinkedIn',
  'POST oauth2.googleapis.com/token': 'Swaps the saved login for a short-lived one',
  'GET video.example/demo.mp4': 'Opens the video file',
  'POST www.googleapis.com/upload/youtube/v3/videos': 'Tells YouTube the title and who can see it',
  'PUT www.googleapis.com/upload/demo': 'Passes the video on to YouTube',
};
let to = 'linkedin', posted = false;

function step(title, detail) {
  const item = el('li', title);
  item.append(el('div', detail, 'muted'));
  $('steps').append(item);
}
const server = pretendServer({
  onStep: address => step(MEANING[address], address),
  onPost({ to, title, text, who }) {
    const post = document.createElement('article');
    post.append(el('h3', title ?? 'Krish'), el('p', text), el('div', `${to}, ${Object.values(CHOICES).flat().find(c => c[0] === who)[1].toLowerCase()}`, 'muted'));
    if (!posted) $('feed').replaceChildren();
    posted = true;
    $('feed').prepend(post);
  },
});

function choose(place) {
  to = place;
  document.querySelectorAll('[data-to]').forEach(b => b.setAttribute('aria-pressed', b.dataset.to === to));
  document.querySelectorAll('[data-for]').forEach(f => { f.hidden = f.dataset.for !== to; });
  $('text-label').textContent = to === 'youtube' ? 'Description' : 'Post';
  $('who').replaceChildren(...CHOICES[to].map(([value, text]) => Object.assign(el('option', text), { value })));
}
document.querySelectorAll('[data-to]').forEach(b => b.addEventListener('click', () => choose(b.dataset.to)));
choose(to);

$('form').addEventListener('submit', async e => {
  e.preventDefault();
  const text = $('text').value.trim(), title = $('title').value.trim(), who = $('who').value;
  const missing = to === 'youtube' ? !title && 'Give the video a title.' : !text && 'Write something to post.';
  $('answer').className = missing ? 'error' : '';
  $('answer').textContent = missing || '';
  if (missing) return;
  $('send').disabled = true;
  $('steps').replaceChildren();
  const [tool, input] = to === 'youtube'
    ? ['youtube_upload', { video_url: 'https://video.example/demo.mp4', title, description: text, privacy: who }]
    : ['linkedin_post', { text, visibility: who }];
  step('The assistant calls the tool', tool);
  try {
    const { text: answer, failed } = await server.call(tool, input, { expired: $('expired').checked });
    step(failed ? 'The server stops and says why' : 'The server hands back the link', answer);
    $('answer').className = failed ? 'error' : '';
    $('answer').textContent = failed ? answer : 'Done. It is in the pretend feed below.';
  } catch (problem) { $('answer').className = 'error'; $('answer').textContent = problem.message; }
  $('send').disabled = false;
});
