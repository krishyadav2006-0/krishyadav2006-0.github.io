// A small stand-in for the Arduino core, so the same sketches can run in a browser.
// Everything a sketch does to its pins is passed on to board.js.
#pragma once
typedef unsigned char byte;
typedef unsigned char uint8_t;
typedef unsigned short uint16_t;
typedef unsigned int uint32_t;
typedef unsigned long size_t;

#define HIGH 1
#define LOW 0
#define INPUT 0
#define OUTPUT 1
#define A0 14

extern "C" {
void pinMode(int pin, int mode);
void digitalWrite(int pin, int value);
int digitalRead(int pin);
int analogRead(int pin);
unsigned long millis();
unsigned long micros();
void delay(unsigned long ms);
void delayMicroseconds(unsigned int us);
unsigned long pulseIn(int pin, int value, unsigned long timeout);
void toneFor(int pin, unsigned int hz, unsigned long ms);
void noTone(int pin);
void serialWrite(int c);
int serialAvailable();
int serialRead();
void servoWrite(int pin, int angle);
int eepromRead(int at);
void eepromWrite(int at, int value);
int fingerImage();
int fingerTemplate(int slot);
int fingerModel();
int fingerStore(int id);
int fingerSearch();
unsigned long clockNow();
void setup();
void loop();
}
inline void tone(int pin, unsigned int hz, unsigned long ms = 0) { toneFor(pin, hz, ms); }

inline int strcmp(const char *a, const char *b) {
  while (*a && *a == *b) a++, b++;
  return *a - *b;
}
inline int strncmp(const char *a, const char *b, size_t n) {
  while (n && *a && *a == *b) a++, b++, n--;
  return n ? *a - *b : 0;
}
inline int atoi(const char *s) {
  int n = 0, sign = 1;
  if (*s == '-') sign = -1, s++;
  while (*s >= '0' && *s <= '9') n = n * 10 + *s++ - '0';
  return n * sign;
}

class __FlashStringHelper;
#define F(text) (reinterpret_cast<const __FlashStringHelper *>(text))

struct SerialPort {
  void begin(long) {}
  int available() { return serialAvailable(); }
  int read() { return serialRead(); }
  void print(char c) { serialWrite(c); }
  void print(const char *s) { while (*s) serialWrite(*s++); }
  void print(const __FlashStringHelper *s) { print(reinterpret_cast<const char *>(s)); }
  void print(unsigned long n) {
    if (n >= 10) print(n / 10);
    serialWrite('0' + n % 10);
  }
  void print(long n) {
    if (n < 0) serialWrite('-');
    print(static_cast<unsigned long>(n < 0 ? -n : n));
  }
  void print(int n) { print(static_cast<long>(n)); }
  void print(unsigned int n) { print(static_cast<unsigned long>(n)); }
  void print(byte n) { print(static_cast<unsigned long>(n)); }
  void println() { print("\r\n"); }
  template <class T> void println(T value) { print(value); println(); }
};
static SerialPort Serial;
