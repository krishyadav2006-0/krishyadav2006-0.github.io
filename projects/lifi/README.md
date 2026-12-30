# LiFi Data Transfer

One Arduino sends text as flashes of an LED. Another reads the flashes with a light sensor and prints the text. It runs at 50 bits a second, about 5 letters.

**[Try the simulation](https://krishyadav2006-0.github.io/projects/lifi/)**

## Parts

- 2 Arduino Uno boards
- Bright white LED and a 220 Ω resistor
- Phototransistor for visible light, such as the TEPT5700, and a 10 kΩ resistor
- Breadboards and wires

## Wiring

![Wiring diagram](./wiring.svg)

| Part | Pin | Arduino |
| --- | --- | --- |
| LED | Long leg, through 220 Ω | 8 on the sender |
| LED | Short leg | GND on the sender |
| Phototransistor | Collector | 5V on the receiver |
| Phototransistor | Emitter | A0 on the receiver |
| Phototransistor | Emitter, through 10 kΩ | GND on the receiver |

## Build it

1. Upload `lifi_sender/lifi_sender.ino` to one board and `lifi_receiver/lifi_receiver.ino` to the other.
2. Point the LED at the sensor from a few centimetres away.
3. Open the Serial Monitor of each board at 9600 baud. On the sender, set the line ending to Newline, type a message of up to 32 letters and press Enter.

## Values to adjust

| Name | What it does |
| --- | --- |
| `BIT_US` | Length of one bit. The same number has to be in both sketches |
| `MARGIN` | How much brighter than the room counts as the LED |

## What travels through the light

`START (0x02)`, the length, the text, then a CRC-8 checksum. Each byte has a lit start bit, eight data bits with the lowest first, and a dark stop bit, like a serial port. A damaged message is reported and never shown as text.

## How it was checked

The simulation runs the real sketch, compiled to WebAssembly, on a pretend board. The sketch also compiles for the Arduino Uno. The simulation cannot stand in for real parts, so expect to adjust the values at the top of the sketch when you build it. The tests are in `../shared/sketches.test.js`.
