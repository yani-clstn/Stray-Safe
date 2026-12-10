"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Clock, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { api, type Reading } from "@/lib/api";

const TELEMETRY_REFRESH_MS = 15_000;
const COMMAND_POLL_MS = 3_000;
const COMMAND_STATUS_TIMEOUT_MS = 125_000;

type PortionOption = 50 | 100 | 150;
type FeedbackKind = "success" | "error" | "pending";
type StatusFeedback = { message: string; kind: FeedbackKind };
type CommandPoll = { id: string; startedAt: number; grams: number };

function getErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "An unexpected request error occurred.";
  try {
    const body = JSON.parse(error.message) as { error?: unknown; message?: unknown };
    if (typeof body.error === "string") return body.error;
    if (typeof body.message === "string") return body.message;
  } catch {
    // The response may not contain JSON.
  }
  return error.message;
}

function parseSettingNumber(value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatTelemetryAge(reading: Reading | null, now: number): string {
  if (!reading) return "No telemetry received yet.";
  const recordedAt = Date.parse(reading.recordedAt);
  if (!Number.isFinite(recordedAt)) return "Last-seen time is unavailable.";

  const seconds = Math.max(0, Math.floor((now - recordedAt) / 1000));
  const age =
    seconds < 60
      ? `${seconds}s ago`
      : seconds < 3600
        ? `${Math.floor(seconds / 60)}m ago`
        : `${Math.floor(seconds / 3600)}h ago`;
  return `Last telemetry ${age} (${new Date(recordedAt).toLocaleTimeString()})`;
}

export default function AdminTelemetryControlsPage() {
  const [stationId, setStationId] = useState<string | null>(null);
  // Manual Hardware Overrides
  const [selectedPortion, setSelectedPortion] = useState<PortionOption>(150);
  const [dispensingFood, setDispensingFood] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [settingsReady, setSettingsReady] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [savingMaintenance, setSavingMaintenance] = useState(false);
  const [commandPoll, setCommandPoll] = useState<CommandPoll | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<StatusFeedback | null>(null);

  // Thresholds & Restock
  const [foodThreshold, setFoodThreshold] = useState(25);
  const [waterThreshold, setWaterThreshold] = useState(45);
  const [savingThresholds, setSavingThresholds] = useState(false);

  // Physical Restock Log
  const [restockGrams, setRestockGrams] = useState("");
  const [updatingStock, setUpdatingStock] = useState(false);

  // Latest station telemetry and freshness
  const [stationReading, setStationReading] = useState<Reading | null>(null);
  const [stationError, setStationError] = useState<string | null>(null);
  const [stationLoading, setStationLoading] = useState(true);
  const [clock, setClock] = useState(() => Date.now());
  const readingAgeMs = stationReading
    ? Math.max(0, clock - Date.parse(stationReading.recordedAt))
    : Number.POSITIVE_INFINITY;
  const stationOnline =
    stationReading?.status === "online" && readingAgeMs <= 10 * 60 * 1000;

  const notify = useCallback((message: string, kind: FeedbackKind = "success") => {
    setStatusFeedback({ message, kind });
    if (kind !== "pending") {
      window.setTimeout(() => {
        setStatusFeedback((prev) => (prev?.message === message ? null : prev));
      }, 5000);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api.admin.settings()
      .then((settings) => {
        if (!active) return;
        setFoodThreshold(parseSettingNumber(settings.lowFoodThreshold, 25));
        setWaterThreshold(parseSettingNumber(settings.lowWaterThreshold, 45));
        setMaintenanceMode(settings.maintenanceMode === "true");
        setSettingsError(null);
      })
      .catch((error: unknown) => {
        if (active) setSettingsError(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setSettingsReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    api.stations.list()
      .then((stations) => {
        if (!active) return;
        const primaryStation = stations[0];
        if (!primaryStation) {
          setStationError("No station is registered.");
          setStationLoading(false);
          return;
        }
        setStationId(primaryStation.id);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setStationError(getErrorMessage(error));
        setStationLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!stationId) return;
    let active = true;
    let inFlight = false;

    const loadLatestReading = async () => {
      if (inFlight) return;
      inFlight = true;
      try {
        const reading = await api.readings.latest(stationId);
        if (active) {
          setStationReading(reading);
          setStationError(null);
        }
      } catch (error) {
        if (active) {
          const message = getErrorMessage(error);
          if (message.toLowerCase().includes("no reading available")) {
            setStationReading(null);
            setStationError(null);
          } else {
            setStationError(message);
          }
        }
      } finally {
        inFlight = false;
        if (active) {
          setStationLoading(false);
          setClock(Date.now());
        }
      }
    };

    void loadLatestReading();
    const intervalId = window.setInterval(
      () => void loadLatestReading(),
      TELEMETRY_REFRESH_MS,
    );
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, [stationId]);

  useEffect(() => {
    if (!commandPoll || !stationId) return;
    let active = true;
    let timeoutId: number | undefined;

    const checkCommand = async () => {
      try {
        const commands = await api.admin.commands(stationId);
        if (!active) return;
        const command = commands.find((item) => item.id === commandPoll.id);
        if (!command) {
          throw new Error("The queued command was not found in station command history.");
        }

        if (command.status !== "pending") {
          if (command.status === "executed") {
            notify(`Station executed the ${commandPoll.grams}g food command.`, "success");
          } else {
            notify(
              `Station ${command.status} the food command${command.error ? `: ${command.error}` : "."}`,
              "error",
            );
          }
          setCommandPoll(null);
          return;
        }

        if (Date.now() - commandPoll.startedAt >= COMMAND_STATUS_TIMEOUT_MS) {
          notify("The command is still pending; no final station acknowledgement was received.", "error");
          setCommandPoll(null);
          return;
        }

        timeoutId = window.setTimeout(() => void checkCommand(), COMMAND_POLL_MS);
      } catch (error) {
        if (!active) return;
        notify(`Unable to check command status: ${getErrorMessage(error)}`, "error");
        setCommandPoll(null);
      }
    };

    void checkCommand();
    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [commandPoll, notify, stationId]);

  async function handleDispenseNow() {
    if (!stationId) {
      notify("No station is available for dispensing.", "error");
      return;
    }
    if (!settingsReady || settingsError) {
      notify("Cannot dispense until station settings are loaded successfully.", "error");
      return;
    }
    if (maintenanceMode) {
      notify("Maintenance Mode is active. Disable it before dispensing food.", "error");
      return;
    }
    setDispensingFood(true);
    try {
      const command = await api.admin.command(stationId, "food", selectedPortion);
      setCommandPoll({ id: command.id, startedAt: Date.now(), grams: selectedPortion });
      notify(`Queued ${selectedPortion}g food command. Waiting for station acknowledgement.`, "pending");
    } catch (error) {
      notify(`Could not queue food command: ${getErrorMessage(error)}`, "error");
    } finally {
      setDispensingFood(false);
    }
  }

  async function handleToggleMaintenance(checked: boolean) {
    if (!settingsReady || settingsError) {
      notify("Cannot change maintenance mode until station settings are loaded.", "error");
      return;
    }
    const previousValue = maintenanceMode;
    setMaintenanceMode(checked);
    setSavingMaintenance(true);
    try {
      await api.admin.updateSettings({ maintenanceMode: String(checked) });
      notify(checked ? "Maintenance Mode enabled." : "Maintenance Mode disabled.", "success");
    } catch (error) {
      setMaintenanceMode(previousValue);
      notify(`Could not save maintenance mode: ${getErrorMessage(error)}`, "error");
    } finally {
      setSavingMaintenance(false);
    }
  }

  async function handleSaveThreshold(key: "lowFoodThreshold" | "lowWaterThreshold", val: number) {
    if (!settingsReady || settingsError) {
      notify("Cannot save alert thresholds until station settings are loaded.", "error");
      return;
    }
    setSavingThresholds(true);
    try {
      await api.admin.updateSettings({ [key]: String(val) });
      notify("Alert threshold saved.", "success");
    } catch (error) {
      notify(`Could not save alert threshold: ${getErrorMessage(error)}`, "error");
    } finally {
      setSavingThresholds(false);
    }
  }

  async function handleUpdateStock(e: React.FormEvent) {
    e.preventDefault();
    if (!stationId) {
      notify("No station is available for logging a restock.", "error");
      return;
    }
    const numericGrams = Number(restockGrams);
    if (!numericGrams || numericGrams <= 0) {
      notify("Enter a valid restock amount in grams (e.g., 1000).");
      return;
    }
    if (!Number.isInteger(numericGrams)) {
      notify("Enter the restock amount as a whole number of grams.", "error");
      return;
    }

    setUpdatingStock(true);
    try {
      await api.admin.restock(stationId, numericGrams);
      setRestockGrams("");
      notify(
        `Logged +${numericGrams}g physical restock. The live level will update from the load cell.`,
        "success",
      );
    } catch (error) {
      notify(`Could not log physical restock: ${getErrorMessage(error)}`, "error");
    } finally {
      setUpdatingStock(false);
    }
  }

  const staleSuffix = stationReading && !stationOnline ? " (last reading)" : "";
  const diagnosticValue = (value: string) =>
    stationReading ? `${value}${staleSuffix}` : stationLoading ? "Checking..." : "No reading";
  const diagnosticItems: {
    label: string;
    value: string;
    state: "live" | "stale" | "unavailable" | "info";
  }[] = [
    {
      label: "ESP32 station connection",
      value: stationReading
        ? stationOnline
          ? "Online"
          : "Offline"
        : stationLoading
          ? "Checking..."
          : "No telemetry",
      state: stationOnline ? "live" : stationReading ? "stale" : "unavailable",
    },
    {
      label: "HX711 Load Cell (GPIO 25/26)",
      value: diagnosticValue(stationReading ? `${stationReading.foodLevel}% food level` : ""),
      state: stationOnline ? "live" : stationReading ? "stale" : "unavailable",
    },
    {
      label: "Water Level Sensor (GPIO 33)",
      value: diagnosticValue(
        stationReading
          ? stationReading.waterLevel >= 50
            ? "Water detected"
            : "No water detected"
          : "",
      ),
      state: stationOnline ? "live" : stationReading ? "stale" : "unavailable",
    },
    {
      label: "Camera Trigger (GPIO 32)",
      value: diagnosticValue(
        stationReading
          ? stationReading.motionEvent
            ? "Triggered"
            : "Idle"
          : "",
      ),
      state: stationOnline ? "live" : stationReading ? "stale" : "unavailable",
    },
    {
      label: "INA219 Solar / 25V Battery Monitor",
      value: diagnosticValue(
        stationReading
          ? `${stationReading.solarVoltage?.toFixed(2) ?? "—"} V solar · ${stationReading.batteryPercentage?.toFixed(1) ?? "—"}% battery`
          : "",
      ),
      state: stationOnline ? "live" : stationReading ? "stale" : "unavailable",
    },
    {
      label: "MG996R Feeder Servo (GPIO 27)",
      value: stationOnline
        ? "No actuator feedback reported"
        : "Actuator state unavailable while station is offline",
      state: "info",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-2xl font-regular tracking-tight text-[#243024]">
            Telemetry Controls
          </h1>
          <p className="mt-1 text-sm text-[#4F5E4F]">
            Manage manual station overrides, sensor health, and restock thresholds.
          </p>
        </div>

        {statusFeedback && (
          <div
            role={statusFeedback.kind === "error" ? "alert" : "status"}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold ${
              statusFeedback.kind === "error"
                ? "border-red-300 bg-red-50 text-red-800"
                : statusFeedback.kind === "pending"
                  ? "border-[#756BAA]/30 bg-[#C0AAEA]/25 text-[#243024]"
                  : "border-[#608460]/30 bg-[#C2D198]/40 text-[#243024]"
            }`}
          >
            {statusFeedback.kind === "error" ? (
              <AlertCircle className="h-3.5 w-3.5 text-red-700" />
            ) : statusFeedback.kind === "pending" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#756BAA]" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#608460]" />
            )}
            <span>{statusFeedback.message}</span>
          </div>
        )}
      </div>

      {/* Top Row: Manual Hardware Overrides + Live Sensor & Actuator Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Manual Hardware Overrides */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-[#243024]" />
              <h2 className="font-bold text-base text-[#243024]">
                Manual Hardware Overrides
              </h2>
            </div>

            <span
              className={`px-4 py-1 rounded-full text-[11px] font-bold tracking-wider uppercase text-[#FFFFEA] ${
                stationOnline ? "bg-[#608460]" : "bg-[#756BAA]"
              }`}
            >
              {stationOnline ? "ONLINE" : stationReading ? "OFFLINE" : stationLoading ? "CHECKING" : "NO DATA"}
            </span>
          </div>

          {/* Dispense Portion Selector & Trigger */}
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-[#756BAA]">Dispense Portion</p>
            <div className="flex flex-wrap items-center gap-2.5">
              {([50, 100, 150] as PortionOption[]).map((portion) => {
                const active = selectedPortion === portion;
                return (
                  <button
                    key={portion}
                    type="button"
                    onClick={() => setSelectedPortion(portion)}
                    disabled={dispensingFood || commandPoll !== null}
                    className={`h-10 min-w-[58px] px-3.5 rounded-xl text-xs font-bold border transition ${
                      active
                        ? "bg-[#756BAA] text-[#FFFFEA] border-[#756BAA] shadow-sm"
                        : "bg-white text-[#243024] border-[#756BAA]/25 hover:bg-[#C0AAEA]/20"
                    }`}
                  >
                    {portion}g
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleDispenseNow}
                disabled={
                  dispensingFood ||
                  commandPoll !== null ||
                  !settingsReady ||
                  settingsError !== null ||
                  maintenanceMode
                }
                className="h-10 px-5 rounded-xl bg-[#608460] text-[#FFFFEA] text-xs font-bold shadow-sm hover:bg-[#608460]/90 disabled:cursor-not-allowed disabled:opacity-60 transition inline-flex items-center gap-1.5"
              >
                {(dispensingFood || commandPoll !== null) && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                <span>{commandPoll ? "Waiting for station..." : "Dispense Now"}</span>
              </button>
            </div>
            {maintenanceMode && (
              <p className="text-xs font-medium text-[#756BAA]">
                Dispensing is blocked while Maintenance Mode is enabled.
              </p>
            )}
          </div>

          {/* Maintenance Mode Toggle */}
          <div className="pt-2 border-t border-[#756BAA]/15 flex items-center justify-center">
            <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-medium text-[#243024]">
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => handleToggleMaintenance(e.target.checked)}
                disabled={!settingsReady || settingsError !== null || savingMaintenance || commandPoll !== null}
                className="h-4 w-4 rounded accent-[#608460]"
              />
              <span>
                {savingMaintenance
                  ? "Saving Maintenance Mode..."
                  : "Maintenance Mode (Pause Dispensing)"}
              </span>
            </label>
          </div>
          {settingsError && (
            <p role="alert" className="text-xs text-red-700">
              Could not load station settings: {settingsError}
            </p>
          )}
        </section>

        {/* Card 2: Live Sensor & Actuator Diagnostics */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm">
          <h2 className="font-bold text-base text-[#243024] mb-4">
            Live Sensor &amp; Actuator Diagnostics
          </h2>
          <p className="mb-4 text-xs text-[#4F5E4F]">
            {formatTelemetryAge(stationReading, clock)}
          </p>
          {stationError && (
            <p role="alert" className="mb-3 text-xs text-red-700">
              Could not refresh station telemetry: {stationError}
            </p>
          )}

          <ul className="space-y-3">
            {diagnosticItems.map((item) => (
              <li
                key={item.label}
                className="flex items-center gap-3 text-sm text-[#243024]"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                    item.state === "live"
                      ? "bg-[#608460]"
                      : item.state === "info"
                        ? "bg-[#4F5E4F]/60"
                        : "bg-[#756BAA]"
                  }`}
                />
                <span>
                  <strong className="font-semibold">{item.label}:</strong> {item.value}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Bottom Row: Alert Thresholds + Physical Restock Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 3: Alert Thresholds */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#243024]">
              Alert Thresholds
            </h2>
            {savingThresholds && (
              <span className="text-[11px] font-medium text-[#4F5E4F]">Saving...</span>
            )}
          </div>
          <p className="-mt-3 text-xs text-[#4F5E4F]">
            Alerts are created when readings fall below these levels.
          </p>

          {/* Food Alert Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#756BAA]">
              <label htmlFor="food-threshold-slider">
                Food Alert Threshold ({foodThreshold}%)
              </label>
            </div>
            <div className="relative h-4 w-full rounded-full bg-[#C0AAEA]/30 overflow-hidden flex items-center">
              <div
                className="h-full bg-[#608460] rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, foodThreshold))}%` }}
              />
              <input
                id="food-threshold-slider"
                type="range"
                min={5}
                max={80}
                value={foodThreshold}
                onChange={(e) => setFoodThreshold(Number(e.target.value))}
                onPointerUp={() => handleSaveThreshold("lowFoodThreshold", foodThreshold)}
                onKeyUp={() => handleSaveThreshold("lowFoodThreshold", foodThreshold)}
                disabled={!settingsReady || settingsError !== null || savingThresholds}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Low Water Alert Threshold */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#756BAA]">
              <label htmlFor="water-threshold-slider">
                Low Water Alert Threshold ({waterThreshold}%)
              </label>
            </div>
            <div className="relative h-4 w-full rounded-full bg-[#C0AAEA]/30 overflow-hidden flex items-center">
              <div
                className="h-full bg-[#756BAA] rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, waterThreshold))}%` }}
              />
              <input
                id="water-threshold-slider"
                type="range"
                min={10}
                max={90}
                value={waterThreshold}
                onChange={(e) => setWaterThreshold(Number(e.target.value))}
                onPointerUp={() => handleSaveThreshold("lowWaterThreshold", waterThreshold)}
                onKeyUp={() => handleSaveThreshold("lowWaterThreshold", waterThreshold)}
                disabled={!settingsReady || settingsError !== null || savingThresholds}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Card 4: Log Physical Restock */}
        <section className="rounded-3xl bg-[#FFFFEA] border border-[#756BAA]/20 p-6 shadow-sm flex flex-col justify-between">
          <h2 className="font-bold text-base text-[#243024] mb-4">
            Log Physical Restock
          </h2>
          <p className="-mt-3 mb-4 text-xs text-[#4F5E4F]">
            Records the restock; the live food level still comes from the load cell.
          </p>

          <form onSubmit={handleUpdateStock} className="flex flex-wrap items-center gap-3 my-auto">
            <input
              type="number"
              min={1}
              step={1}
              value={restockGrams}
              onChange={(e) => setRestockGrams(e.target.value)}
              placeholder="Grams (e.g. 1000)"
              aria-label="Physical restock amount in grams"
              className="flex-1 min-w-[160px] h-10 px-4 rounded-xl border border-[#756BAA]/30 bg-white text-sm text-[#243024] placeholder:text-[#4F5E4F]/70 focus:outline-none focus:ring-2 focus:ring-[#C0AAEA]"
            />

            <button
              type="submit"
              disabled={updatingStock}
              className="h-10 px-5 rounded-xl bg-[#608460] text-[#FFFFEA] text-xs font-bold shadow-sm hover:bg-[#608460]/90 disabled:opacity-60 transition inline-flex items-center gap-1.5"
            >
              {updatingStock && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Update Stock</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}