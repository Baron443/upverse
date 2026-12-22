"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ActivityTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/auth") || pathname.startsWith("/api")) return;

    let cancelled = false;
    let interval: ReturnType<typeof window.setInterval> | undefined;
    let visibilityHandler: (() => void) | undefined;
    const supabase = createClient();

    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled || !session) return;

      const sessionKey = crypto.randomUUID();
      const categorySlug = pathname.match(/^\/topic\/([^/]+)/)?.[1] ?? null;
      const contentSlug = pathname.match(/^\/read\/([^/]+)/)?.[1] ?? null;

      const ping = () => {
        if (document.visibilityState !== "visible") return;
        void fetch("/api/member/activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionKey, routePath: pathname, categorySlug, contentSlug }),
          keepalive: true
        }).catch(() => {});
      };

      ping();
      interval = window.setInterval(ping, 30000);
      visibilityHandler = () => { if (document.visibilityState === "visible") ping(); };
      document.addEventListener("visibilitychange", visibilityHandler);
    }).catch(() => {});

    return () => {
      cancelled = true;
      if (interval) window.clearInterval(interval);
      if (visibilityHandler) document.removeEventListener("visibilitychange", visibilityHandler);
    };
  }, [pathname]);

  return null;
}
