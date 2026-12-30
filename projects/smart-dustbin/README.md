# Automatic Smart Dustbin

An Arduino opens the lid when someone comes close, and closes it three seconds after they leave.

**[Try the simulation](https://krishyadav2006-0.github.io/projects/smart-dustbin/)**

## Parts

- Arduino Uno
- HC-SR04 ultrasonic distance sensor
- SG90 servo motor
- Breadboard, wires, and a separate 5 V supply for the servo if the board restarts when the lid moves

## Wiring

![Wiring diagram](./wiring.svg)

| Part | Pin | Arduino |
| --- | --- | --- |
| HC-SR04 | VCC | 5V |
| HC-SR04 | TRIG | 9 |
| HC-SR04 | ECHO | 10 |
| HC-SR04 | GND | GND |
| Servo | Red | 5V |
| Servo | Orange (signal) | 6 |
| Servo | Brown | GND |

## Build it

1. Wire the parts as shown. With a separate servo supply, join its GND to the Arduino's GND.
2. Open `smart_dustbin/smart_dustbin.ino` in the Arduino IDE. The Servo library comes with it.
3. Choose Arduino Uno and upload.
4. Open the Serial Monitor at 9600 baud to see what it notices.

## Values to adjust

| Name | What it does |
| --- | --- |
| `OPEN_CM` | How close someone has to come |
| `CLEAR_CM` | How far they have to go before it counts as leaving |
| `HOLD_MS` | How long the lid stays open after that |
| `LID_CLOSED, LID_OPEN` | The two servo angles, to suit the lid |

## How it was checked

The simulation runs the real sketch, compiled to WebAssembly, on a pretend board. The sketch also compiles for the Arduino Uno. The simulation cannot stand in for real parts, so expect to adjust the values at the top of the sketch when you build it. The tests are in `../shared/sketches.test.js`.
