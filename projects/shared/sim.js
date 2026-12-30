import './page.js';
import { Board } from './board.js';

export const $ = id => document.getElementById(id);

export async function load(url, parts = {}, monitor) {
  const wasm = await (await fetch(url)).arrayBuffer();
  return Board.load(wasm, { ...parts, onSerial: monitor && (s => {
    if (s === '\r') return;
    const atEnd = monitor.scrollHeight - monitor.scrollTop - monitor.clientHeight < 30;
    monitor.textContent = (monitor.textContent + s).slice(-6000);
    if (atEnd) monitor.scrollTop = monitor.scrollHeight;
  }) });
}

/** Runs the boards at the speed of real time and calls draw() for every frame. */
export function start(boards, draw) {
  let last = performance.now(), owed = 0;
  requestAnimationFrame(function frame(now) {
    owed = Math.min(owed + now - last, 100); // a hidden tab does not catch up
    last = now;
    for (; owed >= 1; owed--) for (const board of boards) board.step();
    draw();
    requestAnimationFrame(frame);
  });
}
