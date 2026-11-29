"use client";

import { useEffect, useState } from "react";
import {
  ADMIN_PROFILE_UPDATED_EVENT,
  getGreetingName,
  getSavedAdminProfile,
} from "@/lib/adminProfile";

export function useAdminDisplayName(initialName = "Administrator") {
  const [displayName, setDisplayName] = useState<string>(initialName);

  useEffect(() => {
    const syncName = () => {
      const saved = getSavedAdminProfile();
      setDisplayName(getGreetingName(saved.fullName, saved.email));
    };

    syncName();
    window.addEventListener(ADMIN_PROFILE_UPDATED_EVENT, syncName);
    window.addEventListener("storage", syncName);

    return () => {
      window.removeEventListener(ADMIN_PROFILE_UPDATED_EVENT, syncName);
      window.removeEventListener("storage", syncName);
    };
  }, []);

  return displayName;
}