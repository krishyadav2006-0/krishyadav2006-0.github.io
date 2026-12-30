#pragma once
struct Eeprom {
  byte read(int at) { return eepromRead(at); }
  void update(int at, byte value) { eepromWrite(at, value); }
};
static Eeprom EEPROM;
