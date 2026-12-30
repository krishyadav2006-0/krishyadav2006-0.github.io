// Biometric attendance
// An R307 or AS608 fingerprint sensor recognises the finger, a DS3231 clock gives the
// time, and the entry is kept in the Arduino's EEPROM, so it survives a power cut.
//
// Commands in the Serial Monitor (line ending: Newline):
//   enroll 5    save a finger as number 5 (1 to 127)
//   export      print the register as CSV
//   clear yes   empty the register
#include <Adafruit_Fingerprint.h>
#include <EEPROM.h>
#include <RTClib.h>
#include <SoftwareSerial.h>

const int GREEN_PIN = 5;
const int RED_PIN = 6;
const int BUZZER_PIN = 8;

// The register: how many entries (2 bytes), then 5 bytes each: finger number and time.
const int ENTRIES_AT = 2;
const int ENTRY_SIZE = 5;
const int MAX_ENTRIES = 200;  // an Uno has room for 204

SoftwareSerial sensorPort(2, 3);  // receive on 2, send on 3
Adafruit_Fingerprint finger(&sensorPort);
RTC_DS3231 rtc;

enum { SCANNING, FIRST_IMAGE, LIFT, SECOND_IMAGE } state = SCANNING;
byte enrollId = 0;
unsigned long enrollStarted = 0;
unsigned long lastScan = 0;
unsigned long signalStarted = 0;
bool signalOn = false;
bool waitForLift = false;
char line[16];
byte lineLength = 0;

int entryCount() {
  unsigned int n = EEPROM.read(0) | (EEPROM.read(1) << 8);
  return n > (unsigned int)MAX_ENTRIES ? 0 : n;  // a new chip reads 65535
}

void saveCount(int n) {
  EEPROM.update(0, n & 0xFF);
  EEPROM.update(1, n >> 8);
}

byte entryId(int i) { return EEPROM.read(ENTRIES_AT + i * ENTRY_SIZE); }

unsigned long entryTime(int i) {
  unsigned long t = 0;
  for (int b = 3; b >= 0; b--) t = (t << 8) | EEPROM.read(ENTRIES_AT + i * ENTRY_SIZE + 1 + b);
  return t;
}

bool alreadyToday(byte id, unsigned long now) {
  for (int i = entryCount() - 1; i >= 0; i--) {
    if (entryTime(i) / 86400UL != now / 86400UL) return false;  // entries are in time order
    if (entryId(i) == id) return true;
  }
  return false;
}

void addEntry(byte id, unsigned long now) {
  int n = entryCount();
  int at = ENTRIES_AT + n * ENTRY_SIZE;
  EEPROM.update(at, id);
  for (int b = 0; b < 4; b++) EEPROM.update(at + 1 + b, (now >> (8 * b)) & 0xFF);
  saveCount(n + 1);  // last, so a power cut cannot leave half an entry
}

void twoDigits(int n) {
  if (n < 10) Serial.print('0');
  Serial.print(n);
}

void printTime(unsigned long unixTime, char between) {
  DateTime t(unixTime);
  Serial.print(t.year());
  Serial.print('-');
  twoDigits(t.month());
  Serial.print('-');
  twoDigits(t.day());
  Serial.print(between);
  twoDigits(t.hour());
  Serial.print(':');
  twoDigits(t.minute());
}

void showResult(bool good) {
  digitalWrite(GREEN_PIN, good ? HIGH : LOW);
  digitalWrite(RED_PIN, good ? LOW : HIGH);
  tone(BUZZER_PIN, good ? 2000 : 400, good ? 120 : 400);
  signalStarted = millis();
  signalOn = true;
}

void scan() {
  byte result = finger.getImage();
  if (result == FINGERPRINT_NOFINGER) waitForLift = false;
  if (result != FINGERPRINT_OK || waitForLift) return;
  waitForLift = true;  // one touch is one entry

  if (finger.image2Tz() != FINGERPRINT_OK || finger.fingerSearch() != FINGERPRINT_OK) {
    Serial.println(F("Finger not recognised"));
    showResult(false);
    return;
  }
  byte id = finger.fingerID;
  unsigned long now = rtc.now().unixtime();
  Serial.print(F("Number "));
  Serial.print(id);
  if (alreadyToday(id, now)) {
    Serial.println(F(" is already marked today"));
    showResult(true);
  } else if (entryCount() >= MAX_ENTRIES) {
    Serial.println(F(" not saved. The register is full: export it, then clear it"));
    showResult(false);
  } else {
    addEntry(id, now);
    Serial.print(F(" present at "));
    printTime(now, ' ');
    Serial.println();
    showResult(true);
  }
}

void stopEnrolling(bool good, const __FlashStringHelper *why) {
  Serial.println(why);
  showResult(good);
  state = SCANNING;
  waitForLift = true;
}

void enroll() {
  if (millis() - enrollStarted > 20000) {
    stopEnrolling(false, F("No finger came. Enrolling stopped"));
    return;
  }
  byte result = finger.getImage();
  if (state == LIFT) {
    if (result == FINGERPRINT_NOFINGER) {
      state = SECOND_IMAGE;
      Serial.println(F("Place the same finger again"));
    }
    return;
  }
  if (result != FINGERPRINT_OK) return;
  if (finger.image2Tz(state == FIRST_IMAGE ? 1 : 2) != FINGERPRINT_OK) return;  // smudged, look again
  if (state == FIRST_IMAGE) {
    state = LIFT;
    Serial.println(F("Lift the finger"));
  } else if (finger.createModel() != FINGERPRINT_OK) {
    stopEnrolling(false, F("The two scans do not match. Start again"));
  } else if (finger.storeModel(enrollId) != FINGERPRINT_OK) {
    stopEnrolling(false, F("The sensor could not save it"));
  } else {
    stopEnrolling(true, F("Finger saved"));
  }
}

void runCommand() {
  if (strncmp(line, "enroll ", 7) == 0) {
    int id = atoi(line + 7);
    if (id < 1 || id > 127) {
      Serial.println(F("Use a number from 1 to 127"));
      return;
    }
    enrollId = id;
    enrollStarted = millis();
    state = FIRST_IMAGE;
    Serial.println(F("Place the finger on the sensor"));
  } else if (strcmp(line, "export") == 0) {
    Serial.println(F("number,date,time"));
    for (int i = 0; i < entryCount(); i++) {
      Serial.print(entryId(i));
      Serial.print(',');
      printTime(entryTime(i), ',');
      Serial.println();
    }
  } else if (strcmp(line, "clear yes") == 0) {
    saveCount(0);
    Serial.println(F("Register emptied"));
  } else {
    Serial.println(F("Commands: enroll 5, export, clear yes"));
  }
}

void setup() {
  Serial.begin(9600);
  pinMode(GREEN_PIN, OUTPUT);
  pinMode(RED_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);
  finger.begin(57600);
  if (!finger.verifyPassword()) Serial.println(F("Fingerprint sensor not found, check its wires"));
  if (!rtc.begin()) Serial.println(F("Clock not found, check its wires"));
  else if (rtc.lostPower()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));  // time of the upload
  Serial.println(F("Ready. Place a finger"));
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\r') continue;
    if (c == '\n') {
      line[lineLength] = 0;
      if (lineLength > 0) runCommand();
      lineLength = 0;
    } else if (lineLength < sizeof(line) - 1) {
      line[lineLength++] = c;
    }
  }

  unsigned long now = millis();
  if (signalOn && now - signalStarted > 1000) {
    digitalWrite(GREEN_PIN, LOW);
    digitalWrite(RED_PIN, LOW);
    signalOn = false;
  }
  if (now - lastScan < 100) return;
  lastScan = now;
  if (state == SCANNING) scan();
  else enroll();
}
