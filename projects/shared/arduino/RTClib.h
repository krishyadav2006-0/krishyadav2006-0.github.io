#pragma once
class DateTime {
  unsigned long t;
  int y, m, d;

 public:
  DateTime(unsigned long unixTime) : t(unixTime) {
    // Days to a calendar date, counting years from March so the leap day comes last.
    long z = t / 86400 + 719468, era = z / 146097, doe = z - era * 146097;
    long yoe = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    long doy = doe - (365 * yoe + yoe / 4 - yoe / 100), mp = (5 * doy + 2) / 153;
    d = doy - (153 * mp + 2) / 5 + 1;
    m = mp < 10 ? mp + 3 : mp - 9;
    y = yoe + era * 400 + (m <= 2);
  }
  DateTime(const __FlashStringHelper *, const __FlashStringHelper *) : DateTime(0UL) {}
  int year() { return y; }
  int month() { return m; }
  int day() { return d; }
  int hour() { return t / 3600 % 24; }
  int minute() { return t / 60 % 60; }
  unsigned long unixtime() { return t; }
};
struct RTC_DS3231 {
  bool begin() { return true; }
  bool lostPower() { return false; }
  void adjust(DateTime) {}
  DateTime now() { return DateTime(clockNow()); }
};
