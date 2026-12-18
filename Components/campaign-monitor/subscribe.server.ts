import "server-only";
import type { Subscriber } from "../../lib/newsletter";

const REQUEST_TIMEOUT_MS = 10_000;

export type SubscribeResult = { ok: true } | { ok: false; reason: "configuration" | "provider" | "network" };

const consentFieldName = "Consentimiento de contacto María Lipiz";

async function getConsentKey(listId: string, headers: HeadersInit, signal: AbortSignal): Promise<string | undefined> {
  const url = `https://api.createsend.com/api/v3.3/lists/${encodeURIComponent(listId)}/customfields.json`;
  async function findField() {
    const response = await fetch(url, { headers, signal, cache: "no-store" });
    if (!response.ok) throw new Error("Campaign Monitor field lookup failed");
    const fields: { FieldName: string; Key: string; DataType: string }[] = await response.json();
    return fields.find(field => field.FieldName === consentFieldName && field.DataType === "Text")?.Key;
  }

  const existing = await findField();
  if (existing) return existing;
  const response = await fetch(url, {
    method: "POST", headers, signal, cache: "no-store",
    body: JSON.stringify({ FieldName: consentFieldName, DataType: "Text", VisibleInPreferenceCenter: false }),
  });
  const result = await response.json();
  if (response.ok && typeof result === "string" && result) return result;
  // Another request may have created the same field since our lookup.
  if (result?.Code === 255) return findField();
}

export async function subscribeToCampaignMonitor(subscriber: Subscriber): Promise<SubscribeResult> {
  const apiKey = process.env.CAMPAIGN_MONITOR_API_KEY;
  const listId = process.env.CAMPAIGN_MONITOR_LIST_ID;
  if (!apiKey || !listId) return { ok: false, reason: "configuration" };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const authorization = Buffer.from(`${apiKey}:x`).toString("base64");

  const headers = { Authorization: `Basic ${authorization}`, "Content-Type": "application/json" };

  try {
    const consentKey = await getConsentKey(listId, headers, controller.signal);
    if (!consentKey) return { ok: false, reason: "configuration" };
    const response = await fetch(`https://api.createsend.com/api/v3.3/subscribers/${encodeURIComponent(listId)}.json`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        EmailAddress: subscriber.email,
        Name: subscriber.name,
        MobileNumber: subscriber.phone,
        CustomFields: [{ Key: consentKey, Value: "Sí" }],
        Resubscribe: true,
        RestartSubscriptionBasedAutoresponders: true,
        ConsentToTrack: "Yes",
      }),
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) {
      // Keep provider details in server logs only; never expose them or subscriber data to the browser.
      console.error("[newsletter] Campaign Monitor rejected the request", { status: response.status });
      return { ok: false, reason: "provider" };
    }
    return { ok: true };
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    console.error(timedOut ? "[newsletter] Campaign Monitor request timed out" : "[newsletter] Campaign Monitor network request failed");
    return { ok: false, reason: "network" };
  } finally {
    clearTimeout(timeout);
  }
}
