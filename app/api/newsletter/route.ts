import { saveResourceLead } from "../../../lib/lead-notion.server";
import { subscribeToCampaignMonitor } from "../../../Components/campaign-monitor/subscribe.server";

import { validateNewsletter } from "../../../lib/newsletter";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Revisa los datos del formulario y vuelve a intentarlo." }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Revisa los datos del formulario y vuelve a intentarlo." }, { status: 400 });
  }

  const validated = validateNewsletter(body);
  if (!validated.ok) return Response.json({ error: validated.error }, { status: 400 });

  const [result] = await Promise.all([
    subscribeToCampaignMonitor(validated.subscriber),
    saveResourceLead(validated.subscriber),
  ]);
  if (!result.ok) {
    const status = result.reason === "configuration" ? 503 : 502;
    return Response.json({ error: "No hemos podido tramitar tu suscripción por correo. Inténtalo de nuevo más tarde." }, { status });
  }

  return Response.json({ message: "Revisa tu correo. Si recibes un mensaje de confirmación, confirma tu email para completar el alta" });
}
