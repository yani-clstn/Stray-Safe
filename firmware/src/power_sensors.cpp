#include "power_sensors.h"
#include <Wire.h>
#include <Adafruit_INA219.h>

static Adafruit_INA219 ina219;
static bool ina219Ready = false;

void initPowerSensors(int sdaPin, int sclPin) {
  if (sdaPin >= 0 && sclPin >= 0) {
    Wire.begin(sdaPin, sclPin);
  } else {
    Wire.begin();
  }

  ina219Ready = ina219.begin();
  if (!ina219Ready) {
    Serial.println("[POWER] INA219 not found! Check VCC, GND, SDA, SCL wiring.");
  } else {
    Serial.println("[POWER] INA219 initialized.");
  }
}

float readSolarVoltageV() {
  if (!ina219Ready) return 0.0f;
  float v = ina219.getBusVoltage_V();
  return v > 0.0f ? v : 0.0f;
}

float readBatteryVoltageV(int adcPin, float dividerRatio, float vRef) {
  if (adcPin >= 0) {
    int raw = analogRead(adcPin);
    float pinVoltage = (raw / 4095.0f) * vRef;
    return pinVoltage * dividerRatio;
  }
  if (!ina219Ready) return 0.0f;
  float v = ina219.getBusVoltage_V();
  return v > 0.0f ? v : 0.0f;
}

float getBatteryPercentage() {
  // Approximate 12V lead-acid state of charge (11.8V = 0%, 12.7V = 100%)
  float volts = readBatteryVoltageV();
  if (volts <= 0.0f) return 0.0f;
  float pct = ((volts - 11.8f) / (12.7f - 11.8f)) * 100.0f;
  if (pct < 0.0f) return 0.0f;
  if (pct > 100.0f) return 100.0f;
  return pct;
}

float readCurrentMA() {
  if (!ina219Ready) return 0.0f;
  return ina219.getCurrent_mA();
}

float readPowerW() {
  if (!ina219Ready) return 0.0f;
  return ina219.getPower_mW() / 1000.0f;
}

void printPowerDiagnostics() {
  Serial.printf("[POWER] Bus: %.2f V | Current: %.1f mA | Power: %.2f W | Est Batt: %.1f%%\n",
                readSolarVoltageV(),
                readCurrentMA(),
                readPowerW(),
                getBatteryPercentage());
}