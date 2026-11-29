export const ADMIN_PREFS_STORAGE_KEY = "straysafe_admin_prefs";
export const ADMIN_PROFILE_UPDATED_EVENT = "straysafe:profile-updated";

export interface StoredAdminProfile {
  fullName?: string;
  roleTitle?: string;
  email?: string;
  phone?: string;
  campusAffiliation?: string;
  emailAlertsEnabled?: boolean;
  loginSessionAlerts?: boolean;
  avatarDataUrl?: string | null;
}

export function getSavedAdminProfile(): StoredAdminProfile {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ADMIN_PREFS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as StoredAdminProfile) : {};
  } catch {
    return {};
  }
}

export function getGreetingName(fullName?: string, fallbackEmail?: string): string {
  const cleanName = (fullName || "").trim();
  if (cleanName) {
    // Uses the saved display/full name directly (e.g. "Yani" or "Althea Nicole")
    return cleanName;
  }
  if (fallbackEmail && fallbackEmail.includes("@")) {
    return fallbackEmail.split("@")[0];
  }
  return "Administrator";
}