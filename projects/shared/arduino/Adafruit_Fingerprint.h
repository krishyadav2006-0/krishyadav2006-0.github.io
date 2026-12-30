#pragma once
#include "SoftwareSerial.h"
#define FINGERPRINT_OK 0x00
#define FINGERPRINT_NOFINGER 0x02
#define FINGERPRINT_NOTFOUND 0x09
struct Adafruit_Fingerprint {
  uint16_t fingerID = 0;
  Adafruit_Fingerprint(SoftwareSerial *) {}
  void begin(long) {}
  bool verifyPassword() { return true; }
  byte getImage() { return fingerImage(); }
  byte image2Tz(byte slot = 1) { return fingerTemplate(slot); }
  byte createModel() { return fingerModel(); }
  byte storeModel(int id) { return fingerStore(id); }
  byte fingerSearch() {
    int id = ::fingerSearch();
    if (id < 0) return FINGERPRINT_NOTFOUND;
    fingerID = id;
    return FINGERPRINT_OK;
  }
};
