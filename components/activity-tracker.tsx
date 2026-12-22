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
    let pageHideHandler: (() => void) | undefined;
    let flush: (() => void) | undefined;
    const supabase = createClient();

    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled || !session) return;

      const sessionKey = crypto.randomUUID();
      const categorySlug = pathname.match(/^\/topic\/([^/]+)/)?.[1] ?? null;
      const contentSlug = pathname.match(/^\/read\/([^/]+)/)?.[1] ?? null;

      const ping = (force = false) => {
        if (!force && document.visibilityState !== "visible") return;
        void fetch("/api/member/activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionKey, routePath: pathname, categorySlug, contentSlug }),
          keepalive: true
        }).catch(() => {});
      };

      flush = () => ping(true);
      ping();
      interval = window.setInterval(ping, 30000);
      visibilityHandler = () => ping(document.visibilityState !== "visible");
      pageHideHandler = () => ping(true);
      document.addEventListener("visibilitychange", visibilityHandler);
      window.addEventListener("pagehide", pageHideHandler);
    }).catch(() => {});

    return () => {
      cancelled = true;
      flush?.();
      if (interval) window.clearInterval(interval);
      if (visibilityHandler) document.removeEventListener("visibilitychange", visibilityHandler);
      if (pageHideHandler) window.removeEventListener("pagehide", pageHideHandler);
    };
  }, [pathname]);

  return null;
}
