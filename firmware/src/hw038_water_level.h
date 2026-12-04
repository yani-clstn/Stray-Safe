// hw038_water_level.h
#pragma once
#include <Arduino.h>

struct Hw038Reading {
  int rawAdc;
  int levelPercent;
  bool lowWater;
  const char* status; // "LOW", "OK", or "OUT_OF_RANGE"
};

class Hw038WaterSensor {
public:
  // rawDry: ADC reading when sensor is completely dry (typically ~0 to 100)
  // rawWet: ADC reading when sensor is submerged up to your target "full" mark
  Hw038WaterSensor(
      uint8_t analogPin,
      int rawDry = 0,
      int rawWet = 2200,
      int lowThresholdPercent = 20)
      : pin_(analogPin),
        rawDry_(rawDry),
        rawWet_(rawWet),
        lowPct_(lowThresholdPercent) {}

  void begin() {
    pinMode(pin_, INPUT);
    // ESP32 default 12-bit ADC (0..4095) with 11dB attenuation for up to ~3.3V
    analogSetPinAttenuation(pin_, ADC_11db);
  }

  Hw038Reading read() const {
    int raw = analogRead(pin_);

    // Guard against invalid/floating readings
    if (raw < 0 || raw > 4095) {
      return Hw038Reading{raw, 0, true, "OUT_OF_RANGE"};
    }

    int pct = 0;
    if (rawWet_ != rawDry_) {
      long mapped = map(raw, rawDry_, rawWet_, 0, 100);
      if (mapped < 0) mapped = 0;
      if (mapped > 100) mapped = 100;
      pct = static_cast<int>(mapped);
    }

    bool isLow = (pct <= lowPct_);
    return Hw038Reading{
        raw,
        pct,
        isLow,
        isLow ? "LOW" : "OK"
    };
  }

private:
  uint8_t pin_;
  int rawDry_;
  int rawWet_;
  int lowPct_;
};