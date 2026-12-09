#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "power_sensors.h"

const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASS = "YOUR_WIFI_PASSWORD";

const char* API_BASE = "http://10.137.167.93:3000";
const char* STATION_ID = "station-02";
const char* STATION_API_KEY = "straysafe_station_02_secret_key_2026";

// Optional: set explicit ESP32-S3 I2C pins if not using default Wire pins, or leave -1
const int I2C_SDA_PIN = -1;
const int I2C_SCL_PIN = -1;

const unsigned long TELEMETRY_INTERVAL_MS = 15000; // 15 seconds
const unsigned long COMMAND_POLL_INTERVAL_MS = 4000; // 4 seconds

unsigned long lastTelemetryMs = 0;
unsigned long lastCommandPollMs = 0;

// Replace these with real sensor reads once pins are confirmed
int readFoodLevel() { return 85; }
int readWaterLevel() { return 78; }
float readSolarVoltage() { return readSolarVoltageV(); }
float readBatteryPercentage() { return getBatteryPercentage(); }
bool readMotionEvent() { return false; }

bool runDispenseFood(int grams) {
  Serial.printf("[ACTUATOR] Dispensing food: %d g\n", grams);
  // TODO: Drive your servo or auger motor for the configured duration/grams
  delay(800);
  return true;
}

bool runDispenseWater(int mlOrAmount) {
  Serial.printf("[ACTUATOR] Dispensing water: %d\n", mlOrAmount);
  // TODO: Drive your water pump relay/MOSFET safely
  delay(800);
  return true;
}

void ensureWiFiConnected() {
  if (WiFi.status() == WL_CONNECTED) return;

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.printf("[WiFi] Connecting to %s", WIFI_SSID);

  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 20000) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("[WiFi] Connected! IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("[WiFi] Connection timed out; will retry.");
  }
}

void sendTelemetryReading() {
  if (WiFi.status() != WL_CONNECTED) return;

  printPowerDiagnostics();

  JsonDocument doc;
  doc["stationId"] = STATION_ID;
  doc["foodLevel"] = readFoodLevel();
  doc["waterLevel"] = readWaterLevel();
  doc["solarVoltage"] = serialized(String(readSolarVoltage(), 1));
  doc["batteryPercentage"] = serialized(String(readBatteryPercentage(), 1));
  doc["motionEvent"] = readMotionEvent();

  String payload;
  serializeJson(doc, payload);

  HTTPClient http;
  String url = String(API_BASE) + "/api/readings";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);

  int httpCode = http.POST(payload);
  String responseBody = http.getString();
  Serial.printf("[TELEMETRY] POST /api/readings -> %d | %s\n", httpCode, responseBody.c_str());

  http.end();
}

void ackCommand(const char* cmdId, const char* status) {
  if (WiFi.status() != WL_CONNECTED || cmdId == nullptr || strlen(cmdId) == 0) return;

  JsonDocument ackDoc;
  ackDoc["status"] = status; // "executed" or "failed"

  String ackPayload;
  serializeJson(ackDoc, ackPayload);

  HTTPClient http;
  String url = String(API_BASE) + "/api/stations/" + STATION_ID + "/commands/" + cmdId + "/ack";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);

  int httpCode = http.POST(ackPayload);
  String responseBody = http.getString();
  Serial.printf("[ACK] cmd=%s status=%s -> %d | %s\n", cmdId, status, httpCode, responseBody.c_str());

  http.end();
}

void pollAndExecuteCommands() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  String url = String(API_BASE) + "/api/stations/" + STATION_ID + "/commands/pending";
  http.begin(url);
  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);

  int httpCode = http.GET();
  if (httpCode != 200) {
    Serial.printf("[CMD] GET pending -> %d\n", httpCode);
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

  // Handles either a top-level array [...] or an object { "commands": [...] }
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
    const char* type = cmd["type"] | cmd["action"] | "";
    int amount = cmd["grams"] | cmd["amount"] | cmd["quantity"] | 50;

    bool ok = false;
    if (strcmp(type, "feed") == 0 || strcmp(type, "dispense_food") == 0 || strcmp(type, "food") == 0) {
      ok = runDispenseFood(amount);
    } else if (strcmp(type, "water") == 0 || strcmp(type, "dispense_water") == 0) {
      ok = runDispenseWater(amount);
    } else {
      Serial.printf("[CMD] Unknown command type '%s' for id '%s'\n", type, cmdId);
    }

    ackCommand(cmdId, ok ? "executed" : "failed");
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n[STRAY SAFE] Booting station-02 firmware...");

  initPowerSensors(I2C_SDA_PIN, I2C_SCL_PIN);

  ensureWiFiConnected();
  sendTelemetryReading();
  pollAndExecuteCommands();
  lastTelemetryMs = millis();
  lastCommandPollMs = millis();
}

void loop() {
  ensureWiFiConnected();

  unsigned long now = millis();
  if (now - lastTelemetryMs >= TELEMETRY_INTERVAL_MS) {
    lastTelemetryMs = now;
    sendTelemetryReading();
  }

  if (now - lastCommandPollMs >= COMMAND_POLL_INTERVAL_MS) {
    lastCommandPollMs = now;
    pollAndExecuteCommands();
  }

  delay(50);
}