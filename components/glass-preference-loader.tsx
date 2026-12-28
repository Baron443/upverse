"use client";

import { useEffect } from "react";

type MemberPreferences = {
  background_blur?: unknown;
  theme_mode?: unknown;
};

function applyTheme(theme: string | null) {
  const resolved = theme === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : theme;
  if (resolved === "light" || resolved === "dark") {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
    localStorage.setItem("ulimverse-theme", theme || resolved);
  } else {
    document.documentElement.dataset.theme = "dark";
    document.documentElement.style.colorScheme = "dark";
  }
}

export default function GlassPreferenceLoader() {
  useEffect(() => {
    let active = true;
    const localTheme = localStorage.getItem("ulimverse-theme");
    applyTheme(localTheme);

    const onSystemThemeChange = () => {
      if (localStorage.getItem("ulimverse-theme") === "system") applyTheme("system");
    };
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", onSystemThemeChange);

    fetch("/api/member/preferences", { cache: "no-store" })
      .then(response => response.ok ? response.json() as Promise<MemberPreferences> : null)
      .then(data => {
        if (!active || !data) return;
        if (Number.isInteger(data.background_blur)) {
          const blur = Math.max(0, Math.min(32, data.background_blur as number));
          document.documentElement.style.setProperty("--glass-blur", `${blur}px`);
        }
        if (data.theme_mode === "light" || data.theme_mode === "dark" || data.theme_mode === "system") {
          applyTheme(data.theme_mode);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
      media.removeEventListener("change", onSystemThemeChange);
    };
  }, []);
  return null;
}
