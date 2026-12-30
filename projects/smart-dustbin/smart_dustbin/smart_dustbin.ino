// Automatic smart dustbin
// An HC-SR04 measures the distance in front of the bin. When something is close,
// a servo lifts the lid, and closes it a little after the last sighting.
#include <Servo.h>

const int TRIG_PIN = 9;
const int ECHO_PIN = 10;
const int SERVO_PIN = 6;
const int LED_PIN = 13;  // on the board

const int OPEN_CM = 30;    // open when something is this close
const int CLEAR_CM = 40;   // it has left only when it is further than this
const int LID_CLOSED = 10; // servo angles, change them to fit the lid
const int LID_OPEN = 100;

const unsigned long MEASURE_EVERY_MS = 60;  // lets the last echo die out
const unsigned long HOLD_MS = 3000;         // stay open this long after the last sighting

Servo lid;
bool isOpen = false;
int closeReadings = 0;
unsigned long lastMeasure = 0;
unsigned long lastSeen = 0;

// Distance in cm, or -1 when no echo came back.
long readDistance() {
  digitalWrite(TRIG_PIN, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG_PIN, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG_PIN, LOW);
  // 15 ms is about 2.5 m there and back, which is further than we need.
  unsigned long echo = pulseIn(ECHO_PIN, HIGH, 15000);
  if (echo == 0) return -1;
  return echo / 58;  // sound needs about 58 microseconds per cm, there and back
}

void setLid(bool open, long cm) {
  isOpen = open;
  lid.write(open ? LID_OPEN : LID_CLOSED);
  digitalWrite(LED_PIN, open ? HIGH : LOW);
  if (open) {
    Serial.print(F("Lid open, someone at "));
    Serial.print(cm);
    Serial.println(F(" cm"));
  } else {
    Serial.println(F("Lid closed"));
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(TRIG_PIN, OUTPUT);
  pinMode(ECHO_PIN, INPUT);
  pinMode(LED_PIN, OUTPUT);
  lid.attach(SERVO_PIN);
  lid.write(LID_CLOSED);
  Serial.println(F("Ready"));
}

void loop() {
  unsigned long now = millis();
  if (now - lastMeasure < MEASURE_EVERY_MS) return;
  lastMeasure = now;

  long cm = readDistance();
  bool seen = cm >= 0 && cm <= (isOpen ? CLEAR_CM : OPEN_CM);

  if (seen) {
    lastSeen = now;
    if (closeReadings < 2) closeReadings++;
    // Two close readings in a row, so one false echo does not open the lid.
    if (!isOpen && closeReadings == 2) setLid(true, cm);
  } else {
    closeReadings = 0;
    if (isOpen && now - lastSeen >= HOLD_MS) setLid(false, cm);
  }
}
