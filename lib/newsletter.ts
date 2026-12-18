import { getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js/max";

type Field = "name" | "email" | "country" | "phone" | "consent";
export type Subscriber = { name: string; email: string; phone: string; consent: true };
type Validation = { ok: true; subscriber: Subscriber } | { ok: false; field: Field; error: string };

export function validateNewsletter(data: Partial<Record<Field, unknown>>): Validation {
  const name = typeof data.name === "string" ? data.name.trim() : "";
  if (!name || name.length > 200) {
    return { ok: false, field: "name", error: "Escribe tu nombre (máximo 200 caracteres)." };
  }

  const email = typeof data.email === "string" ? data.email.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, field: "email", error: "Escribe un email válido." };
  }

  const country = data.country;
  if (typeof country !== "string" || !isSupportedCountry(country)) {
    return { ok: false, field: "country", error: "Selecciona el país de tu número de teléfono." };
  }

  const raw = typeof data.phone === "string" ? data.phone.trim() : "";
  if (!raw) return { ok: false, field: "phone", error: "Escribe tu número de teléfono." };

  const invalid = { ok: false, field: "phone", error: "Revisa el número de teléfono para el país seleccionado." } as const;
  if (raw.length > 64 || !/^\+?[\d\s-]+$/.test(raw)) return invalid;
  const digits = raw.replace(/[\s-]/g, "");
  const prefix = "+" + getCountryCallingCode(country);
  if (digits.startsWith("+") && !digits.startsWith(prefix)) {
    return { ok: false, field: "phone", error: `El prefijo del número no coincide con ${prefix}. Revisa el país o el teléfono.` };
  }
  const phone = parsePhoneNumberFromString(digits, { defaultCountry: country, extract: false });
  if (!phone || phone.country !== country || !phone.isValid() || !/^\+[1-9]\d{1,14}$/.test(phone.number)) return invalid;

  if (data.consent !== true) {
    return { ok: false, field: "consent", error: "Marca la casilla de consentimiento para enviar el formulario." };
  }
  return { ok: true, subscriber: { name, email, phone: phone.number, consent: true } };
}
