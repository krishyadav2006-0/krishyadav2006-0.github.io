// Runs a compiled Arduino sketch on a pretend board. Time only moves when step() is called,
// so the tests can run hours of it in a moment. Used by the simulations and by the tests.
export class Board {
  us = 0;
  pins = new Array(20).fill(0);
  servo = {};         // pin -> angle
  tones = {};         // pin -> frequency, while sounding
  log = '';           // everything the sketch printed
  eeprom = new Uint8Array(1024).fill(255);
  #toneEnds = {};
  #input = [];
  #sketch;

  /** `parts` are the pretend sensors: analog(pin), echo(pin), clock(), finger, onSerial(text). */
  static async load(wasm, parts = {}) {
    const board = new Board();
    board.parts = parts;
    const { instance } = await WebAssembly.instantiate(wasm, { env: board.#wires() });
    board.#sketch = instance.exports;
    board.reset();
    return board;
  }

  reset() {
    this.#sketch.__wasm_call_ctors();
    this.#sketch.setup();
  }

  /** Types into the Serial Monitor. */
  type(text) { this.#input.push(...new TextEncoder().encode(text)); }

  /** Runs the sketch's loop, then lets `us` microseconds pass. */
  step(us = 1000) {
    this.#sketch.loop();
    this.us += us;
    for (const pin in this.#toneEnds) if (this.us >= this.#toneEnds[pin]) this.#silence(pin);
  }

  run(ms, us = 1000) {
    const end = this.us + ms * 1000;
    while (this.us < end) this.step(us);
  }

  #silence(pin) { delete this.tones[pin]; delete this.#toneEnds[pin]; }

  #wires() {
    const finger = name => (...a) => this.parts.finger?.[name](...a) ?? 0;
    return {
      pinMode() {},
      digitalWrite: (pin, value) => { this.pins[pin] = value; },
      digitalRead: pin => this.pins[pin],
      analogRead: pin => Math.max(0, Math.min(1023, Math.round(this.parts.analog?.(pin) ?? 0))),
      millis: () => Math.floor(this.us / 1000),
      micros: () => this.us,
      delay: ms => { this.us += ms * 1000; },
      delayMicroseconds: us => { this.us += us; },
      pulseIn: (pin, value, timeout) => {
        const length = this.parts.echo?.(pin) ?? 0;
        this.us += Math.min(length || timeout, timeout);
        return length > timeout ? 0 : length;
      },
      toneFor: (pin, hz, ms) => {
        this.tones[pin] = hz;
        if (ms) this.#toneEnds[pin] = this.us + ms * 1000; else delete this.#toneEnds[pin];
      },
      noTone: pin => this.#silence(pin),
      serialWrite: c => { const s = String.fromCharCode(c & 255); this.log += s; this.parts.onSerial?.(s); },
      serialAvailable: () => this.#input.length,
      serialRead: () => this.#input.shift() ?? -1,
      servoWrite: (pin, angle) => { this.servo[pin] = angle; },
      eepromRead: at => this.eeprom[at],
      eepromWrite: (at, value) => { this.eeprom[at] = value; },
      clockNow: () => this.parts.clock?.() ?? 0,
      fingerImage: finger('image'), fingerTemplate: finger('template'), fingerModel: finger('model'),
      fingerStore: finger('store'), fingerSearch: finger('search'),
    };
  }
}

/** A pretend fingerprint sensor. Set `on` to a finger's name to press it, or to null to lift it. */
export class FingerSensor {
  on = null;
  saved = {};
  #slots = [];
  image() { return this.on === null ? 2 : 0; }
  template(slot) { this.#slots[slot] = this.on; return 0; }
  model() { return this.#slots[1] === this.#slots[2] ? 0 : 0x0a; }
  store(id) { this.saved[id] = this.#slots[1]; return 0; }
  search() { return Number(Object.keys(this.saved).find(id => this.saved[id] === this.#slots[1]) ?? -1); }
}
