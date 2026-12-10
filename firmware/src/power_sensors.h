#pragma once
#include <Arduino.h>

void initPowerSensors(int sdaPin = -1, int sclPin = -1);
float readSolarVoltageV();
float readBatteryVoltageV(int adcPin = -1, float dividerRatio = 5.0f, float vRef = 3.3f);
float getBatteryPercentage();
float readCurrentMA();
float readPowerW();
void printPowerDiagnostics();