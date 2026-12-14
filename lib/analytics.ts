export const NEWSLETTER_FORM_ID = "newsletter_recursos";
export const LEAD_MAGNET = "paso_a_paso_4000";

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | IArguments>;
    gtag?: (...args: unknown[]) => void;
  }
}

function analyticsEnabled() {
  return process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_ANALYTICS_ENABLED !== "false";
}

function getUtmParams(): AnalyticsParams {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(window.location.search);
  const utmParams: AnalyticsParams = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = params.get(key);
    if (value && value.length <= 100) utmParams[key] = value;
  }

  try {
    if (Object.keys(utmParams).length > 0) {
      window.sessionStorage.setItem("analytics:utm", JSON.stringify(utmParams));
    } else {
      const stored = window.sessionStorage.getItem("analytics:utm");
      if (stored) return JSON.parse(stored) as AnalyticsParams;
    }
  } catch {
    // Private browsing or a consent tool may disable web storage.
  }

  return utmParams;
}

export function pushAnalyticsEvent(eventName: string, params: AnalyticsParams = {}) {
  if (!analyticsEnabled() || typeof window === "undefined") return;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: eventName,
    ...params,
  });
  window.gtag?.("event", eventName, params);
}

export function pushNewsletterEvent(eventName: "form_start" | "generate_lead") {
  pushAnalyticsEvent(eventName, {
    form_id: NEWSLETTER_FORM_ID,
    lead_magnet: LEAD_MAGNET,
    ...getUtmParams(),
  });
}

export function hasRecordedNewsletterEvent(eventName: "form_start" | "generate_lead") {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(`analytics:${eventName}:${NEWSLETTER_FORM_ID}`) === "1";
  } catch {
    return false;
  }
}

export function recordNewsletterEvent(eventName: "form_start" | "generate_lead") {
  if (!analyticsEnabled() || typeof window === "undefined") return false;
  if (hasRecordedNewsletterEvent(eventName)) return false;
  try {
    window.sessionStorage.setItem(`analytics:${eventName}:${NEWSLETTER_FORM_ID}`, "1");
  } catch {
    // If storage is unavailable, the current render still gets one event.
  }
  pushNewsletterEvent(eventName);
  return true;
}
