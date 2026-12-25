# Prompts para continuar AndRho con Claude Code

> Para quien retoma el proyecto. Abre Claude Code en `~/AndRho` (la carpeta con
> todos los repos uno al lado del otro) y pega el prompt que necesites. Empieza
> **siempre** con el prompt 0 en una sesión nueva.
>
> Antes, lee [`CONTINUAR.md`](CONTINUAR.md). Los textos entre `<…>` los llenas
> tú.

---

## 0. Ponerse al día (siempre primero)

```text
Soy nuevo en el proyecto AndRho. Los repos están en ~/AndRho (andrho-api,
andrho-tracker-dashboard, andrho, andrho_odoo, WebTracker y la carpeta VPS).

1. Haz git pull --ff-only en cada repo.
2. Lee andrho-tracker-dashboard/docs/CONTINUAR.md completo y el recuadro
   "Cambios" de andrho-tracker-dashboard/docs/ecosistema.md.
3. Revisa git log de los últimos 15 días en andrho-api y
   andrho-tracker-dashboard.
4. Explícame en español, en menos de 30 líneas, cómo está el proyecto, qué
   cambió desde el 25 dic 2026 y qué pendientes siguen abiertos.

Reglas para toda la sesión:
- No hagas push a andrho (producción) sin que yo te lo diga explícitamente.
- Recuerda que andrho-api y su base son compartidos por dev y producción: un
  push a su main afecta a todos y los cobros son reales.
- No toques andrho_odoo: otro equipo trabaja ahí.
- Nunca me pidas llaves por el chat ni las imprimas; si hacen falta, léelas de
  un archivo local con permisos 600 que yo te indique.
- No hagas commit de secretos.
- Trabaja en ramas feat/<nombre> y haz merge --no-ff a main.
- Todo lo que vea el cliente va en español claro, sin tecnicismos.
```

---

## 1. Hacer un cambio y publicarlo en dev

```text
Quiero este cambio: <describe lo que quieres, desde el punto de vista del
cliente>.

Hazlo en una rama feat/<nombre> en el repo que corresponda (frontend en
andrho-tracker-dashboard, backend en andrho-api). Antes de escribir código,
dime en pocas líneas qué archivos vas a tocar y cómo. Después:
- compila y corre las pruebas (en andrho-api: GOTOOLCHAIN=auto go build ./... y
  go test de los paquetes tocados);
- si cambia algo visible, levanta el entorno local (CONTINUAR.md, sección 6) y
  revisa con capturas de pantalla que se ve bien;
- haz merge a main y push (esto publica en dev; si tocaste andrho-api, también
  afecta producción: avísame antes de hacer push a la API);
- espera el despliegue de Railway y confirma que el sitio de dev sirve el código
  nuevo.
Al final dime qué cambió y qué debo revisar en
andrho-tracker-dashboard-production.up.railway.app.
```

---

## 2. Pasar dev a producción

```text
Sube a producción lo que está en dev. Sigue "Pasar dev a producción" de
andrho-tracker-dashboard/docs/CONTINUAR.md (copia completa del main de
andrho-tracker-dashboard sobre el main de andrho, con worktree). Antes de
hacer push, muéstrame la lista de commits de dev que van a entrar desde el
último despliegue (busca el último commit "deploy: andrho-tracker-dashboard@…"
en andrho) y dime si alguno no lo hicimos nosotros. Después del push, espera el
despliegue del servicio andrho en Railway y verifica en https://andrho.com que
se sirve el código nuevo (busca en los archivos JS algún texto del cambio).
```

---

## 3. Revisar el primer cobro real

```text
Un cliente acaba de pagar (o intentó pagar). Revisa, sin cambiar nada:
1. En los logs de andrho-api (Railway), las líneas "billing:" de las últimas
   horas.
2. En la base de producción (CONTINUAR.md, "Entrar a la base de datos de
   producción"), con solo lecturas: account_plan (billing_status, failed_at,
   payment_ref) y billing_checkouts de esa cuenta, y billing_webhook_events
   recientes.
3. Si la cuenta tenía trabajos esperando el pago (provisioning_jobs en
   'esperando_pago'), si ya se liberaron.
Explícame qué pasó y si hay algo que corregir. La cuenta es <correo o nombre
del negocio>.
```

---

## 4. Factura electrónica (FEL)

```text
Necesitamos emitir factura electrónica (FEL, SAT Guatemala) por cada pago que
entra por Recurrente. Primero investiga, sin escribir código:
- si Recurrente puede emitir FEL por nosotros, o qué certificadores FEL tienen
  API (por ejemplo Infile, Digifact, Guatefacturas) y su costo aproximado;
- qué datos del cliente hacen falta (NIT o CF, nombre, dirección) y dónde los
  pediríamos en el registro o en "Tu pago";
- en qué momento emitir: al confirmar cada pago (webhook de Recurrente en
  andrho-api, internal/handlers/payments.go).
Dame una recomendación con pros y contras, y las preguntas que tengo que
decidir yo. No implementes hasta que elija.
```

---

## 5. Inventario con fotos

```text
Siguiente función: "Inventario con fotos". El negocio toma fotos de sus
estantes y productos desde el panel (Inventario), y la IA identifica cada
producto (nombre, cantidad visible y, si se puede, precio y categoría) para
cargarlo a su ERP.

Antes de programar:
1. Revisa cómo funciona hoy Inventario → "+ Agregar" (carga manual y por CSV
   con el ETL) en andrho-tracker-dashboard/public/dashboard/js/views y su
   endpoint en andrho-api, y cómo se llama a Claude en andrho-api/internal/ai.
2. Propón el flujo: subir fotos, que la IA proponga una lista editable, el
   dueño revisa y confirma, y se carga al ERP por el mismo camino del CSV
   (nada se carga sin que el dueño confirme).
3. Dime el costo aproximado por foto con el modelo que propongas y los límites
   por plan.
Espera mi OK al plan antes de implementar.
```

---

## 6. WhatsApp propio en producción

```text
Queremos activar en producción que cada tienda conecte su propio WhatsApp
(Embedded Signup de Meta). Lee andrho-api/docs/auditoria-whatsapp-por-cliente.md
y la sección del README de andrho-api sobre /whatsapp/business. Luego:
1. Lista qué variables faltan en Railway (andrho-api) para activarlo
   (WHATSAPP_EMBEDDED_SIGNUP_ENABLED, META_WA_ES_CONFIG_ID, etc.), solo por
   nombre, sin mostrar valores.
2. Dame la lista de pasos que debo hacer yo en Meta (configuración de Embedded
   Signup, dominio permitido, campos del webhook) y el plan de una prueba real
   con un número +502 que esté en WhatsApp Business (Coexistence).
No actives nada en producción hasta que yo confirme que la prueba salió bien.
```

---

## 7. Accesos directos a cada caja del POS

```text
El equipo de Odoo ya actualizó andrho_core para que _safe_next acepte
/pos/ui/<id>. Confírmalo leyendo el código en andrho_odoo (sin modificarlo) y
verifica que la imagen desplegada en la VPS ya lo tiene. Si es así, cambia el
acceso directo del POS en el Inicio del panel
(andrho-tracker-dashboard/public/dashboard/js/views/inicio.js) para que haya un
acceso por caja que abra directo esa caja, usando los points_of_sale de
GET /erp/branches. Publícalo en dev y avísame para revisarlo.
```

---

## 8. Respaldos de la VPS

```text
No hay respaldos de los ERP. Lee ~/AndRho/VPS-ESTADO.md y propón un plan de
respaldos para andrho-pg (todas las bases odoo_*), los volúmenes odoo-*-data y
/opt/andrho/clients: frecuencia, cuántas copias guardar, dónde guardarlas
fuera de la VPS y cómo probar una restauración. No ejecutes nada en la VPS
hasta que apruebe el plan. El correo (mailcow) no se toca.
```

---

## 9. Bloquear también en la API las cuentas en pausa

```text
Hoy, cuando un cobro mensual falla y pasan los 10 días de gracia, solo el
panel se pausa (andrho-api internal/billing/grace.go,
andrho-tracker-dashboard public/dashboard/js/views/pausa.js). Quiero que la
API también lo respete: con la cuenta en pausa, las rutas del panel que usa el
cliente responden 402, salvo /auth/*, /account/billing*, /erp/sso (el ERP sigue
funcionando) y todo lo que no sea del panel (webhooks, sitios públicos,
mensajes a compradores). Propón dónde ponerlo (un middleware) y la lista
exacta de rutas permitidas antes de implementarlo, con pruebas.
```

---

## 10. Investigar un error

```text
Pasa esto: <qué ves, en qué página, con qué cuenta y a qué hora>. Investiga la
causa sin cambiar nada todavía: revisa los logs del servicio en Railway, el
código involucrado y, si hace falta, la base de producción solo con lecturas.
Explícame la causa con evidencia (líneas de log, archivo:línea) y propón el
arreglo. Espera mi OK antes de tocar código o datos.
```

---

## 11. Actualizar esta documentación

```text
Revisa si andrho-tracker-dashboard/docs/CONTINUAR.md y docs/PROMPTS.md siguen
siendo ciertos comparando con el código y el git log desde su última
actualización. Corrige lo que haya cambiado (estado de cobros, WhatsApp,
pendientes, comandos), cambia la fecha de "Escrita el" y publícalo en dev.
```
