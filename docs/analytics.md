# Analítica y conversiones

La web usa la instalación directa de Google Analytics 4 mediante `gtag.js` con el ID `G-T2WN0WPLZ5`. No se usa Google Tag Manager ni se envía ningún email, nombre, token o identificador personal a GA4.

## Variables de Vercel

La aplicación carga GA4 en builds de producción por defecto; `NEXT_PUBLIC_ANALYTICS_ENABLED=false` lo desactiva explícitamente. No se carga en Development. En Vercel, configura esa variable como `false` en Preview si necesitas aislar esos datos.

Las variables existentes `CAMPAIGN_MONITOR_API_KEY` y `CAMPAIGN_MONITOR_LIST_ID` deben seguir siendo variables privadas de servidor.

## Eventos

- `page_view`: se envía desde el App Router tanto en la carga inicial como en navegaciones client-side; `send_page_view=false` desactiva el envío del comando `config`, pero no los eventos de historial de la medición mejorada de GA4.
- `session_start`: evento automático de GA4; no se fuerza desde React.
- `form_start`: primera interacción con el formulario, una vez por pestaña.
- `generate_lead`: solo después de recibir una respuesta 2xx de `/api/newsletter`, una vez por pestaña; incluye `form_id=newsletter_recursos` y `lead_magnet=paso_a_paso_4000`.
- `calendly_click`: cada activación del CTA «AGENDA UNA LLAMADA CONMIGO» de `/confirmado`; incluye `link_url`, `link_text`, `page_path` y `lead_magnet`. El enlace abre Calendly en una pestaña nueva y no espera a GA4 para navegar. Mide interés (clics), no llamadas reservadas ni confirma por sí solo la suscripción del visitante.
- `email_confirmed`: no se envía todavía. `/confirmado` es una página pública y su visita no prueba que Campaign Monitor haya confirmado el email.

Los eventos se envían directamente con `gtag('event', ...)` y también se dejan en `dataLayer` para depuración.

## Consentimiento

La instalación establece `analytics_storage=granted` por defecto para medir la conversión sin mostrar un banner adicional. La publicidad permanece desactivada (`ad_storage`, `ad_user_data` y `ad_personalization` siguen en `denied`). Esta configuración debe ser coherente con la política de cookies y la base legal aplicable al sitio.

## Ajustes pendientes en la propiedad de GA4

Las pruebas con Playwright MCP han detectado dos `page_view` en la carga inicial y dos `form_start` (uno manual con `form_id=newsletter_recursos` y otro automático). Para no duplicar los eventos manuales:

1. En Administrar → Flujos de datos → flujo web de `G-T2WN0WPLZ5` → Medición mejorada → engranaje, desactivar **Interacciones con formularios**.
2. En **Vistas de página** → opciones avanzadas, desactivar **Cambios de página basados en eventos del historial del navegador**. Mantener el envío manual del código.
3. En Administrar → Eventos, marcar `generate_lead` como evento clave. Para medir sesiones convertidas, usar la tasa de eventos clave de sesión, seleccionando `generate_lead` y la página de destino `/`.
4. Repetir la captura de red tras guardar: esperar exactamente un evento por visita, un `form_start` por pestaña y un `generate_lead` por pestaña después de un envío aceptado.

No se han modificado esos ajustes de la cuenta desde este repositorio. Referencia: [medición manual de páginas de Google](https://developers.google.com/analytics/devguides/collection/ga4/views?technology=websites).

## Verificación local sin banner

Playwright MCP ha observado respuestas HTTP `204` del endpoint `g/collect` para `page_view`, `form_start` y `generate_lead`, con `tid=G-T2WN0WPLZ5`. El evento de lead también se recibió después de navegar a `/confirma-tu-email`. La respuesta de `/api/newsletter` se simuló en el navegador; estas pruebas no vuelven a realizar una suscripción real ni verifican la entrega del correo. Una respuesta `204` confirma la recepción de la petición, no el procesamiento o aparición en los informes de GA4. El cambio local sigue pendiente de despliegue y de verificación en producción.

También se ha probado una respuesta de error `400`: no genera ningún `generate_lead`. Después de dos respuestas de éxito en la misma pestaña, se emite un único `generate_lead`. Se ha corregido y comprobado que «Vuelve a apuntarte» permite reutilizar el formulario, sin dejar el botón bloqueado en «Enviando…». Lint, TypeScript y build completados correctamente.

## Confirmación real

Para implementar `email_confirmed` hace falta configurar en Campaign Monitor un webhook de activación/confirmación, o una URL de confirmación propia que entregue un estado firmado y verificable. Ese webhook debería registrar el evento mediante GA4 Measurement Protocol usando un `client_id`/`session_id` no personal almacenado durante la suscripción. No se debe convertir la visita a `/confirmado` en una conversión por sí sola.
