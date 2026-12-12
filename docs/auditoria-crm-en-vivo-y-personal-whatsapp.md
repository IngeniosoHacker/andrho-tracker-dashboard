# Fase 1: auditoría de AndRho (solo lectura)

CRM desde las ventas en vivo (A) y gestión de personal por WhatsApp (B).

- Fecha: 2026-11-19. Estado: **auditoría y plan; nada implementado. Espera aprobación.**
- Commits revisados: andrho-api `585bfdb`, andrho-tracker-dashboard `d689943`, andrho_odoo `68f416e`. Son los mismos que los clones de `/root` en el VPS.
- Documentos leídos: `/root/README.md`, `RESUMEN-AVANCES.md`, `PENDIENTES-ANDRHO.md`, `todo.md`, `founder/` (venta en vivo, cuenta de Meta), `/opt/andrho/VPS/whatsapp/README.md` y `Xaner.md`.
- Ninguna de las dos funcionalidades toca WebTracker.

Lo principal:

- **Lo que falta de base:** en andrho-api no hay nada de WhatsApp Cloud API, ni webhook ni envío. Lo de WhatsApp que existe en el VPS es solo `register-client.sh`. El canal de control está diseñado en `README.md` §2.2, pero no programado. Las dos funcionalidades lo necesitan.
- **Lo que no se puede hacer hoy:** el enlace wa.me con el número de la tienda (A3) no se puede usar en producción. Para recibir mensajes del WhatsApp de un cliente hace falta Tech Provider y Embedded Signup. Por ahora solo se puede probar con el número de prueba de AndRho.

Leyenda: ⚠️ = falta confirmarlo en el sandbox o en la consola de Meta.

---

## 1. Lo que Meta permite y lo que no

| Punto | Resultado |
|---|---|
| **Quién ve el live sin interactuar** | **No se puede saber.** `live_views` es solo un número de espectadores en ese momento. Ningún edge da la identidad de quien solo mira. La API da: quien comenta (`from{id,name}`), quien reacciona (edge `reactions`, que devuelve perfiles con el tipo de reacción; ⚠️ falta confirmar en el sandbox qué campos llegan de alguien sin rol en la app) y quien le escribe a la Página (su PSID y su nombre). **No se hará scraping.** Seguimos solo con quienes interactúan. |
| **Enlace al perfil de Facebook** | La Graph API ya no da el enlace al perfil de los usuarios. En Facebook solo tendremos el nombre y el ID. En Instagram, el comentario trae el `username`, y con eso se arma el enlace al perfil. |
| **Respuesta privada en Facebook** | **Un solo mensaje por comentario, dentro de 7 días.** La conversación solo sigue si la persona responde, y entonces se abre la ventana de 24 h. Se necesita `pages_messaging` y un token de alguien con la tarea MESSAGING en la Página. |
| **Respuesta privada en Instagram** | Un mensaje por comentario. En un live de Instagram **solo se puede mandar mientras dura la transmisión.** |
| **Messenger fuera de las 24 h** | Según fuentes de terceros que coinciden entre sí (no se pudo leer el changelog de Meta), las etiquetas `POST_PURCHASE_UPDATE`, `CONFIRMED_EVENT_UPDATE` y `ACCOUNT_UPDATE` dejaron de funcionar en 2026 (dan error desde el 27 de abril). Solo queda `HUMAN_AGENT`, con 7 días y solo para respuestas de una persona real, y se aprueba en App Review. Para avisos de pedidos, el reemplazo son las **plantillas de utilidad de Messenger**, que necesitan acceso avanzado. |
| **WhatsApp** | Mensajes libres solo dentro de las 24 h desde el último mensaje del cliente. Fuera de esa ventana, solo **plantillas aprobadas**, y hace falta un **opt-in que nombre al negocio**. Que el cliente nos escriba abre la ventana, pero no cuenta como permiso para avisos futuros. El número de prueba solo envía a **5 números verificados**. ⚠️ Falta confirmar si recibe mensajes de cualquier número. |
| **Botones** | La plantilla de botones acepta hasta 3: [Sí] [No] [Chatear por WhatsApp]. El tercero es un botón `web_url` hacia wa.me. Caben en el único mensaje seguro. ⚠️ Falta probar wa.me dentro de una respuesta privada. |

---

## 2. Funcionalidad A: CRM desde las ventas en vivo

| # | Estado | Detalle |
|---|---|---|
| A1 Compradores vs. ruido | **(b) Parcial** | `live.Match` y `liveComment` (`internal/handlers/live_engine.go`) ya descartan los comentarios sin coincidencia. Lo que falta:<br>• Hoy el contacto se crea **al apartar**, antes del "Sí" (`andrho_reserve` → `andrho.live.buyer` + `res.partner`). Si la persona dice "No", el contacto se queda.<br>• No hay etiquetas `res.partner.category`.<br>• **Error de identidad:** el campo `andrho.live.buyer.psid` guarda en realidad el ID de quien comentó, no el PSID de Messenger. El PSID real solo queda en `live_claims.psid`, en la API. Así no se pueden juntar el comentario, el Messenger y el WhatsApp de la misma persona. |
| A2 Prospectos | **(c) No existe** | Los comentarios sin coincidencia no se guardan. Las reacciones no se leen. Los mensajes directos a la Página se ignoran si no son de un hilo de compra. `GET /erp/leads` (`internal/handlers/erp.go`) ya lee `crm.lead` o contactos sin compras. El CRM no viene en el ERP base. |
| A3 Messenger + WhatsApp con código | **(c) No existe** | No hay cliente de WhatsApp Cloud API. `MetaWebhook` descarta todo lo que no sea `object=page`. **Bloqueado en producción** (ver el principio). |
| A4 Canal preferido | **(c) No existe** | No hay campo ni lógica que respete la ventana o elija la plantilla. |
| A5 Consentimiento | **(c) No existe** | La política de privacidad está pendiente (`PENDIENTES` §1). Además, quien decide sobre esos datos es **la tienda**, y AndRho los procesa por encargo. El enlace debería ir a la política de la tienda, o a una página por tienda alojada en AndRho. Eso lo debe ver un abogado. |
| A6 Panel | **(b) Parcial** | Ya existen `GET /live/metrics`, las vistas `envivo.js`, `clientes.js` y `prospectos.js`. Faltan: personas por live, canal preferido y conversión. |
| Instagram | **(c) No existe** | Se guarda `ig_user_id`, pero los permisos `instagram_*` no están en `meta.Scopes` y no hay webhook de Instagram. |

## 3. Funcionalidad B: personal por WhatsApp

| # | Estado | Detalle |
|---|---|---|
| B1 Sitios | **(c)** | No hay una entidad de sucursal. "Sucursales" en el panel son los almacenes y puntos de venta de Odoo, y las sucursales del sitio web son un JSON en `site_seo`. **Recomendación: una entidad aparte, "Sitio de trabajo":** una obra es temporal, tiene supervisor y no tiene caja. En Odoo sería `hr.work.location`, ligada a `project.project` si está instalado Proyectos. Así la página de cada sucursal en el sitio web y su SEO no se mezclan con las obras. |
| B1 Rol de supervisor | **(c)** | Los roles son fijos y en escala (`internal/auth/roles.go`: viewer < editor < admin < owner). No existe un permiso limitado a ciertos sitios. Los usuarios no tienen teléfono propio: solo `accounts.phone` del dueño. |
| B2 Alta por foto | **(c)** | La app `hr` ya está mapeada al módulo `rrhh` (`internal/analyzer/catalog.go`), pero no hay código que escriba `hr.employee`. |
| "Permisos del canal de control ya diseñados" | **(b) Solo en papel** | Existen en `/root/README.md` §2.2 ("los mismos permisos que su rol en el dashboard", vinculación con un código que se manda desde el panel). No hay nada de código. |
| B3 Cuadrillas | **(c)** | Odoo Community no tiene un modelo de cuadrilla. `Xaner.md` §3 ya describe obra → zona → personal, y sirve de referencia. |
| B4 Panel "Personal" | **(c)** | No existe la sección. |
| B5 Planes | **(b)** | No existe una capacidad de "gestión de personal". El canal de control (`WhatsApp: "control"`) solo está en **En órbita** (400 comandos al mes) y **Galaxy** (1,500). Esos son los dos planes que aplican. |
| B5 Tipo "construcción" | **Recomendado** | Apps de Odoo: `hr` y `project`. Menú: Inicio, Personal, Usuarios, Inventario, Resumen. Inicio resumiría: personal por obra, cuadrillas sin reporte del día y altas pendientes de confirmar. |
| B5 Fotos | Notas | La foto va de la API de medios de Meta directo a `hr.employee.image_1920`. Se queda solo en memoria: ni disco, ni base de datos de AndRho, ni logs. **No se le manda a Claude:** Claude solo interpreta el texto. Hay algo que no controlamos: **Meta guarda el archivo en su servidor un tiempo** (⚠️ falta confirmar cuánto). Hay que decirlo en la política. Al dar de baja al trabajador, el módulo borra la foto. |

**Nota sobre B y Meta:** B usa **el número de AndRho**, no el del cliente. Si Meta deja que la app en modo desarrollo use un número real de nuestra propia cuenta de WhatsApp Business sin Tech Provider, B no depende de la verificación. ⚠️ Falta confirmarlo en la consola. Si no, B se prueba con el número de prueba (el supervisor tendría que ser uno de los 5 números).

---

## 4. Plan propuesto

**Base común (la necesitan A y B):** cliente de WhatsApp Cloud API en `internal/whatsapp`. Incluye:

- enviar texto, plantillas y botones;
- descargar medios;
- recibir en el mismo `/meta/webhook` los eventos con `object=whatsapp_business_account`, verificando la firma;
- guardar la ventana de 24 h por contacto.

Todo queda detrás de `WHATSAPP_ENABLED`.

**Esquema** (`internal/db/schema.sql`, idempotente como hoy):

- **A:**
  - `live_contacts`: account, page, commenter_id, psid, ig_id, wa_phone, odoo_partner_id, kind (cliente o prospecto), last_inbound por canal. Es solo el mapa de identidades para enrutar; los datos de la persona viven en Odoo.
  - `live_interactions`: sesión, tipo (comentario sin coincidencia, reacción o mensaje) y fecha, con tiempo de retención.
  - `link_codes`: código `AR-XXXX`, claim, contacto, vencimiento y uso.
- **B:**
  - `users.whatsapp_phone` y `whatsapp_verified_at`;
  - `work_sites` y `work_site_supervisors`;
  - `wa_pending`: lo que el supervisor tiene pendiente de confirmar, con vencimiento;
  - el rol `supervisor`.

**Endpoints:**

- **A:**
  - `GET /live/sessions/:id/people` (compradores y prospectos de un live);
  - `GET /live/contacts?kind=` (con canal preferido y conversión);
  - en `PUT /live/settings`: enlace de WhatsApp, URL de privacidad y si se capturan reacciones.
- **B:**
  - `GET|POST|PUT /workforce/sites` y `PUT /workforce/sites/:id/supervisors`;
  - `POST /account/whatsapp/link`, que da el código para verificar el número del usuario;
  - `GET /workforce/staff?site=` y `GET /workforce/crews`.

**Odoo:**

- `andrho_core`: en `res.partner`, los campos canal preferido, fecha de consentimiento y canal de consentimiento, más las etiquetas "Cliente" y "Prospecto". Ahí sirven para cualquier aviso, no solo para los lives.
- `andrho_live_sale`:
  - separar `commenter_id` y `psid` en `andrho.live.buyer`;
  - agregar `wa_phone`;
  - ligar el contacto con la línea y con el live;
  - los prospectos de cada live.
- **Módulo nuevo `andrho_workforce`** (depende de `hr`):
  - `hr.employee` con su código interno y su sitio;
  - `andrho.crew` (integrantes, zona, quién reportó y cuándo) y su historial;
  - foto borrada al archivar al trabajador;
  - métodos `andrho_*` por JSON-RPC.
- Para instalarlo: reconstruir `andrho-odoo:19.0` y reiniciar contenedores. No es un servicio nuevo en el VPS y **no usa provision-client.sh**. Solo con aprobación.

**Panel** (en andrho-tracker-dashboard):

- En vivo: pestaña "Compradores y prospectos".
- Clientes y Prospectos: origen "En vivo" y canal preferido.
- Sección nueva **Personal**: sitios, personal por sitio, cuadrillas, ubicación, quién reportó y cuándo.
- Usuarios: rol supervisor y verificación de WhatsApp.

**Feature flags y planes:**

| Flag | Tipo | Planes |
|---|---|---|
| `WHATSAPP_ENABLED` | Global (variable de entorno) | — |
| `live_crm` (A1, A2, A4, A5, A6) | Por cuenta | Los que tienen `LiveSale`: Plataforma en adelante |
| `live_whatsapp` (A3) | Por cuenta | Pendiente de decidir (pregunta 3) |
| `workforce` (B) | Capacidad nueva | En órbita y Galaxy |

**Ramas:** `feat/whatsapp-base`, `feat/live-crm` y `feat/workforce`, en este orden. Las dos últimas salen de la primera. Nada se fusiona a `main` sin aprobación.

**Variables de entorno nuevas** (solo nombres): `WHATSAPP_ENABLED`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_BUSINESS_ACCOUNT_ID`, `WHATSAPP_TOKEN`, `PRIVACY_POLICY_URL`. La firma del webhook usa `META_APP_SECRET`, que ya existe.

**Pendiente por la verificación de Meta:**

- Messenger con compradores reales: acceso avanzado.
- El número de la tienda en A3: Tech Provider y Embedded Signup.
- Las plantillas de utilidad de Messenger.
- Los mensajes de Instagram.
- WhatsApp a más de 5 números (B queda pendiente solo si la verificación de la nota de la sección 3 sale mal).

---

## 5. Decisiones antes de implementar

1. **¿Cuándo se pone la etiqueta "Cliente"?** ¿Al hacer match, como se pidió, o al tocar "Sí"? Recomendación: al hacer match se crea el contacto como Prospecto, y pasa a Cliente al tocar "Sí". Así quien dice "No" no ensucia los clientes.
2. **¿Las reacciones cuentan como prospectos?** No se les puede escribir y son el dato más débil. Recomendación: apagadas por defecto, y que la tienda decida en Ajustes.
3. **A3 en producción:**
   - ¿Qué plan lo incluye? El catálogo dice que el "número propio" es solo de Galaxy.
   - ¿Se deja solo como prueba hasta tener Tech Provider? No se recomienda usar el número de AndRho para todas las tiendas.
4. **¿Instagram entra en esta rama** o después de Facebook? Hoy no hay nada de Instagram.
5. **Supervisor:**
   - ¿Rol nuevo `supervisor`, fuera de la escala, que en el panel solo ve Personal de sus sitios?
   - ¿Las obras quedan aparte de Sucursales y no cuentan contra el límite de sucursales del plan?
6. **Base común:** ¿una tercera rama `feat/whatsapp-base`, o dentro de la rama de A?

---

## Fuentes

- [Meta: Private Replies (Messenger)](https://developers.facebook.com/documentation/business-messaging/messenger-platform/discovery/private-replies)
- [Meta: Private Replies (Instagram)](https://developers.facebook.com/documentation/business-messaging/instagram-messaging/features/private-replies)
- [Meta: Live Video API, Interacting with Viewers](https://developers.facebook.com/docs/live-video-api/interact-with-viewers)
- [Meta: LiveVideo reactions](https://developers.facebook.com/docs/graph-api/reference/live-video/reactions)
- [Meta: WhatsApp opt-in](https://developers.facebook.com/docs/whatsapp/overview/getting-opt-in)
- [Meta: WhatsApp send messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages)
- [Retiro de etiquetas de Messenger (broadturbo)](https://www.broadturbo.com/en/messenger-rules/message-tags)
- [Retiro de etiquetas de Messenger (ManyChat)](https://community.manychat.com/product-updates/meta-s-deprecation-of-the-message-tags-feature-on-messenger-9010)
- [Retiro de etiquetas de Messenger (tryunlockdm)](https://www.tryunlockdm.com/blog/meta-message-tags-deprecation-2026-fix)
- [Número de prueba de WhatsApp (Wati)](https://www.wati.io/en/blog/test-whatsapp-message-sends-safely/)
- [Opt-in de WhatsApp (Infobip)](https://www.infobip.com/en/blog/how-to-collect-whatsapp-business-opt-ins)
