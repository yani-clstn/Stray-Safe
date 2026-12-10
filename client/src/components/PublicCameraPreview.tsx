"use client";

import { useEffect, useState } from "react";

interface PublicCameraPreviewProps {
  stationId?: string;
  refreshIntervalMs?: number;
}

export function PublicCameraPreview({
  stationId = "station-02",
  refreshIntervalMs = 12000,
}: PublicCameraPreviewProps) {
  const [frameUrl, setFrameUrl] = useState<string>("");
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [offline, setOffline] = useState<boolean>(false);

  useEffect(() => {
    let active = true;

    const loadPreview = async () => {
      try {
        const res = await fetch(
          `/api/stations/${encodeURIComponent(stationId)}/camera/preview?t=${Date.now()}`,
          { cache: "no-store" }
        );
        if (!res.ok) {
          throw new Error("Preview unavailable");
        }

        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);

        if (!active) {
          URL.revokeObjectURL(objectUrl);
          return;
        }

        setFrameUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return objectUrl;
        });
        setLastUpdated(new Date().toLocaleTimeString());
        setOffline(false);
      } catch {
        if (active) {
          setOffline(true);
        }
      }
    };

    void loadPreview();
    const timer = setInterval(() => {
      void loadPreview();
    }, refreshIntervalMs);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [stationId, refreshIntervalMs]);

  useEffect(() => {
    return () => {
      if (frameUrl) {
        URL.revokeObjectURL(frameUrl);
      }
    };
  }, [frameUrl]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-slate-900">
          Station Camera Preview ({stationId})
        </span>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          Public Preview • ~{Math.round(refreshIntervalMs / 1000)}s interval
        </span>
      </div>

      {offline || !frameUrl ? (
        <div className="flex aspect-video w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-slate-500">
          Camera preview for {stationId} is currently offline or waiting for the first frame.
        </div>
      ) : (
        <img
          src={frameUrl}
          alt={`Public camera preview for ${stationId}`}
          className="aspect-video w-full rounded-xl object-cover bg-slate-900"
        />
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Throttled public snapshot</span>
        <span>{lastUpdated ? `Last updated: ${lastUpdated}` : "No frame received yet"}</span>
      </div>
    </section>
  );
}