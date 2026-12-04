// non_contact_water_level.h
#pragma once
#include <Arduino.h>

struct NonContactWaterReading {
  int digitalState;     // HIGH or LOW from pin
  bool waterDetected;   // true = water present at sensor height
  bool lowWater;        // true = water NOT detected (needs refill/alert)
  int levelPercent;     // 100 when detected, 0 when not detected (optional UI helper)
  const char* status;   // "OK" or "LOW"
};

class NonContactWaterSensor {
public:
  // pin: digital output pin connected to sensor OUT/DOUT
  // activeHigh: set true if pin reads HIGH when water is present;
  //             set false if pin reads LOW when water is present
  // debounceCount: consecutive identical reads required to confirm a state change
  // debounceDelayMs: short delay between debounce samples
  NonContactWaterSensor(
      uint8_t pin,
      bool activeHigh = true,
      uint8_t debounceCount = 3,
      uint16_t debounceDelayMs = 15)
      : pin_(pin),
        activeHigh_(activeHigh),
        debounceCount_(debounceCount > 0 ? debounceCount : 1),
        debounceDelayMs_(debounceDelayMs),
        lastConfirmedDetected_(false),
        initialized_(false) {}

  void begin(bool usePullup = false) {
    // Use INPUT_PULLUP only if your module is open-drain and needs a pull-up;
    // standard push-pull 3.3V digital modules typically use INPUT.
    pinMode(pin_, usePullup ? INPUT_PULLUP : INPUT);
  }

  NonContactWaterReading read() {
    bool rawDetected = isDetectedLevel(digitalRead(pin_));

    // Confirm state across consecutive samples to ignore sloshing/noise
    uint8_t matchingSamples = 0;
    for (uint8_t i = 0; i < debounceCount_; ++i) {
      bool sampleDetected = isDetectedLevel(digitalRead(pin_));
      if (sampleDetected == rawDetected) {
        ++matchingSamples;
      } else {
        rawDetected = sampleDetected;
        matchingSamples = 1;
      }
      if (i + 1 < debounceCount_ && debounceDelayMs_ > 0) {
        delay(debounceDelayMs_);
      }
    }

    if (!initialized_ || matchingSamples >= debounceCount_) {
      lastConfirmedDetected_ = rawDetected;
      initialized_ = true;
    }

    int currentPinState = digitalRead(pin_);
    bool isLow = !lastConfirmedDetected_;

    return NonContactWaterReading{
        currentPinState,
        lastConfirmedDetected_,
        isLow,
        lastConfirmedDetected_ ? 100 : 0,
        isLow ? "LOW" : "OK"
    };
  }

private:
  uint8_t pin_;
  bool activeHigh_;
  uint8_t debounceCount_;
  uint16_t debounceDelayMs_;
  bool lastConfirmedDetected_;
  bool initialized_;

  bool isDetectedLevel(int pinVal) const {
    return activeHigh_ ? (pinVal == HIGH) : (pinVal == LOW);
  }
};