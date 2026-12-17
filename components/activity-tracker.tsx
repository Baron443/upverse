"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ActivityTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/auth") || pathname.startsWith("/api")) return;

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
    const interval = window.setInterval(ping, 30000);
    const onVisibility = () => { if (document.visibilityState === "visible") ping(); };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      ping();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  return null;
}
