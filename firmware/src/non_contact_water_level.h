// firmware/src/non_contact_water_level.h
#pragma once
#include <Arduino.h>


enum class WaterSensorMode {
  DIGITAL_THRESHOLD, // e.g., XKC-style non-contact liquid sensor
  ANALOG_RANGE       // e.g., analog voltage output on an ADC1 pin (GPIO 32-39)
};

class NonContactWaterSensor {
public:
  NonContactWaterSensor(int pin, WaterSensorMode mode = WaterSensorMode::DIGITAL_THRESHOLD)
      : pin_(pin),
        mode_(mode),
        activeHigh_(true),
        levelWhenDetectedPct_(100),
        levelWhenEmptyPct_(0),
        rawEmpty_(0),
        rawFull_(4095) {}

  void begin() {
    if (pin_ < 0) return;
    if (mode_ == WaterSensorMode::DIGITAL_THRESHOLD) {
      pinMode(pin_, INPUT);
    } else {
      analogSetPinAttenuation(pin_, ADC_11db);
    }
  }

  // For digital non-contact sensors mounted at a specific height on the 0.8L bottle
  void configureDigital(bool activeHigh = true, int detectedPct = 100, int emptyPct = 0) {
    activeHigh_ = activeHigh;
    levelWhenDetectedPct_ = constrain(detectedPct, 0, 100);
    levelWhenEmptyPct_ = constrain(emptyPct, 0, 100);
  }

  // For analog non-contact sensors: record raw ADC at empty vs. full tank
  void configureAnalogRange(int rawEmpty, int rawFull) {
    rawEmpty_ = rawEmpty;
    rawFull_ = rawFull;
  }

  int readPercent() {
    if (pin_ < 0) return 0;

    if (mode_ == WaterSensorMode::DIGITAL_THRESHOLD) {
      bool detected = (digitalRead(pin_) == (activeHigh_ ? HIGH : LOW));
      return detected ? levelWhenDetectedPct_ : levelWhenEmptyPct_;
    }

    int raw = analogRead(pin_);
    if (rawFull_ == rawEmpty_) return 0;
    long mapped = map(raw, rawEmpty_, rawFull_, 0, 100);
    return static_cast<int>(constrain(mapped, 0L, 100L));
  }

private:
  int pin_;
  WaterSensorMode mode_;
  bool activeHigh_;
  int levelWhenDetectedPct_;
  int levelWhenEmptyPct_;
  int rawEmpty_;
  int rawFull_;
};