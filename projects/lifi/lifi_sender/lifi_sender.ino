// LiFi sender
// Type a message in the Serial Monitor (line ending: Newline). The LED flashes it out.
//
// Every byte is sent like a serial port does it: one lit start bit, eight data bits
// with the lowest first, one dark stop bit. A message is START, length, text, checksum.

const int LED_PIN = 8;
const unsigned long BIT_US = 20000;  // 20 ms per bit is 50 bits a second. Same in the receiver.
const byte START = 0x02;
const byte MAX_TEXT = 32;

byte frame[MAX_TEXT + 3];
byte frameLength = 0;
int bitIndex = -1;  // -1 when nothing is being sent
unsigned long nextBit = 0;

char text[MAX_TEXT];
byte textLength = 0;

byte checksum(const byte *data, byte length) {
  byte crc = 0;
  for (byte i = 0; i < length; i++) {
    crc ^= data[i];
    for (byte b = 0; b < 8; b++) crc = (crc & 0x80) ? (crc << 1) ^ 0x07 : crc << 1;
  }
  return crc;
}

void startSending() {
  frame[0] = START;
  frame[1] = textLength;
  for (byte i = 0; i < textLength; i++) frame[2 + i] = text[i];
  frame[2 + textLength] = checksum(frame + 1, textLength + 1);
  frameLength = textLength + 3;
  textLength = 0;
  bitIndex = 0;
  nextBit = micros();
  Serial.println(F("Sending"));
}

bool lightFor(int index) {
  byte value = frame[index / 10];
  int position = index % 10;
  if (position == 0) return true;   // start bit
  if (position == 9) return false;  // stop bit
  return (value >> (position - 1)) & 1;
}

void setup() {
  Serial.begin(9600);
  pinMode(LED_PIN, OUTPUT);
  Serial.println(F("Type a message"));
}

void loop() {
  if (bitIndex >= 0) {
    if ((long)(micros() - nextBit) < 0) return;
    nextBit += BIT_US;
    if (bitIndex == frameLength * 10) {
      digitalWrite(LED_PIN, LOW);
      bitIndex = -1;
      Serial.println(F("Sent"));
    } else {
      digitalWrite(LED_PIN, lightFor(bitIndex) ? HIGH : LOW);
      bitIndex++;
    }
    return;  // typed text waits in the serial buffer until this message is out
  }

  if (Serial.available()) {
    char c = Serial.read();
    if (c == '\r') return;
    if (c != '\n' && textLength < MAX_TEXT) text[textLength++] = c;
    if (textLength > 0 && (c == '\n' || textLength == MAX_TEXT)) startSending();
  }
}
