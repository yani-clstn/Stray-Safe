#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include "esp_camera.h"
#include "secrets.h"

// Define CIRCUITDIGEST_API_KEY in secrets.h; fallback avoids compile error if missing.
#ifndef CIRCUITDIGEST_API_KEY
#define CIRCUITDIGEST_API_KEY "YOUR_CIRCUITDIGEST_API_KEY"
#endif

// --- CircuitDigest Config ---
const char* serverName = "www.circuitdigest.cloud";
const char* serverPath = "/api/v1/object-detection/detect";
const int   serverPort = 443;
const char* classes    = "[\"cat\"]";
const char* confidence = "0.5";

// --- Detection & Cooldown Settings ---
constexpr float         CAT_MIN_CONFIDENCE       = 0.50f;
constexpr unsigned long CAPTURE_INTERVAL_MS      = 5000;
constexpr unsigned long CAT_DISPENSE_COOLDOWN_MS = 30000;
constexpr unsigned long WIFI_RETRY_INTERVAL_MS   = 5000;
constexpr int           DISPENSE_GRAMS           = 50;

// --- Hardware pulse to the feeder ESP32 (GPIO13; do not use microSD) ---
constexpr int MAIN_ESP32_PULSE_PIN = 13;

// --- AI-Thinker ESP32-CAM Pin Map ---
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM      0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM        5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

WiFiClientSecure client;
bool cameraReady          = false;
unsigned long lastCaptureMs     = 0;
unsigned long lastCatDispenseMs = 0;
unsigned long lastWifiRetryMs   = 0;

bool initCamera() {
  camera_config_t config = {};
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer   = LEDC_TIMER_0;
  config.pin_d0       = Y2_GPIO_NUM;
  config.pin_d1       = Y3_GPIO_NUM;
  config.pin_d2       = Y4_GPIO_NUM;
  config.pin_d3       = Y5_GPIO_NUM;
  config.pin_d4       = Y6_GPIO_NUM;
  config.pin_d5       = Y7_GPIO_NUM;
  config.pin_d6       = Y8_GPIO_NUM;
  config.pin_d7       = Y9_GPIO_NUM;
  config.pin_xclk     = XCLK_GPIO_NUM;
  config.pin_pclk     = PCLK_GPIO_NUM;
  config.pin_vsync    = VSYNC_GPIO_NUM;
  config.pin_href     = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn     = PWDN_GPIO_NUM;
  config.pin_reset    = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size   = FRAMESIZE_VGA;
  config.jpeg_quality = 12;
  config.fb_count     = 1;
  config.grab_mode    = CAMERA_GRAB_WHEN_EMPTY;

  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("[CAM] Camera init failed: 0x%x\n", err);
    return false;
  }

  sensor_t* s = esp_camera_sensor_get();
  if (s) {
    s->set_brightness(s, 1);
    s->set_contrast(s, 1);
    s->set_saturation(s, 0);
    s->set_whitebal(s, 1);
    s->set_exposure_ctrl(s, 1);
    s->set_gain_ctrl(s, 1);
  }
  Serial.println("[CAM] Camera initialized.");
  return true;
}

void ensureWiFiConnected(unsigned long now) {
  if (WiFi.status() == WL_CONNECTED) return;

  if (lastWifiRetryMs == 0 || (now - lastWifiRetryMs >= WIFI_RETRY_INTERVAL_MS)) {
    lastWifiRetryMs = now;
    Serial.println("[WiFi] Disconnected — attempting reconnect...");
    WiFi.disconnect();
    WiFi.begin(WIFI_SSID, WIFI_PASS);
  }
}

bool uploadCameraFrame(camera_fb_t* fb) {
  if (!fb || WiFi.status() != WL_CONNECTED) return false;

  const String url =
      String(API_BASE) + "/api/stations/" + STATION_ID + "/camera/frame";
  HTTPClient http;
  WiFiClient localClient;
  bool started = false;

  if (url.startsWith("https://")) {
    client.setInsecure();
    started = http.begin(client, url);
  } else if (url.startsWith("http://")) {
    started = http.begin(localClient, url);
  }

  if (!started) {
    Serial.println("[CAM] Could not initialize Stray Safe frame upload.");
    return false;
  }

  http.setTimeout(15000);
  http.addHeader("Content-Type", "image/jpeg");
  http.addHeader("Authorization", String("Bearer ") + STATION_API_KEY);
  const int status = http.POST(fb->buf, fb->len);
  const String response =
      status > 0 ? http.getString() : http.errorToString(status);
  Serial.printf("[CAM] Frame upload -> %d | %s\n", status, response.c_str());
  http.end();
  return status >= 200 && status < 300;
}

String sendImageToAPI(camera_fb_t* fb) {
  client.setInsecure();
  if (!client.connect(serverName, serverPort)) {
    Serial.println("[DETECT] Failed to connect to CircuitDigest API.");
    return "";
  }

  String boundary = "----ESP32Boundary";
  String head = "--" + boundary + "\r\n";
  head += "Content-Disposition: form-data; name=\"imageFile\"; filename=\"photo.jpg\"\r\n";
  head += "Content-Type: image/jpeg\r\n\r\n";

  String classesPart = "\r\n--" + boundary + "\r\n";
  classesPart += "Content-Disposition: form-data; name=\"classes\"\r\n\r\n";
  classesPart += String(classes) + "\r\n";

  String confPart = "--" + boundary + "\r\n";
  confPart += "Content-Disposition: form-data; name=\"confidence\"\r\n\r\n";
  confPart += String(confidence) + "\r\n";

  String tail = "--" + boundary + "--\r\n";

  size_t contentLen = head.length() + fb->len + classesPart.length() + confPart.length() + tail.length();

  client.println("POST " + String(serverPath) + " HTTP/1.1");
  client.println("Host: " + String(serverName));
  client.println("X-API-Key: " + String(CIRCUITDIGEST_API_KEY));
  client.println("Content-Type: multipart/form-data; boundary=" + boundary);
  client.println("Content-Length: " + String(contentLen));
  client.println("Connection: close");
  client.println();

  client.print(head);
  client.write(fb->buf, fb->len);
  client.print(classesPart);
  client.print(confPart);
  client.print(tail);

  unsigned long timeout = millis();
  while (client.available() == 0) {
    if (millis() - timeout > 15000) {
      client.stop();
      return "";
    }
  }

  String response = "";
  while (client.available()) {
    response += (char)client.read();
  }
  client.stop();

  int jsonStart = response.indexOf("\r\n\r\n");
  return (jsonStart != -1) ? response.substring(jsonStart + 4) : response;
}

bool isCatDetected(const String& jsonPayload, float* outConfidence = nullptr) {
  if (jsonPayload.length() == 0) return false;

  JsonDocument doc;
  DeserializationError err = deserializeJson(doc, jsonPayload);
  if (err) {
    Serial.printf("[DETECT] JSON parse error: %s\n", err.c_str());
    return false;
  }

  JsonArray detections = doc["detections"].as<JsonArray>();
  for (JsonObject item : detections) {
    String label = item["class"] | item["label"] | item["name"] | "";
    label.toLowerCase();
    float conf = item["confidence"] | item["score"] | 0.0f;
    if (label == "cat" && conf >= CAT_MIN_CONFIDENCE) {
      if (outConfidence) *outConfidence = conf;
      Serial.printf("[DETECT] Cat confirmed (confidence=%.2f)\n", conf);
      return true;
    }
  }

  Serial.println("[DETECT] No cat above confidence threshold.");
  return false;
}

void triggerDispenseOnce() {
  if (MAIN_ESP32_PULSE_PIN >= 0) {
    digitalWrite(MAIN_ESP32_PULSE_PIN, HIGH);
    delay(200);
    digitalWrite(MAIN_ESP32_PULSE_PIN, LOW);
    Serial.println("[DISPENSE] Sent single trigger pulse to main ESP32.");
  } else {
    Serial.printf("[DISPENSE] Cat verified — queue food command (%d g) via backend/station handler.\n", DISPENSE_GRAMS);
  }
}

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.printf("[CAM] PSRAM detected: %s\n", psramFound() ? "YES" : "NO");
  Serial.printf("[CAM] PSRAM size: %u bytes\n", static_cast<unsigned int>(ESP.getPsramSize()));

  if (MAIN_ESP32_PULSE_PIN >= 0) {
    pinMode(MAIN_ESP32_PULSE_PIN, OUTPUT);
    digitalWrite(MAIN_ESP32_PULSE_PIN, LOW);
  }

  cameraReady = initCamera();

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("[WiFi] Connecting");
  unsigned long startAttempt = millis();
  while (WiFi.status() != WL_CONNECTED && millis() - startAttempt < 20000) {
    delay(500);
    Serial.print(".");
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n[WiFi] Connected: " + WiFi.localIP().toString());
  } else {
    Serial.println("\n[WiFi] Initial connect timed out — will retry in loop.");
  }
}

void loop() {
  unsigned long now = millis();
  ensureWiFiConnected(now);

  if (!cameraReady || WiFi.status() != WL_CONNECTED) {
    delay(200);
    return;
  }

  if (lastCaptureMs == 0 || (now - lastCaptureMs >= CAPTURE_INTERVAL_MS)) {
    lastCaptureMs = now;

    // Flush stale frame buffer before capturing current frame
    camera_fb_t* stale = esp_camera_fb_get();
    if (stale) esp_camera_fb_return(stale);
    delay(150);

    camera_fb_t* fb = esp_camera_fb_get();
    if (!fb) {
      Serial.println("[CAM] Camera capture failed.");
      return;
    }

    uploadCameraFrame(fb);
    String result = sendImageToAPI(fb);
    esp_camera_fb_return(fb);

    float detectedConf = 0.0f;
    if (isCatDetected(result, &detectedConf)) {
      if (lastCatDispenseMs == 0 || (now - lastCatDispenseMs >= CAT_DISPENSE_COOLDOWN_MS)) {
        lastCatDispenseMs = now;
        triggerDispenseOnce();
      } else {
        Serial.println("[DISPENSE] Cooldown active — skipping duplicate cat dispense.");
      }
    }
  }

  delay(50);
}