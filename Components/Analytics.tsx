"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { pushAnalyticsEvent } from "../lib/analytics";

/**
 * GTM/GA4 sends the first page_view automatically. This reports only
 * client-side navigations so the App Router does not create a duplicate
 * initial page_view.
 */
export default function Analytics() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    const safeQuery = new URLSearchParams();
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
      const value = searchParams.get(key);
      if (value && value.length <= 100) safeQuery.set(key, value);
    }

    pushAnalyticsEvent("page_view", {
      page_location: `${window.location.origin}${pathname}${safeQuery.toString() ? `?${safeQuery}` : ""}`,
      page_path: pathname,
      page_title: document.title,
    });
  }, [pathname, searchParams]);

  return null;
}
