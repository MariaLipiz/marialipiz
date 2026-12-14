# Analítica y conversiones

La web usa la instalación directa de Google Analytics 4 mediante `gtag.js` con el ID `G-T2WN0WPLZ5`. No se usa Google Tag Manager ni se envía ningún email, nombre, token o identificador personal a GA4.

## Variables de Vercel

La aplicación carga GA4 en builds de producción por defecto; `NEXT_PUBLIC_ANALYTICS_ENABLED=false` lo desactiva explícitamente. No se carga en Development. En Vercel, configura esa variable como `false` en Preview si necesitas aislar esos datos.

Las variables existentes `CAMPAIGN_MONITOR_API_KEY` y `CAMPAIGN_MONITOR_LIST_ID` deben seguir siendo variables privadas de servidor.

## Eventos

- `page_view`: se envía desde el App Router tanto en la carga inicial como en navegaciones client-side; `send_page_view=false` evita el envío automático duplicado de `gtag.js`.
- `session_start`: evento automático de GA4; no se fuerza desde React.
- `form_start`: primera interacción con el formulario, una vez por pestaña.
- `generate_lead`: solo después de recibir una respuesta 2xx de `/api/newsletter`, una vez por pestaña; incluye `form_id=newsletter_recursos` y `lead_magnet=paso_a_paso_4000`.
- `email_confirmed`: no se envía todavía. `/confirmado` es una página pública y su visita no prueba que Campaign Monitor haya confirmado el email.

Los eventos se envían directamente con `gtag('event', ...)` y también se dejan en `dataLayer` para depuración.

## Consentimiento

Antes de cargar GA4 se establece Consent Mode v2 con `analytics_storage`, `ad_storage`, `ad_user_data` y `ad_personalization` en `denied`. Un banner/CMP debe ejecutar la actualización Consent Mode a `granted` cuando el usuario acepte analítica. En el código de la web no hay un CMP identificable, por lo que mientras no se actualice, GA4 debe permanecer bloqueado.

## Confirmación real

Para implementar `email_confirmed` hace falta configurar en Campaign Monitor un webhook de activación/confirmación, o una URL de confirmación propia que entregue un estado firmado y verificable. Ese webhook debería registrar el evento mediante GA4 Measurement Protocol usando un `client_id`/`session_id` no personal almacenado durante la suscripción. No se debe convertir la visita a `/confirmado` en una conversión por sí sola.
