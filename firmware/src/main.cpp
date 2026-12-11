#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <NetworkClientSecure.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <Adafruit_INA219.h>
#include <ESP32Servo.h>
#include "secrets.h"
#include "hx711_scale.h"

// --- ESP32 Dev Module Pin Map ---
// Note: Verify physical SDA/SCL wiring on your INA219 module
constexpr int INA219_SDA_PIN   = 21;
constexpr int INA219_SCL_PIN   = 22;
constexpr int VOLTAGE_25V_PIN  = 34; // ADC1 input (keep <= 3.3V via divider)
constexpr int SERVO_PIN        = 27; // MG996R signal (external 5V-6V power + common GND)
constexpr int HX711_DT_PIN     = 25;
constexpr int HX711_SCK_PIN    = 26;
constexpr int WATER_SENSOR_PIN = 33; // Non-contact water level sensor S (<= 3.3V)
constexpr int CAM_TRIGGER_PIN  = 32; // Optional 3.3V HIGH pulse from camera on cat detection (pulled down to LOW)

// --- Calibration & Mechanism Constants (Tune to your hardware) ---
constexpr float HX711_CAL_FACTOR       = 730.0f; // Starting factor from groupmate test; verify with known weight
constexpr float FOOD_MAX_GRAMS         = 800.0f; // Max capacity for foodLevel %
constexpr float ADC_MAX_VOLTS          = 3.3f;
constexpr float V25_DIVIDER_SCALE      = 5.0f;   // Multiply pin voltage by divider ratio to get source V
constexpr float BATT_MIN_VOLTS         = 11.0f;
constexpr float BATT_MAX_VOLTS         = 12.6f;
constexpr int   SERVO_CLOSED_ANGLE     = 0;
constexpr int   SERVO_OPEN_ANGLE       = 90;
constexpr int   SERVO_DISPENSE_HOLD_MS = 800;

// --- Intervals & Cooldowns ---
const unsigned long TELEMETRY_INTERVAL_MS    = 15000;
const unsigned long COMMAND_POLL_INTERVAL_MS = 4000;
const unsigned long WIFI_ATTEMPT_TIMEOUT_MS  = 15000;
const unsigned long WIFI_RETRY_BACKOFF_MS    = 5000;
const unsigned long CAT_TRIGGER_COOLDOWN_MS  = 30000;

unsigned long lastTelemetryMs    = 0;
unsigned long lastCommandPollMs  = 0;
unsigned long lastWiFiCheckMs    = 0;
unsigned long lastCatTriggerMs   = 0;
bool          wifiConnecting     = false;
unsigned long wifiConnectStartMs = 0;
bool          lastCamPinState    = false;

Hx711Scale      foodScale(HX711_DT_PIN, HX711_SCK_PIN, HX711_CAL_FACTOR);
Adafruit_INA219 ina219;
Servo           feederServo;
bool            ina219Ready = false;

float readFoodGrams() {
  WeightReading reading = foodScale.readNonBlocking(1);
  if (!reading.ready || reading.weightGrams <= 0.0f) {
    return 0.0f;
  }
  return reading.weightGrams;
}

int readFoodLevel() {
  if (FOOD_MAX_GRAMS <= 0.0f) return 0;
  float grams = readFoodGrams();
  int pct = static_cast<int>((grams / FOOD_MAX_GRAMS) * 100.0f);
  return constrain(pct, 0, 100);
}

int readWaterLevel() {
  // Digital S pin on GPIO 33: HIGH = water detected at sensor level, LOW = not detected
  return (digitalRead(WATER_SENSOR_PIN) == HIGH) ? 100 : 0;
}

float readScaled25VVoltage() {
  int raw = analogRead(VOLTAGE_25V_PIN);
  float pinVolts = (static_cast<float>(raw) / 4095.0f) * ADC_MAX_VOLTS;
  return pinVolts * V25_DIVIDER_SCALE;
}

float readSolarVoltage() {
  if (ina219Ready) {
    float busV = ina219.getBusVoltage_V();
    if (busV > 0.1f) return busV;
  }
  return 0.0f;
}

float readBatteryPercentage() {
  float volts = readScaled25VVoltage();
  float pct = ((volts - BATT_MIN_VOLTS) / (BATT_MAX_VOLTS - BATT_MIN_VOLTS)) * 100.0f;
  return constrain(pct, 0.0f, 100.0f);
}

bool readMotionEvent() {
  return digitalRead(CAM_TRIGGER_PIN) == HIGH;
}

void printSensorDiagnostics() {
  const WeightReading foodReading = foodScale.readNonBlocking(1);
  const int waterPinState = digitalRead(WATER_SENSOR_PIN);
  const int batteryAdc = analogRead(VOLTAGE_25V_PIN);
  const float batteryVoltage =
      (static_cast<float>(batteryAdc) / 4095.0f) * ADC_MAX_VOLTS * V25_DIVIDER_SCALE;
  const float batteryPct = constrain(
      ((batteryVoltage - BATT_MIN_VOLTS) / (BATT_MAX_VOLTS - BATT_MIN_VOLTS)) * 100.0f,
      0.0f,
      100.0f);

  Serial.printf(
      "[SENSORS] INA219=%s solar=%.2fV | HX711 ready=%s raw=%ld weight=%.1fg | "
      "Water GPIO33=%d level=%d%% | Battery GPIO34 ADC=%d voltage=%.2fV level=%.1f%%\n",
      ina219Ready ? "OK" : "NOT FOUND",
      readSolarVoltage(),
      foodReading.ready ? "YES" : "NO",
      foodReading.rawAverage,
      foodReading.weightGrams,
      waterPinState,
      waterPinState == HIGH ? 100 : 0,
      batteryAdc,
      batteryVoltage,
      batteryPct);
}

bool runDispenseFood(int grams) {
  int safeGrams = (grams > 0) ? grams : 50;
  Serial.printf("[ACTUATOR] Dispensing food via servo (~%d g requested)\n", safeGrams);
  feederServo.write(SERVO_OPEN_ANGLE);
  delay(SERVO_DISPENSE_HOLD_MS);
  feederServo.write(SERVO_CLOSED_ANGLE);
  return true;
}

bool runDispenseWater(int mlOrAmount) {
  Serial.printf("[ACTUATOR] Water dispense requested (%d), no pump/valve hardware installed.\n", mlOrAmount);
  return false;
}

bool beginApiRequest(
    HTTPClient& http,
    const String& url,
    NetworkClientSecure& secureClient,
    WiFiClient& localClient) {
  if (url.startsWith("https://")) {
    secureClient.setInsecure();
    return http.begin(secureClient, url);
  }
  if (url.startsWith("http://")) {
    return http.begin(localClient, url);
  }
  Serial.println("[API] API_BASE must use http:// or https://.");
  return false;
}

void stepWiFiStateMachine() {
  wl_status_t st = WiFi.status();
  if (st == WL_CONNECTED) {
    if (wifiConnecting) {
      wifiConnecting = false;
      Serial.printf("\n[WiFi] Connected! IP: %s (RSSI: %d dBm)\n",
                    WiFi.localIP().toString().c_str(), WiFi.RSSI());
    }
    return;
  }

  unsigned long now = millis();

  if (wifiConnecting) {
    if (now - wifiConnectStartMs >= WIFI_ATTEMPT_TIMEOUT_MS) {
      Serial.printf("\n[WiFi] Attempt timed out (status=%d). Disconnecting cleanly...\n", (int)st);
      WiFi.disconnect(true, true);
      delay(200);
      wifiConnecting = false;
      lastWiFiCheckMs = now;
    }
    return;
  }

  if (lastWiFiCheckMs == 0 || (now - lastWiFiCheckMs >= WIFI_RETRY_BACKOFF_MS)) {
    lastWiFiCheckMs = now;
    WiFi.disconnect(true, true);
    delay(200);
    Serial.printf("[WiFi] Starting connection to '%s'...\n", WIFI_SSID);
    WiFi.begin(WIFI_SSID, WIFI_PASS);
    wifiConnecting = true;
    wifiConnectStartMs = now;
  }
}

void sendTelemetryReading() {
  if (WiFi.status() != WL_CONNECTED) return;

  printSensorDiagnostics();

  JsonDocument doc;
  doc["stationId"]         = STATION_ID;
  doc["foodLevel"]         = readFoodLevel();
  doc["waterLevel"]        = readWaterLevel();
  doc["solarVoltage"]      = serialized(String(readSolarVoltage(), 2));
  doc["batteryPercentage"] = serialized(String(readBatteryPercentage(), 1));
  doc["motionEvent"]       = readMotionEvent();

  String payload;
  serializeJson(doc, payload);

  NetworkClientSecure secureClient;
  WiFiClient localClient;
  HTTPClient http;
  String url = String(API_BASE) + "/api/readings";
  if (!beginApiRequest(http, url, secureClient, localClient)) {
    Serial.println("[TELEMETRY] http.begin() failed.");
    return;
  }

  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);

  int httpCode = http.POST(payload);
  String responseBody = http.getString();
  Serial.printf("[TELEMETRY] POST /api/readings -> %d | %s\n", httpCode, responseBody.c_str());

  http.end();
}

void ackCommand(const char* cmdId, const char* status, int gramsDispensed = -1) {
  if (WiFi.status() != WL_CONNECTED || cmdId == nullptr || strlen(cmdId) == 0) return;

  JsonDocument ackDoc;
  ackDoc["status"] = status;
  if (gramsDispensed >= 0) {
    ackDoc["gramsDispensed"] = gramsDispensed;
  }

  String ackPayload;
  serializeJson(ackDoc, ackPayload);

  NetworkClientSecure secureClient;
  WiFiClient localClient;
  HTTPClient http;
  String url = String(API_BASE) + "/api/stations/" + STATION_ID + "/commands/" + cmdId + "/ack";
  if (!beginApiRequest(http, url, secureClient, localClient)) return;

  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);

  int httpCode = http.POST(ackPayload);
  String responseBody = http.getString();
  Serial.printf("[ACK] cmd=%s status=%s -> %d | %s\n", cmdId, status, httpCode, responseBody.c_str());

  http.end();
}

void pollAndExecuteCommands() {
  if (WiFi.status() != WL_CONNECTED) return;

  NetworkClientSecure secureClient;
  WiFiClient localClient;
  HTTPClient http;
  String url = String(API_BASE) + "/api/stations/" + STATION_ID + "/commands/pending";
  if (!beginApiRequest(http, url, secureClient, localClient)) return;

  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);

  int httpCode = http.GET();
  if (httpCode != 200) {
    if (httpCode != 204) {
      Serial.printf("[CMD] GET pending -> %d\n", httpCode);
    }
    http.end();
    return;
  }

  String body = http.getString();
  http.end();

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, body);
  if (err) {
    Serial.printf("[CMD] JSON parse error: %s\n", err.c_str());
    return;
  }

  JsonArray commands;
  if (doc.is<JsonArray>()) {
    commands = doc.as<JsonArray>();
  } else if (doc["commands"].is<JsonArray>()) {
    commands = doc["commands"].as<JsonArray>();
  } else {
    return;
  }

  for (JsonObject cmd : commands) {
    const char* cmdId = cmd["id"] | cmd["commandId"] | "";
    const char* type  = cmd["type"] | cmd["action"] | "";
    int amount = cmd["grams"] | cmd["amount"] | cmd["quantity"] | 50;

    bool ok = false;
    if (strcmp(type, "feed") == 0 || strcmp(type, "dispense_food") == 0 || strcmp(type, "food") == 0) {
      ok = runDispenseFood(amount);
      ackCommand(cmdId, ok ? "executed" : "failed", ok ? amount : -1);
    } else if (strcmp(type, "water") == 0 || strcmp(type, "dispense_water") == 0) {
      ok = runDispenseWater(amount);
      ackCommand(cmdId, ok ? "executed" : "failed");
    } else {
      Serial.printf("[CMD] Unknown command type '%s' for id '%s'\n", type, cmdId);
      ackCommand(cmdId, "failed");
    }
  }
}

void handleCatDetectionPin(unsigned long now) {
  bool pinHigh = readMotionEvent();
  if (pinHigh && !lastCamPinState) {
    if (lastCatTriggerMs == 0 || (now - lastCatTriggerMs >= CAT_TRIGGER_COOLDOWN_MS)) {
      lastCatTriggerMs = now;
      Serial.println("[CAM] Cat detection signal received -> dispensing once.");
      runDispenseFood(50);
    } else {
      Serial.println("[CAM] Cat detection signal ignored (cooldown active).");
    }
  }
  lastCamPinState = pinHigh;
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n[STRAY SAFE] Booting station-01 direct ESP32 firmware...");

  pinMode(VOLTAGE_25V_PIN, INPUT);
  pinMode(WATER_SENSOR_PIN, INPUT);
  pinMode(CAM_TRIGGER_PIN, INPUT_PULLDOWN);

  Wire.begin(INA219_SDA_PIN, INA219_SCL_PIN);
  ina219Ready = ina219.begin();
  if (!ina219Ready) {
    Serial.println("[WARN] INA219 not detected. Check SDA/SCL/VCC/GND.");
  }

  foodScale.begin(true);

  feederServo.setPeriodHertz(50);
  feederServo.attach(SERVO_PIN, 500, 2400);
  feederServo.write(SERVO_CLOSED_ANGLE);

  WiFi.mode(WIFI_STA);
  stepWiFiStateMachine();
}

void loop() {
  stepWiFiStateMachine();

  unsigned long now = millis();
  handleCatDetectionPin(now);

  if (WiFi.status() == WL_CONNECTED) {
    if (lastTelemetryMs == 0 || (now - lastTelemetryMs >= TELEMETRY_INTERVAL_MS)) {
      lastTelemetryMs = now;
      sendTelemetryReading();
    }

    if (lastCommandPollMs == 0 || (now - lastCommandPollMs >= COMMAND_POLL_INTERVAL_MS)) {
      lastCommandPollMs = now;
      pollAndExecuteCommands();
    }
  }

  delay(25);
}