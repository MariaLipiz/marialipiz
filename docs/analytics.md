# Analítica y conversiones

La web conserva el contenedor GTM existente (`GTM-57BPSZD4`) como única instalación de Google. No se añade un segundo `gtag.js` ni se envía ningún email, nombre, token o identificador personal a GA4.

## Variables de Vercel

La aplicación carga GTM en builds de producción por defecto; `NEXT_PUBLIC_ANALYTICS_ENABLED=false` lo desactiva explícitamente. No se carga en Development. En Vercel, configura esa variable como `false` en Preview si necesitas aislar esos datos. El ID actual del contenedor sigue en el código porque el proyecto no contiene un ID de medición GA4 separado: la propiedad y su medición se seleccionan dentro de GTM.

Las variables existentes `CAMPAIGN_MONITOR_API_KEY` y `CAMPAIGN_MONITOR_LIST_ID` deben seguir siendo variables privadas de servidor.

## Eventos

- `page_view`: el primer page view lo genera el Google tag de GTM; las navegaciones client-side posteriores se publican desde el App Router.
- `session_start`: evento automático de GA4; no se fuerza desde React.
- `form_start`: primera interacción con el formulario, una vez por pestaña.
- `generate_lead`: solo después de recibir una respuesta 2xx de `/api/newsletter`, una vez por pestaña; incluye `form_id=newsletter_recursos` y `lead_magnet=paso_a_paso_4000`.
- `email_confirmed`: no se envía todavía. `/confirmado` es una página pública y su visita no prueba que Campaign Monitor haya confirmado el email.

En GTM deben existir tags GA4 Event para `form_start`, `generate_lead` y `page_view`, activados por el evento Custom Event homónimo, con sus parámetros `form_id`, `lead_magnet` y, opcionalmente, los `utm_*`. El Google tag debe tener una única fuente de page views: si la configuración actual del contenedor ya mide cambios de historial, desactiva el tag adicional de `page_view` para evitar duplicados.

## Consentimiento

Antes de cargar GTM se establece Consent Mode v2 con `analytics_storage`, `ad_storage`, `ad_user_data` y `ad_personalization` en `denied`. El banner/CMP ya conectado al contenedor debe ejecutar la actualización Consent Mode a `granted` cuando el usuario acepte analítica. En el código de la web no hay un CMP identificable, por lo que la actualización no puede implementarse sin conocer su cookie o evento real; mientras no se actualice, GA4 debe permanecer bloqueado.

## Confirmación real

Para implementar `email_confirmed` hace falta configurar en Campaign Monitor un webhook de activación/confirmación, o una URL de confirmación propia que entregue un estado firmado y verificable. Ese webhook debería registrar el evento mediante GA4 Measurement Protocol usando un `client_id`/`session_id` no personal almacenado durante la suscripción. No se debe convertir la visita a `/confirmado` en una conversión por sí sola.
