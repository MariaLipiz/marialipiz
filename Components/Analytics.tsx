"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { pushAnalyticsEvent } from "../lib/analytics";

export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const previousLocation = useRef<string | null>(null);

  useEffect(() => {
    const safeQuery = new URLSearchParams();
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      const value = searchParams.get(key);
      if (value && value.length <= 100) safeQuery.set(key, value);
    }

    const pageLocation = `${window.location.origin}${pathname}${safeQuery.toString() ? `?${safeQuery}` : ""}`;
    if (previousLocation.current === pageLocation) return;
    previousLocation.current = pageLocation;

    pushAnalyticsEvent("page_view", {
      page_location: pageLocation,
      page_path: pathname,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  return null;
}
