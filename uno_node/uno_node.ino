#include <Arduino.h>
#include <Wire.h>
#include <HX711_ADC.h>
#include <Adafruit_INA219.h>
#include <Servo.h>
#include <SoftwareSerial.h>

// --- Pins (Arduino Uno R3) ---
const uint8_t HX711_DT_PIN   = 3;
const uint8_t HX711_SCK_PIN  = 2;
const uint8_t SERVO_PIN      = 9;
const uint8_t UNO_RX_PIN     = 10; // From ESP32 TX (3.3V -> HIGH on 5V Uno)
const uint8_t UNO_TX_PIN     = 11; // To ESP32 RX via 1k / 2k voltage divider
const uint8_t VOLT_SENSE_PIN = A0;

// --- Calibration & Thresholds (Tune to your physical bin & battery) ---
const float HX711_CAL_FACTOR = 730.0f;
const float MAX_FOOD_GRAMS   = 800.0f; // Full 1.6L dry food bin weight in grams
const float VREF_UNO         = 5.0f;
const float VOLT_DIVIDER_K   = 5.0f;   // Standard 25V module scales input by 1/5
const float BATT_EMPTY_V     = 11.4f;
const float BATT_FULL_V      = 12.8f;

const int SERVO_CLOSED_ANGLE = 0;
const int SERVO_OPEN_ANGLE   = 90;

const unsigned long REPORT_INTERVAL_MS = 2000;

HX711_ADC LoadCell(HX711_DT_PIN, HX711_SCK_PIN);
Adafruit_INA219 ina219;
Servo feederServo;
SoftwareSerial espSerial(UNO_RX_PIN, UNO_TX_PIN);

unsigned long lastReportMs = 0;
String rxBuffer = "";

float readBatteryVolts() {
  int raw = analogRead(VOLT_SENSE_PIN);
  float pinVolts = (raw / 1023.0f) * VREF_UNO;
  return pinVolts * VOLT_DIVIDER_K;
}

int voltsToPercent(float v, float vMin, float vMax) {
  if (vMax <= vMin) return 0;
  float pct = ((v - vMin) / (vMax - vMin)) * 100.0f;
  if (pct < 0.0f) pct = 0.0f;
  if (pct > 100.0f) pct = 100.0f;
  return static_cast<int>(pct + 0.5f);
}

bool dispenseFoodGrams(int grams) {
  if (grams <= 0) return false;
  unsigned long openMs = constrain((unsigned long)grams * 15UL, 400UL, 3000UL);
  feederServo.write(SERVO_OPEN_ANGLE);
  delay(openMs);
  feederServo.write(SERVO_CLOSED_ANGLE);
  delay(400);
  return true;
}

void handleSerialCommand(const String& line) {
  String trimmed = line;
  trimmed.trim();
  if (trimmed.startsWith("DISPENSE_FOOD:")) {
    int grams = trimmed.substring(strlen("DISPENSE_FOOD:")).toInt();
    bool ok = dispenseFoodGrams(grams);
    espSerial.println(ok ? "CMD_OK:FOOD" : "CMD_ERR:FOOD");
    Serial.printf("[UNO] Dispense food (%d g) -> %s\n", grams, ok ? "OK" : "ERR");
  }
}

void pollEspCommands() {
  while (espSerial.available() > 0) {
    char c = static_cast<char>(espSerial.read());
    if (c == '\n') {
      handleSerialCommand(rxBuffer);
      rxBuffer = "";
    } else if (c != '\r') {
      rxBuffer += c;
      if (rxBuffer.length() > 120) {
        rxBuffer = "";
      }
    }
  }
}

void sendTelemetryLine() {
  float grams = LoadCell.getData();
  if (grams < 0.0f) grams = 0.0f;

  float foodPct = (grams / MAX_FOOD_GRAMS) * 100.0f;
  if (foodPct < 0.0f) foodPct = 0.0f;
  if (foodPct > 100.0f) foodPct = 100.0f;

  float busVoltageV = ina219.getBusVoltage_V();
  float currentMa   = ina219.getCurrent_mA();
  float battV       = readBatteryVolts();
  int   battPct     = voltsToPercent(battV, BATT_EMPTY_V, BATT_FULL_V);

  String msg = "FOOD_G:" + String(grams, 1) +
               ",FOOD_PCT:" + String(static_cast<int>(foodPct + 0.5f)) +
               ",SOLAR_V:" + String(busVoltageV, 2) +
               ",BATT_V:" + String(battV, 2) +
               ",BATT_PCT:" + String(battPct) +
               ",CURR_MA:" + String(currentMa, 1);

  espSerial.println(msg);
  Serial.println("[UNO -> ESP32] " + msg);
}

void setup() {
  Serial.begin(115200);
  espSerial.begin(9600);

  feederServo.attach(SERVO_PIN);
  feederServo.write(SERVO_CLOSED_ANGLE);

  if (!ina219.begin()) {
    Serial.println("[UNO] INA219 not found! Check 5V, GND, A4 (SDA), A5 (SCL).");
  } else {
    Serial.println("[UNO] INA219 initialized.");
  }

  LoadCell.begin();
  LoadCell.start(2800);
  LoadCell.setCalFactor(HX711_CAL_FACTOR);
  Serial.println("[UNO] HX711 ready.");
}

void loop() {
  LoadCell.update();
  pollEspCommands();

  unsigned long now = millis();
  if (now - lastReportMs >= REPORT_INTERVAL_MS) {
    lastReportMs = now;
    sendTelemetryLine();
  }
}