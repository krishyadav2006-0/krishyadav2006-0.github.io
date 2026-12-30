# Biometric Attendance

A fingerprint marks who is present, once a day, with date and time. The register stays in the Arduino's memory and comes out as CSV.

**[Try the simulation](https://krishyadav2006-0.github.io/projects/attendance/)**

## Parts

- Arduino Uno
- R307 or AS608 fingerprint sensor
- DS3231 clock module with its battery
- Green and red LED, each with a 220 Ω resistor
- Passive buzzer
- 1 kΩ and 2 kΩ resistor, to bring the Arduino's 5 V signal down to the 3.3 V the sensor's RX expects

## Wiring

![Wiring diagram](./wiring.svg)

| Part | Pin | Arduino |
| --- | --- | --- |
| R307 | VCC | 5V (3.3V for an AS608, check your module) |
| R307 | TX | 2 |
| R307 | RX | 3, through 1 kΩ, with 2 kΩ from RX to GND |
| R307 | GND | GND |
| DS3231 | VCC | 5V |
| DS3231 | SDA | A4 |
| DS3231 | SCL | A5 |
| DS3231 | GND | GND |
| Green LED | Long leg, through 220 Ω | 5 |
| Red LED | Long leg, through 220 Ω | 6 |
| Both LEDs | Short leg | GND |
| Buzzer | + | 8 |
| Buzzer | − | GND |

## Build it

1. In the Arduino IDE, install the libraries **Adafruit Fingerprint Sensor Library** and **RTClib**.
2. Upload `attendance/attendance.ino`. If the clock has lost its time, it takes the time of the upload.
3. Open the Serial Monitor at 9600 baud with the line ending Newline.
4. Type `enroll 1` and follow the messages. Give each person their own number, and note who has which.

## Values to adjust

| Name | What it does |
| --- | --- |
| `MAX_ENTRIES` | How many entries to keep. An Uno has room for 204 |

## Commands

| Command | What it does |
| --- | --- |
| `enroll 5` | Saves a finger as number 5 (1 to 127) |
| `export` | Prints the register as CSV |
| `clear yes` | Empties the register |

Anyone who can plug in a USB cable can use these commands. Fingerprints are personal data: ask people first, and delete the templates when they are no longer needed. The fingerprint itself stays inside the sensor, and the Arduino only sees a number.

## How it was checked

The simulation runs the real sketch, compiled to WebAssembly, on a pretend board. The sketch also compiles for the Arduino Uno. The simulation cannot stand in for real parts, so expect to adjust the values at the top of the sketch when you build it. The tests are in `../shared/sketches.test.js`.
