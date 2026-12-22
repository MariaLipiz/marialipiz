import "server-only";
import type { Subscriber } from "./newsletter";

const resourceLeadsId = "43e65a15-5de1-8014-ae6d-000b484b6b87";

export async function saveResourceLead(subscriber: Subscriber): Promise<void> {
  const token = process.env.NOTION_API_KEY;
  if (!token) {
    console.error("[newsletter] Falta NOTION_API_KEY para registrar el lead en Notion");
    return;
  }

  const body = JSON.stringify({
    parent: { type: "data_source_id", data_source_id: resourceLeadsId },
    properties: {
      Nombre: { title: [{ text: { content: subscriber.name } }] },
      Correo: { email: subscriber.email },
      Telefono: { phone_number: subscriber.phone },
      "Consentimiento de contacto": { checkbox: subscriber.consent },
      Fuente: { select: { name: "LANDING WEB" } },
    },
  });

  async function createPage() {
    return fetch("https://api.notion.com/v1/pages", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json",
      },
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
  }

  try {
    let response = await createPage();
    if (response.status === 429) {
      const seconds = Number(response.headers.get("Retry-After") ?? 1);
      if (Number.isFinite(seconds) && seconds >= 0 && seconds <= 5) {
        await new Promise(resolve => setTimeout(resolve, seconds * 1000));
        response = await createPage();
      }
    }
    if (!response.ok) {
      console.error("[newsletter] Notion rechazó el registro", { status: response.status });
    }
  } catch {
    // The creation may have succeeded even if its response was lost.
    console.error("[newsletter] No se pudo confirmar el registro en Notion");
  }
}
