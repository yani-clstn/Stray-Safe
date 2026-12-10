#include <Arduino.h>
#include <HX711.h>

constexpr uint8_t HX711_DOUT_PIN = 3;
constexpr uint8_t HX711_SCK_PIN = 2;

HX711 scale;

void setup() {
  Serial.begin(115200);
  scale.begin(HX711_DOUT_PIN, HX711_SCK_PIN);

  Serial.println("STRAY SAFE HX711 RAW RESPONSE TEST");
  Serial.println("----------------------------------");
  Serial.println("Raw ADC counts only; calibration is required for weight units.");
}

void loop() {
  if (scale.is_ready()) {
    Serial.print("RAW ADC READING: ");
    Serial.println(scale.read());
  } else {
    Serial.println("HX711 NOT READY");
  }

  delay(500);
}
