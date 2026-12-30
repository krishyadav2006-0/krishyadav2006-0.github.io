# Rain Detection System

A sensor plate feels the first drops. The Arduino beeps three times and keeps an LED on until the plate is dry.

**[Try the simulation](https://krishyadav2006-0.github.io/projects/rain-detection/)**

## Parts

- Arduino Uno
- Rain sensor module with its plate (FC-37 or YL-83)
- LED and a 220 Ω resistor
- Passive buzzer
- Breadboard and wires

## Wiring

![Wiring diagram](./wiring.svg)

| Part | Pin | Arduino |
| --- | --- | --- |
| Rain module | VCC | 7 |
| Rain module | AO | A0 |
| Rain module | GND | GND |
| LED | Long leg, through 220 Ω | 8 |
| LED | Short leg | GND |
| Buzzer | + | 9 |
| Buzzer | − | GND |

## Build it

1. Wire the parts as shown. The module takes its power from pin 7, not from 5V, so the plate is live only while it is being read.
2. Upload `rain_detection/rain_detection.ino`.
3. Open the Serial Monitor at 9600 baud. Note the reading when dry and when wet, then set the two limits between them.

## Values to adjust

| Name | What it does |
| --- | --- |
| `RAIN_BELOW` | It is raining under this reading |
| `DRY_ABOVE` | It is dry again over this one |
| `READ_EVERY_MS` | Time between readings |

## How it was checked

The simulation runs the real sketch, compiled to WebAssembly, on a pretend board. The sketch also compiles for the Arduino Uno. The simulation cannot stand in for real parts, so expect to adjust the values at the top of the sketch when you build it. The tests are in `../shared/sketches.test.js`.
