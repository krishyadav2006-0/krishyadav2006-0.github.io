// LiFi receiver
// A phototransistor on A0 watches the sender's LED and turns the flashes back into text.
// It learns how bright the room is by itself, so it works with the lights on.

const int LIGHT_PIN = A0;
const unsigned long BIT_US = 20000;  // same as in the sender
const int MARGIN = 60;               // how much brighter than the room counts as "lit"
const byte START = 0x02;
const byte MAX_TEXT = 32;

enum { WAITING, READING, RECOVERING } state = WAITING;
int room = 0;                 // brightness of the room, without the LED
unsigned long byteStart = 0;  // when the start bit began
unsigned long lastRoomUpdate = 0;
unsigned long lastByte = 0;
byte bitCount = 0;
byte value = 0;

byte message[MAX_TEXT + 2];  // length, text, checksum
int received = -1;           // -1 while we wait for START

byte checksum(const byte *data, byte length) {
  byte crc = 0;
  for (byte i = 0; i < length; i++) {
    crc ^= data[i];
    for (byte b = 0; b < 8; b++) crc = (crc & 0x80) ? (crc << 1) ^ 0x07 : crc << 1;
  }
  return crc;
}

void gotByte(byte b) {
  if (received < 0) {
    if (b == START) received = 0;
    return;
  }
  message[received++] = b;
  byte length = message[0];
  if (length == 0 || length > MAX_TEXT) {
    received = -1;
    return;
  }
  if (received < length + 2) return;
  if (checksum(message, length + 1) == message[length + 1]) {
    Serial.print(F("Received: "));
    for (byte i = 0; i < length; i++) Serial.print((char)message[1 + i]);
    Serial.println();
  } else {
    Serial.println(F("Damaged message, send it again"));
  }
  received = -1;
}

void setup() {
  Serial.begin(9600);
  room = analogRead(LIGHT_PIN);
  Serial.println(F("Waiting for light"));
}

void loop() {
  unsigned long now = micros();
  int level = analogRead(LIGHT_PIN);
  bool lit = level > room + MARGIN;

  if (state == WAITING) {
    if (received >= 0 && now - lastByte > BIT_US * 15) {
      received = -1;
      Serial.println(F("Light was blocked, send it again"));
    }
    if (lit) {
      state = READING;
      byteStart = now;
      bitCount = 0;
      value = 0;
    } else if (now - lastRoomUpdate > 5000) {
      // Follow slow changes such as a cloud passing.
      lastRoomUpdate = now;
      if (level < room) room = level;
      else if (level > room) room += (level - room + 15) / 16;
    }
  } else if (state == READING) {
    // Look at each bit in its middle: 1.5 bits after the start edge, then 2.5, and so on.
    if (now - byteStart < BIT_US * (bitCount + 1) + BIT_US / 2) return;
    if (bitCount < 8) {
      if (lit) value |= 1 << bitCount;
      bitCount++;
    } else if (!lit) {  // the stop bit is dark, as it should be
      lastByte = now;
      state = WAITING;
      gotByte(value);
    } else {
      received = -1;
      state = RECOVERING;
    }
  } else {  // RECOVERING: wait for darkness, or accept that the room got brighter
    if (!lit) state = WAITING;
    else if (now - byteStart > BIT_US * 25) {
      room = level;
      state = WAITING;
    }
  }
}
