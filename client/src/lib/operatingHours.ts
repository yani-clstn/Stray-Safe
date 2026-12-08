// client/src/lib/operatingHours.ts
//
// Station operating hours as 24h "HH:MM" strings. Defaults match the dashboard
// mock (6:00 A.M. - 6:00 P.M.). Change them here and every message updates.
// If your form doesn't use <input type="time"> (which gives "HH:MM"), convert
// the value to "HH:MM" before calling these helpers.
export const OPERATING_HOURS = { open: "06:00", close: "18:00" } as const;

const toMinutes = (hhmm: string): number | null => {
  const match = /^(\d{2}):(\d{2})$/.exec(hhmm);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
};

const OPEN_MIN = toMinutes(OPERATING_HOURS.open) ?? 0;
const CLOSE_MIN = toMinutes(OPERATING_HOURS.close) ?? 0;

export function formatTime12h(hhmm: string): string {
  const total = toMinutes(hhmm);
  if (total === null) return hhmm;
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

// Inclusive on both ends: 6:00 AM and 6:00 PM are allowed.
export function isWithinOperatingHours(hhmm: string): boolean {
  const total = toMinutes(hhmm);
  if (total === null) return false;
  return total >= OPEN_MIN && total <= CLOSE_MIN;
}

// Returns an error message to display, or null when the time is valid.
export function getOperatingHoursError(hhmm: string): string | null {
  if (!hhmm) return "Please choose a time.";
  if (isWithinOperatingHours(hhmm)) return null;
  return `That time is outside the station's operating hours (${formatTime12h(
    OPERATING_HOURS.open,
  )} to ${formatTime12h(OPERATING_HOURS.close)}). Please pick a time within that window.`;
}