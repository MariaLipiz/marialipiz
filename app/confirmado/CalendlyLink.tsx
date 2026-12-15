"use client";

import { LEAD_MAGNET, pushAnalyticsEvent } from "../../lib/analytics";

const CALENDLY_URL = "https://calendly.com/maria-matessindramas/30min";
const CTA_TEXT = "AGENDA UNA LLAMADA CONMIGO";

export default function CalendlyLink() {
  function handleClick() {
    pushAnalyticsEvent("calendly_click", {
      link_url: CALENDLY_URL,
      link_text: CTA_TEXT,
      page_path: "/confirmado",
      lead_magnet: LEAD_MAGNET,
    });
  }

  return (
    <a
      className="boton-principal confirmado-calendly"
      href={CALENDLY_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${CTA_TEXT} (se abre en una pestaña nueva)`}
      onClick={handleClick}
    >
      <span aria-hidden="true">👉</span>
      <span>{CTA_TEXT}</span>
    </a>
  );
}
