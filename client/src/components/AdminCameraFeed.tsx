"use client";

import { useEffect, useState, useCallback } from "react";

interface AdminCameraFeedProps {
  stationId?: string;
  refreshIntervalMs?: number;
}

export function AdminCameraFeed({
  stationId = "station-01",
  refreshIntervalMs = 2000,
}: AdminCameraFeedProps) {
  const [frameUrl, setFrameUrl] = useState<string>("");
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [paused, setPaused] = useState<boolean>(false);
  const [offline, setOffline] = useState<boolean>(false);

  const fetchFrame = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/stations/${encodeURIComponent(stationId)}/camera/admin?t=${Date.now()}`,
        {
          cache: "no-store",
          credentials: "include",
        }
      );
      if (!res.ok) {
        throw new Error("Admin camera feed unavailable");
      }

      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);

      setFrameUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return objectUrl;
      });
      setLastUpdated(new Date().toLocaleTimeString());
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, [stationId]);

  useEffect(() => {
    if (paused) return;
    void fetchFrame();
    const timer = setInterval(() => {
      void fetchFrame();
    }, refreshIntervalMs);
    return () => clearInterval(timer);
  }, [paused, refreshIntervalMs, fetchFrame]);

  useEffect(() => {
    return () => {
      if (frameUrl) {
        URL.revokeObjectURL(frameUrl);
      }
    };
  }, [frameUrl]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              offline
                ? "bg-rose-500"
                : paused
                ? "bg-amber-400"
                : "bg-emerald-500 animate-pulse"
            }`}
          />
          <span>Admin Live Camera ({stationId})</span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
          >
            {paused ? "Resume" : "Pause"}
          </button>
          <button
            type="button"
            onClick={() => void fetchFrame()}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {offline || !frameUrl ? (
        <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-slate-500">
          Waiting for live camera frame from {stationId}...
        </div>
      ) : (
        <img
          src={frameUrl}
          alt={`Live admin camera feed for ${stationId}`}
          className="aspect-video w-full rounded-xl object-cover bg-slate-900"
        />
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          Uncached live stream • {paused ? "Paused" : `Polling every ${refreshIntervalMs / 1000}s`}
        </span>
        <span>{lastUpdated ? `Updated: ${lastUpdated}` : "No frames yet"}</span>
      </div>
    </section>
  );
}