#include "power_sensors.h"

namespace {
Adafruit_INA219 inaSolar;
unsigned long   batteryMillis = 0;
unsigned long   solarMillis   = 0;
} // namespace

PowerTelemetry gPowerTelemetry;

static float readBatteryVoltage() {
  long sum = 0;
  for (int i = 0; i < NUM_SAMPLES; i++) {
    sum += analogReadMilliVolts(VOLTAGE_PIN);
    delayMicroseconds(500);
  }
  const float avgMillivolts = sum / static_cast<float>(NUM_SAMPLES);
  const float sensorVoltage = avgMillivolts / 1000.0f;
  return sensorVoltage * SENSOR_SCALING;
}

void initPowerSensors() {
  Wire.begin(INA219_SDA_PIN, INA219_SCL_PIN);
  gPowerTelemetry.inaReady = inaSolar.begin();

  if (gPowerTelemetry.inaReady) {
    Serial.println("[SOLAR] INA219 initialized (SDA=22, SCL=21).");
  } else {
    Serial.println("[SOLAR] INA219 not found — check SDA=22, SCL=21.");
  }

  pinMode(VOLTAGE_PIN, INPUT);
  analogSetPinAttenuation(VOLTAGE_PIN, ADC_11db);
}

void updateBatteryMonitor(unsigned long now) {
  if (batteryMillis == 0 || (now - batteryMillis >= BATTERY_INTERVAL_MS)) {
    batteryMillis = now;

    const float voltage = readBatteryVoltage();
    float percent = ((voltage - V_EMPTY) * 100.0f) / (V_FULL - V_EMPTY);
    percent = constrain(percent, 0.0f, 100.0f);

    gPowerTelemetry.batteryVoltage = voltage;
    gPowerTelemetry.batteryPercent = percent;

    Serial.printf("[BAT] Voltage: %.2f V | Battery: %.1f %%\n",
                  gPowerTelemetry.batteryVoltage,
                  gPowerTelemetry.batteryPercent);
  }
}

void updateSolarMonitor(unsigned long now) {
  if (solarMillis == 0 || (now - solarMillis >= SOLAR_INTERVAL_MS)) {
    const float elapsedHours =
        solarMillis == 0 ? 0.0f : ((now - solarMillis) / 3600000.0f);
    solarMillis = now;

    if (!gPowerTelemetry.inaReady) {
      return;
    }

    const float busVoltage   = inaSolar.getBusVoltage_V();
    const float shuntVoltage = inaSolar.getShuntVoltage_mV();
    const float current_mA   = inaSolar.getCurrent_mA();

    const float solarV = busVoltage + (shuntVoltage / 1000.0f);
    const float solarI = current_mA < 0.0f ? 0.0f : current_mA;
    const float solarP = solarV * (solarI / 1000.0f);

    gPowerTelemetry.solarVoltage = solarV;
    gPowerTelemetry.solarCurrent = solarI;
    gPowerTelemetry.solarPower   = solarP;

    if (solarP > 0.01f && elapsedHours > 0.0f) {
      gPowerTelemetry.solarEnergyWh += solarP * elapsedHours;
    }

    Serial.printf("[SOLAR] V: %.2f V | I: %.2f mA | P: %.2f mW | E: %.3f Wh\n",
                  gPowerTelemetry.solarVoltage,
                  gPowerTelemetry.solarCurrent,
                  gPowerTelemetry.solarPower * 1000.0f,
                  gPowerTelemetry.solarEnergyWh);
  }
}

void updatePowerSensors(unsigned long now) {
  updateBatteryMonitor(now);
  updateSolarMonitor(now);
}