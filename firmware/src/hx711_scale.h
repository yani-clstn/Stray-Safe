// hx711_scale.h
#pragma once
#include <Arduino.h>
#include <HX711.h>

struct WeightReading {
  bool ready;
  float weightGrams;
  long rawAverage;
};

class Hx711Scale {
public:
  // doutPin: HX711 DT pin
  // sckPin:  HX711 SCK pin
  // scaleFactor: raw units per gram (calibrate with a known weight)
  Hx711Scale(uint8_t doutPin, uint8_t sckPin, float scaleFactor = 1.0f)
      : doutPin_(doutPin),
        sckPin_(sckPin),
        scaleFactor_(scaleFactor),
        initialized_(false) {}

  void begin(bool tareOnStart = true) {
    scale_.begin(doutPin_, sckPin_);
    scale_.set_scale(scaleFactor_);
    if (tareOnStart) {
      tare(5);
    }
    initialized_ = true;
  }

  void tare(uint8_t times = 5) {
    scale_.tare(times);
  }

  void setScaleFactor(float scaleFactor) {
    scaleFactor_ = scaleFactor;
    scale_.set_scale(scaleFactor_);
  }

  WeightReading readNonBlocking(uint8_t averageSamples = 1) {
    if (!initialized_ || !scale_.is_ready()) {
      return WeightReading{false, 0.0f, 0};
    }
    float grams = scale_.get_units(averageSamples);
    long raw = scale_.read();
    return WeightReading{true, grams, raw};
  }

private:
  uint8_t doutPin_;
  uint8_t sckPin_;
  float scaleFactor_;
  bool initialized_;
  HX711 scale_;
};