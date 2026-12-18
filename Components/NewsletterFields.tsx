"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { recordNewsletterEvent } from "../lib/analytics";

import { validateNewsletter } from "../lib/newsletter";

type SubmissionState = "idle" | "submitting" | "success" | "error";

type CountryOption = { code: string; name: string; prefix: string };

export default function NewsletterFields({ countries }: { countries: CountryOption[] }) {
  const router = useRouter();
  const [state, setState] = useState<SubmissionState>("idle");
  const [prefix, setPrefix] = useState("");
  const [message, setMessage] = useState("");

  function handleFormStart() {
    recordNewsletterEvent("form_start");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "submitting") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const country = data.get("country");
    const result = validateNewsletter({
      name: data.get("name"), email: data.get("email"), country,
      phone: data.get("phone"), consent: data.get("consent") === "on",
    });
    if (!result.ok) {
      const field = form.elements.namedItem(result.field);
      if (field instanceof HTMLElement) field.focus();
      setState("error");
      setMessage(result.error);
      return;
    }
    setState("submitting");
    setMessage("");

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...result.subscriber, country }),
      });
      const reply: { message?: string; error?: string } = await response.json();
      if (!response.ok) throw new Error(reply.error || "No se ha podido completar el envío. Inténtalo de nuevo.");
      recordNewsletterEvent("generate_lead");
      // Next.js preserves this form's state when returning from confirmation.
      // Do not leave it permanently disabled as "submitting" after success.
      setState("idle");
      router.push("/confirma-tu-email");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "No se ha podido completar el envío. Inténtalo de nuevo.");
    }
  }

  return (
    <form className="newsletter-form" action="/api/newsletter" method="post" noValidate onSubmit={handleSubmit} onFocus={handleFormStart} onChange={() => setMessage("")}>
      <div>
        <label className="email-label" htmlFor="formulario-recursos">Tu nombre</label>
        <input className="campo-formulario" id="formulario-recursos" name="name" autoComplete="name" maxLength={200} required />
      </div>
      <div>
        <label className="email-label" htmlFor="newsletter-email">Tu email</label>
        <input className="campo-formulario" id="newsletter-email" name="email" type="email" autoComplete="email"
          inputMode="email" placeholder="tu@email.com" maxLength={254} required />
      </div>
      <div>
        <label className="email-label" htmlFor="newsletter-phone">Tu teléfono / WhatsApp</label>
        <div className="phone-fields">
          <select className="campo-formulario" name="country" aria-label="País del teléfono"
            autoComplete="country" defaultValue="" required
            onChange={(event) => setPrefix(countries.find(({ code }) => code === event.target.value)?.prefix ?? "")}>
            <option value="" disabled>Selecciona país</option>
            {countries.map(({ code, name, prefix }) => (
              <option key={code} value={code}>{name} ({prefix})</option>
            ))}
          </select>
          <div className="phone-number">
            {prefix && <span aria-hidden="true">{prefix}</span>}
            <input className="campo-formulario" id="newsletter-phone" name="phone" type="tel"
            autoComplete="tel-national" inputMode="tel" placeholder="Número nacional" maxLength={64} required />
          </div>
        </div>
      </div>
      <label className="consent-row">
        <input type="checkbox" name="consent" required />
        <span>Acepto que María Lipiz me contacte por email, WhatsApp o teléfono con consejos y ofertas sobre cómo crear y escalar mi negocio de clases online. Puedo darme de baja cuando quiera. He leído la <a href="https://www.mauroclemente.com/politica-de-privacidad" target="_blank" rel="noopener noreferrer">política de privacidad</a>.</span>
      </label>
      <button className="boton-principal" type="submit" disabled={state === "submitting" || state === "success"}>
        {state === "submitting" ? "Enviando…" : state === "success" ? "Solicitud enviada" : "Quiero la carpeta de recursos →"}
      </button>
      <p className="texto-pequeno form-feedback" role="status" aria-live="polite" data-state={state}>
        {message}
      </p>
    </form>
  );
}
