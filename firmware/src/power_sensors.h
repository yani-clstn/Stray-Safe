#pragma once

#include <Arduino.h>
#include <Wire.h>
#include <Adafruit_INA219.h>

// Pin map from wiring table:
// - INA219 Current Sensor: SDA -> GPIO 22, SCL -> GPIO 21
// - 25V Voltage Sensor Module: S -> GPIO 34
constexpr int INA219_SDA_PIN = 22;
constexpr int INA219_SCL_PIN = 21;
constexpr int VOLTAGE_PIN    = 34;

// Battery & solar calibration constants
constexpr float V_EMPTY        = 11.5f;
constexpr float V_FULL         = 12.6f;
constexpr float SENSOR_SCALING = 5.0f;
constexpr int   NUM_SAMPLES    = 16;

constexpr unsigned long BATTERY_INTERVAL_MS = 5000;
constexpr unsigned long SOLAR_INTERVAL_MS   = 2000;

struct PowerTelemetry {
  bool inaReady        = false;
  float batteryVoltage = 0.0f;
  float batteryPercent = 0.0f;
  float solarVoltage   = 0.0f;
  float solarCurrent   = 0.0f; // mA
  float solarPower     = 0.0f; // W
  float solarEnergyWh  = 0.0f; // Wh
};

extern PowerTelemetry gPowerTelemetry;

void initPowerSensors();
void updateBatteryMonitor(unsigned long now);
void updateSolarMonitor(unsigned long now);
void updatePowerSensors(unsigned long now);