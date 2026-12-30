// Runs the real sketches on a pretend board. Run: npm test
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { Board, FingerSensor } from './board.js';

const load = async (path, parts) => Board.load(await readFile(new URL(`../${path}`, import.meta.url)), parts);

test('dustbin: opens for someone close, stays open while they are there, then closes', async () => {
  let cm = 150;
  const bin = await load('smart-dustbin/smart_dustbin.wasm', { echo: () => cm * 58 });
  bin.run(1000);
  assert.equal(bin.servo[6], 10);
  cm = 20; bin.run(200);
  assert.equal(bin.servo[6], 100);
  cm = 35; bin.run(10000); // stepped back a little, still there
  assert.equal(bin.servo[6], 100);
  cm = 150; bin.run(2800);
  assert.equal(bin.servo[6], 100);
  bin.run(500);
  assert.equal(bin.servo[6], 10);
});

test('dustbin: ignores one false echo, and no echo at all', async () => {
  let cm = 150;
  const bin = await load('smart-dustbin/smart_dustbin.wasm', { echo: () => cm * 58 });
  bin.run(500);
  const before = bin.us;
  cm = 10; while (bin.us < before + 60000) bin.step(); // one measurement
  cm = 150; bin.run(500);
  assert.equal(bin.servo[6], 10);
  cm = 1000; bin.run(1000);
  assert.equal(bin.servo[6], 10);
});

async function lifi(room, beam = 400) {
  const link = { room, beam };
  const sender = await load('lifi/lifi_sender.wasm');
  const receiver = await load('lifi/lifi_receiver.wasm', { analog: () => link.room + (sender.pins[8] ? link.beam : 0) + Math.random() * 10 });
  link.run = ms => { for (let i = 0; i < ms; i++) { sender.step(); receiver.step(); } };
  link.run(300);
  return Object.assign(link, { sender, receiver });
}

test('LiFi: text arrives, in a dark and in a bright room', async () => {
  for (const room of [20, 500]) {
    const link = await lifi(room);
    link.sender.type('Hello, LiFi 123\n'); link.run(5000);
    link.sender.type('zz~\n'); link.run(3000);
    assert.match(link.receiver.log, /Received: Hello, LiFi 123\r\n[^]*Received: zz~\r\n/);
  }
});

test('LiFi: a blocked beam never shows wrong text, and the next message arrives', async () => {
  const link = await lifi(100);
  link.sender.type('HELLO\n'); link.run(700);
  link.beam = 0; link.run(300); link.beam = 400; link.run(2000);
  assert.doesNotMatch(link.receiver.log, /Received/);
  assert.match(link.receiver.log, /again/);
  link.sender.type('OK\n'); link.run(2000);
  assert.match(link.receiver.log, /Received: OK\r\n/);
});

test('LiFi: recovers after the room light is switched on', async () => {
  const link = await lifi(50);
  link.room = 450; link.run(1500);
  link.sender.type('HI\n'); link.run(2000);
  assert.match(link.receiver.log, /Received: HI\r\n/);
});

test('rain: beeps three times and lights up, then goes dry again', async () => {
  let level = 1000, beeps = 0, sounding = false;
  const rain = await load('rain-detection/rain_detection.wasm', { analog: () => level });
  const run = ms => { for (let i = 0; i < ms; i++) { rain.step(); if (rain.tones[9] && !sounding) beeps++; sounding = !!rain.tones[9]; } };
  run(3500); assert.equal(rain.pins[8], 0);
  level = 300; run(6000);
  assert.equal(rain.pins[8], 1); assert.equal(beeps, 3); assert.equal(sounding, false);
  level = 600; run(5000); assert.equal(rain.pins[8], 1); // in between: no change
  level = 900; run(3000); assert.equal(rain.pins[8], 0);
  assert.equal(rain.pins[7], 0); // the plate is not left powered
});

test('attendance: enrolls, marks once a day, exports, survives a restart', async () => {
  const finger = new FingerSensor();
  let now = Date.UTC(2026, 11, 30, 9, 5) / 1000;
  const a = await load('attendance/attendance.wasm', { finger, clock: () => now });
  const press = who => { finger.on = who; a.run(500); finger.on = null; a.run(1200); };
  press('right thumb'); assert.match(a.log, /not recognised/);
  a.type('enroll 5\n'); a.run(200); press('right thumb'); press('right thumb');
  assert.match(a.log, /Finger saved/);
  press('right thumb'); assert.match(a.log, /Number 5 present at 2026-12-30 09:05/);
  press('right thumb'); assert.match(a.log, /already marked today/);
  now += 86400; press('right thumb');
  a.reset(); a.log = ''; a.type('export\n'); a.run(50);
  assert.match(a.log, /number,date,time\r\n5,2026-12-30,09:05\r\n5,2026-12-31,09:05\r\n/);
  a.type('clear yes\n'); a.run(50); a.log = ''; a.type('export\n'); a.run(50);
  assert.equal(a.log, 'number,date,time\r\n');
});

test('attendance: refuses two different fingers, a bad number, and a full register', async () => {
  const finger = new FingerSensor();
  let now = 1.8e9;
  const a = await load('attendance/attendance.wasm', { finger, clock: () => now });
  const press = who => { finger.on = who; a.run(300); finger.on = null; a.run(300); };
  a.type('enroll 3\n'); a.run(200); press('one'); press('two');
  assert.match(a.log, /do not match/);
  a.type('enroll 500\n'); a.run(50); assert.match(a.log, /1 to 127/);
  a.type('enroll 3\n'); a.run(200); press('one'); press('one');
  for (let day = 0; day < 200; day++) { now += 86400; press('one'); }
  a.log = ''; now += 86400; press('one'); assert.match(a.log, /register is full/);
});
