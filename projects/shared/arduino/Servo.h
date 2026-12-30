#pragma once
struct Servo {
  int pin = -1;
  void attach(int p) { pin = p; }
  void write(int angle) { servoWrite(pin, angle); }
};
