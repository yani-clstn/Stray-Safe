export const ADMIN_GATE_STORAGE_KEY = "straysafe_admin_gate_unlocked";
export const EXPECTED_ADMIN_ACCESS_CODE =
  process.env.NEXT_PUBLIC_ADMIN_ACCESS_CODE || "CVSU-PAWS-8429";

// Default: 10 minutes (in milliseconds)
export const GATE_TTL_MS =
  Number(process.env.NEXT_PUBLIC_ADMIN_GATE_TTL_MS) || 10 * 60 * 1000;

interface GateSessionPayload {
  unlocked: boolean;
  expiresAt: number;
}

export function getGateRemainingMs(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_GATE_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as GateSessionPayload;
    if (!parsed?.unlocked || typeof parsed.expiresAt !== "number") {
      window.sessionStorage.removeItem(ADMIN_GATE_STORAGE_KEY);
      return 0;
    }
    const remaining = parsed.expiresAt - Date.now();
    if (remaining <= 0) {
      window.sessionStorage.removeItem(ADMIN_GATE_STORAGE_KEY);
      return 0;
    }
    return remaining;
  } catch {
    window.sessionStorage.removeItem(ADMIN_GATE_STORAGE_KEY);
    return 0;
  }
}

export function hasUnlockedAdminGate(): boolean {
  return getGateRemainingMs() > 0;
}

export function setAdminGateUnlocked(
  unlocked: boolean,
  ttlMs: number = GATE_TTL_MS
): void {
  if (typeof window === "undefined") return;
  try {
    if (!unlocked) {
      window.sessionStorage.removeItem(ADMIN_GATE_STORAGE_KEY);
      return;
    }
    const payload: GateSessionPayload = {
      unlocked: true,
      expiresAt: Date.now() + ttlMs,
    };
    window.sessionStorage.setItem(
      ADMIN_GATE_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage errors
  }
}