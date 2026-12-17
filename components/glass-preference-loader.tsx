"use client";

import { useEffect } from "react";

export default function GlassPreferenceLoader() {
  useEffect(() => {
    let active = true;
    fetch("/api/member/preferences", { cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (active && data && Number.isInteger(data.background_blur)) {
          document.documentElement.style.setProperty("--glass-blur", `${Math.max(0, Math.min(32, data.background_blur))}px`);
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);
  return null;
}
