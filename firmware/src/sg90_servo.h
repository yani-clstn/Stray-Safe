// sg90_servo.h
#pragma once
#include <Arduino.h>
#include <ESP32Servo.h>

class Sg90Servo {
public:
  // Standard SG90 pulse range is ~500 us to 2400 us at 50 Hz
  Sg90Servo(
      uint8_t signalPin,
      int minPulseUs = 500,
      int maxPulseUs = 2400)
      : pin_(signalPin),
        minPulseUs_(minPulseUs),
        maxPulseUs_(maxPulseUs),
        attached_(false),
        currentAngle_(90) {}

  void begin(int initialAngle = 90) {
    currentAngle_ = clampAngle(initialAngle);
    attachIfNeeded();
    servo_.write(currentAngle_);
  }

  void setAngle(int angle) {
    currentAngle_ = clampAngle(angle);
    attachIfNeeded();
    servo_.write(currentAngle_);
  }

  void detachSignal() {
    if (attached_) {
      servo_.detach();
      attached_ = false;
    }
  }

  int angle() const {
    return currentAngle_;
  }

private:
  uint8_t pin_;
  int minPulseUs_;
  int maxPulseUs_;
  bool attached_;
  int currentAngle_;
  Servo servo_;

  static int clampAngle(int angle) {
    if (angle < 0) return 0;
    if (angle > 180) return 180;
    return angle;
  }

  void attachIfNeeded() {
    if (!attached_) {
      servo_.setPeriodHertz(50);
      servo_.attach(pin_, minPulseUs_, maxPulseUs_);
      attached_ = true;
    }
  }
};