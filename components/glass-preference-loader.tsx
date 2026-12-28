"use client";

import { useEffect } from "react";

type MemberPreferences = {
  background_blur?: unknown;
  theme_mode?: unknown;
};

function applyTheme(theme: string | null) {
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("ulimverse-theme", theme);
  } else {
    delete document.documentElement.dataset.theme;
  }
}

export default function GlassPreferenceLoader() {
  useEffect(() => {
    let active = true;
    const localTheme = localStorage.getItem("ulimverse-theme");
    applyTheme(localTheme);

    const onSystemThemeChange = () => { if (localStorage.getItem("ulimverse-theme") === "system") applyTheme("system"); };\n    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", onSystemThemeChange);\n\n    fetch("/api/member/preferences", { cache: "no-store" })
      .then(response => response.ok ? response.json() as Promise<MemberPreferences> : null)
      .then(data => {
        if (!active || !data) return;
        if (Number.isInteger(data.background_blur)) {
          const blur = Math.max(0, Math.min(32, data.background_blur as number));
          document.documentElement.style.setProperty("--glass-blur", `${blur}px`);
        }
        if (data.theme_mode === "light" || data.theme_mode === "dark") applyTheme(data.theme_mode);
      })
      .catch(() => {});

    return () => { active = false; window.matchMedia("(prefers-color-scheme: dark)").removeEventListener("change", onSystemThemeChange); };
  }, []);
  return null;
}
