// Rain detection system
// Drops on the sensor plate join its copper tracks, so its reading falls from about
// 1023 (dry) towards 0 (soaked). When rain starts, the buzzer beeps and the LED stays on.

const int PLATE_PIN = A0;
const int PLATE_POWER_PIN = 7;  // the plate is powered only while reading, so it corrodes slowly
const int LED_PIN = 8;
const int BUZZER_PIN = 9;

const int RAIN_BELOW = 500;  // it is raining under this reading
const int DRY_ABOVE = 700;   // it is dry again over this one. In between nothing changes.
const byte SAME_READINGS = 2; // how many readings in a row before we believe it

const unsigned long READ_EVERY_MS = 1000;
const unsigned long BEEP_MS = 200;

bool raining = false;
byte agreeing = 0;
byte beepSteps = 0;  // two for each beep: sound, then silence
unsigned long lastRead = 0;
unsigned long lastBeep = 0;

int readPlate() {
  digitalWrite(PLATE_POWER_PIN, HIGH);
  delay(10);
  int level = analogRead(PLATE_PIN);
  digitalWrite(PLATE_POWER_PIN, LOW);
  return level;
}

void setup() {
  Serial.begin(9600);
  pinMode(PLATE_POWER_PIN, OUTPUT);
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  Serial.println(F("seconds,reading,state"));
}

void loop() {
  unsigned long now = millis();

  if (beepSteps > 0 && now - lastBeep >= BEEP_MS) {
    lastBeep = now;
    if (beepSteps % 2 == 0) tone(BUZZER_PIN, 2000);
    else noTone(BUZZER_PIN);
    beepSteps--;
  }

  if (now - lastRead < READ_EVERY_MS) return;
  lastRead = now;

  int level = readPlate();
  bool changed = raining ? level > DRY_ABOVE : level < RAIN_BELOW;
  agreeing = changed ? agreeing + 1 : 0;
  if (agreeing == SAME_READINGS) {
    raining = !raining;
    agreeing = 0;
    digitalWrite(LED_PIN, raining ? HIGH : LOW);
    if (raining) beepSteps = 6;  // three beeps
  }

  Serial.print(now / 1000);
  Serial.print(',');
  Serial.print(level);
  Serial.print(',');
  Serial.println(raining ? F("rain") : F("dry"));
}
