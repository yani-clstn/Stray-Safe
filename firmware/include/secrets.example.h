#pragma once

static constexpr const char* WIFI_SSID       = "YOUR_WIFI_SSID";
static constexpr const char* WIFI_PASS       = "YOUR_WIFI_PASSWORD";
// Deployed Vercel app/API origin (omit a trailing slash).
static constexpr const char* API_BASE        = "https://stray-safe-telemetry.vercel.app";
// For local testing, use the computer's LAN IP, not localhost:
// static constexpr const char* API_BASE     = "http://192.168.1.100:3000";
static constexpr const char* STATION_ID      = "station-01";
static constexpr const char* STATION_API_KEY = "YOUR_STATION_API_KEY";