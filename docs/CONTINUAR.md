# Cómo continuar AndRho (guía para alguien nuevo)

> Escrita el 25 de diciembre de 2026 para que alguien que **no conoce el
> proyecto** pueda retomarlo. Léela completa antes de tocar nada. Aquí no hay
> secretos: solo dónde vive cada uno y a quién pedirlo.
>
> Los prompts listos para usar con Claude Code están en
> [`PROMPTS.md`](PROMPTS.md). El mapa técnico detallado está en
> [`ecosistema.md`](ecosistema.md) (su recuadro "Cambios" manda sobre el texto
> de abajo, que en partes describe el modelo viejo).

---

## 1. Qué es AndRho, en un minuto

AndRho es una plataforma para negocios de Guatemala (de todo tipo y tamaño).
Al registrarse, el negocio recibe:

- **Un ERP** (Odoo 19) ya instalado y configurado para él.
- **Un panel** (`andrho.com/dashboard/`) que junta ERP, ventas, inventario,
  sitio web y redes, con resúmenes y **sugerencias** que AndRho calcula (Go + R)
  y explica en español con IA (Claude).
- Opcionales: **sitio web** construido por un humano (un *Creator*), **venta en
  vivo** por Facebook, **WhatsApp** propio para hablar con sus compradores,
  **personal en obra** (supervisores que reportan por WhatsApp).

Regla de producto: **nada se ejecuta sin la aprobación del dueño**. AndRho
sugiere; el dueño acepta; lo ejecuta AndRho o un Creator.

Planes (quetzales al mes, IVA incluido): **Base Q249, Despegue Q499, En órbita
Q899, Galaxy Q1,799**. Sitio web aparte: básico Q1,500, tienda Q2,500, pro
Q4,000 de construcción (una vez) + Q199/mes. Pago anual = 11 meses por 12. La
fuente de verdad de precios es `andrho-api/internal/plans/catalog.go`.

---

## 2. Las piezas (repositorios)

Todos en GitHub bajo `IngeniosoHacker`, clonados uno al lado del otro en
`~/AndRho/`.

| Repo | Qué es | Se publica en |
|---|---|---|
| `andrho-tracker-dashboard` | **Desarrollo (dev)** del frontend: landing y registro (`web/`, React + Vite), panel del cliente (`public/dashboard/`, JavaScript sin framework), servidor Express (`src/`), plantilla de sitios de clientes (`sites/`) | Railway, servicio `andrho-tracker-dashboard` → `andrho-tracker-dashboard-production.up.railway.app` |
| `andrho` | **Producción** (andrho.com). Es una **copia exacta** de `andrho-tracker-dashboard`; no se edita a mano | Railway, servicio `andrho` → `andrho.com` |
| `andrho-api` | **Backend** en Go (Gin, pgx). Cuentas, JWT, registro, planes y cobros, aprovisionamiento del ERP, sugerencias, Meta, WhatsApp, lives. **Una sola instancia sirve a dev y a producción** | Railway, servicio `andrho-api` → `andrho-api-production.up.railway.app` |
| `WebTracker` | Recibe las visitas de los sitios (beacon `tracker.js`), SEO | Railway |
| `andrho_odoo` | Imagen Docker de Odoo 19 con los módulos de AndRho (`andrho_core`, `andrho_live_sale`, …) | Se construye en la VPS |
| `VPS/` (carpeta, no repo) | Scripts que crean el ERP de cada cliente | Copiada a `/opt/andrho/VPS` en la VPS |

Lo más importante de entender:

1. **Dev y producción comparten la API y la base de datos.** Un cambio en
   `andrho-api` afecta a los dos sitios a la vez. Un cobro hecho desde dev es
   real.
2. **El frontend sí tiene dos sitios.** Todo se hace primero en
   `andrho-tracker-dashboard` (dev); se copia a `andrho` (producción) solo
   cuando el dueño del proyecto lo aprueba.

---

## 3. Dónde corre todo

- **Railway**, proyecto **AndRho**: `andrho`, `andrho-tracker-dashboard`,
  `andrho-api`, `WebTracker`, `Postgres`, `Redis`. Proyecto **Clients**: el
  `sites-router` y un servicio por sitio de cliente. Cada `git push` a `main`
  despliega solo.
- **VPS** (Contabo, Debian 13, `169.58.44.162`): los ERP de los clientes (un
  contenedor `odoo-<id>` por cliente, Postgres `andrho-pg`), los scripts de R y
  el correo (mailcow). La API la controla **solo por SSH**. El estado y las
  reglas de la VPS están en `~/AndRho/VPS-ESTADO.md` (fuera de los repos):
  **léelo antes de tocar la VPS**. El correo (mailcow) no se toca.
- **Recurrente** (recurrente.com): cobros con tarjeta. Ya está en **dinero
  real** (ver sección 7).
- **Meta** (Facebook, Instagram, WhatsApp): app de AndRho en Meta for
  Developers. La conexión de WhatsApp propio está **apagada** en producción
  (ver sección 8).
- **DNS**: `andrho.com` está en Porkbun.

---

## 4. Accesos que necesitas (pídeselos al dueño del proyecto)

| Acceso | Para qué |
|---|---|
| GitHub, organización/usuario `IngeniosoHacker` | Clonar y hacer push |
| Railway, proyectos AndRho y Clients | Ver despliegues, variables y logs; entrar a la base de datos |
| VPS por SSH (llave propia; no compartas llaves) | ERP de los clientes |
| Recurrente (panel) | Cobros, reembolsos, webhooks |
| Meta for Developers / Business Manager | Facebook, Instagram, WhatsApp |
| Porkbun | DNS |

**Reglas de secretos (no negociables):**

- Nunca pegues llaves en chats, issues, commits ni documentos. Las llaves de
  Recurrente se pasan en un archivo local con permisos `600`
  (`~/AndRho/recurrente.env`, fuera de cualquier repo) y se cargan a Railway
  desde ahí sin imprimirlas.
- Nunca hagas commit de `.env`, credenciales ni llaves.
- Las variables de cada servicio viven en Railway. El significado de cada una
  está en `andrho-api/README.md` (sección *Environment variables*) y en
  `andrho-tracker-dashboard/README.md` (sección 3).

---

## 5. Cómo se trabaja (las reglas de la casa)

1. **Dev primero.** Cambios de frontend → `andrho-tracker-dashboard`. El dueño
   los revisa en el sitio de dev. Solo con su **OK explícito** se pasan a
   producción.
2. **Ramas:** crea `feat/<nombre>`, haz commit, luego
   `git checkout main && git pull --ff-only && git merge --no-ff feat/<nombre>`
   y `git push origin main feat/<nombre>`. Siempre `git pull --ff-only` antes de
   empezar: hay trabajo que se hace desde otras máquinas (la VPS tiene clones en
   `/root/`).
3. **`andrho-api` tiene un solo `main`**, compartido. Un push despliega para
   todos: pruébalo antes (`go build ./... && go test ./...`). El esquema de la
   base se migra solo al arrancar (`internal/db/schema.sql`, con
   `ADD COLUMN IF NOT EXISTS`; nunca borres columnas).
4. **Go:** el sistema puede tener una versión vieja; compila con
   `GOTOOLCHAIN=auto go build ./...`.
5. **No toques `andrho_odoo`** sin coordinar: el equipo de Odoo trabaja ahí en
   paralelo.
6. Cuando una función nueva sale, actualiza
   `andrho-api/internal/ai/context/andrho.md` (es lo que la IA sabe de AndRho).
7. Todo lo que ve el cliente está en **español de Guatemala**, claro y sin
   tecnicismos.

### Pasar dev a producción (solo con OK del dueño)

`andrho` no se edita: cada despliegue es un commit que deja su árbol idéntico
al `main` de `andrho-tracker-dashboard`.

```bash
cd ~/AndRho/andrho-tracker-dashboard && git fetch origin
D=$(git rev-parse --short origin/main)
cd ~/AndRho/andrho && git fetch origin
git worktree add --detach /tmp/andrho-deploy origin/main
cd /tmp/andrho-deploy
git fetch ~/AndRho/andrho-tracker-dashboard origin/main
git read-tree -u --reset FETCH_HEAD^{tree}
git commit -m "deploy: andrho-tracker-dashboard@$D (copia completa)"
git diff --quiet FETCH_HEAD HEAD && echo "idéntico a dev"
git push origin HEAD:main
cd ~/AndRho/andrho && git worktree remove /tmp/andrho-deploy
```

Antes de copiar revisa qué commits nuevos hay en dev
(`git log <último desplegado>..origin/main`): pueden ser de otra persona.
Después verifica en `andrho.com` que se sirve el código nuevo.

### Cambiar variables en Railway

Con la CLI (`npx @railway/cli@latest`, después de `railway login` y
`railway link` al proyecto AndRho):

- `railway variables -s andrho-api --set NOMBRE=valor` despliega solo.
- **Ojo:** `railway variable delete NOMBRE --service andrho-api` **no**
  redespliega. Después corre `railway redeploy --service andrho-api -y` y
  confirma.

### Entrar a la base de datos de producción

El Postgres de Railway no tiene acceso público. Con tu llave SSH registrada en
Railway:

```bash
npx @railway/cli@latest ssh config -s Postgres -i ~/.ssh/<tu_llave> --alias rw-pg --path /tmp/rw_ssh_config
ssh -F /tmp/rw_ssh_config rw-pg 'psql -U postgres -d railway' < consulta.sql
```

Para consultas con comillas, escribe un archivo `.sql` y pásalo por `<`. Es la
base de **producción**: lee antes de escribir, y usa `BEGIN; … ROLLBACK;` para
probar.

---

## 6. Correr todo en tu máquina

Necesitas Go, Node 20+, PostgreSQL y Docker (para Redis).

```bash
# Redis
docker run -d --rm --name andrho-redis -p 127.0.0.1:56379:6379 redis:7-alpine

# Postgres local (cualquier instancia); crea dos bases: andrho y tracker
createdb andrho; createdb tracker

# API (migra el esquema sola al arrancar)
cd ~/AndRho/andrho-api
GOTOOLCHAIN=auto go build -o /tmp/andrho-api .
PORT=58080 DATABASE_URL=postgres://localhost/andrho TRACKER_DATABASE_URL=postgres://localhost/tracker \
REDIS_URL=redis://127.0.0.1:56379 JWT_SECRET=dev-secret SECRETS_KEY=dev-secrets-key-0123456789abcdef0123 \
ALLOWED_ORIGINS='*' ANDRHO_ADMINS=tu@correo /tmp/andrho-api

# Panel y landing
cd ~/AndRho/andrho-tracker-dashboard
npm ci && npm --prefix web ci && npm --prefix web run build
PORT=58091 JWT_SECRET=dev-secret ANDRHO_API_URL=http://localhost:58080 \
DATABASE_URL=postgres://localhost/tracker node src/server.js
# → http://localhost:58091/signup.html y /dashboard/
```

- Sin `RECURRENTE_SECRET_KEY` no se cobra nada (las cuentas quedan "pendiente de
  pago"). **Nunca uses la llave real en local.** Recurrente tiene llaves de
  prueba (`sk_test_…`).
- Para trabajar solo en la landing o el registro: `npm --prefix web run dev`
  (Vite).
- Pruebas: `GOTOOLCHAIN=auto go test ./...` en la API. Algunas pruebas de
  integración se activan con una variable que apunta a un Postgres (por ejemplo
  `DISCOUNTS_IT_PG=postgres://…`); míralo al inicio de cada `*_integration_test.go`.

---

## 7. Cobros (Recurrente): cómo está hoy

- **Dinero real desde el 25 dic 2026.** En `andrho-api` (Railway):
  `RECURRENTE_SECRET_KEY` (llave real `sk_live_`),
  `RECURRENTE_WEBHOOK_SECRET` (webhook a
  `https://andrho-api-production.up.railway.app/webhooks/recurrente`, todos los
  eventos) y `PAY_BEFORE_PREPARE=true`. **No existe** `RECURRENTE_TEST_AMOUNT`
  (si se pone, todos los cobros pasan a ese monto en quetzales: solo para
  pruebas cortas).
- Cómo funciona:
  - Los precios salen del catálogo de la API; en Recurrente **no** hay
    productos creados: cada cobro se arma al momento.
  - El plan es un cobro recurrente; la construcción del sitio es un cobro
    aparte, de una vez (Recurrente no mezcla los dos en un checkout).
  - Solo tarjeta; el nombre y el correo del registro se llenan solos.
  - `PAY_BEFORE_PREPARE=true`: una cuenta nueva que tiene que pagar no recibe
    ERP, sitio ni WhatsApp hasta que pague.
  - Los pagos se confirman leyendo Recurrente (webhook o cuando el panel
    pregunta), nunca confiando en el navegador.
- **Cobro mensual fallido:** 10 días de gracia sin cargo extra (aviso en todo
  el panel); el día 11 el panel muestra **solo "Tu pago"** hasta que pague. El
  sitio, el ERP y los mensajes a sus compradores siguen funcionando. La pausa
  es solo del panel (la API no bloquea). Código: `andrho-api/internal/billing/grace.go`
  y `andrho-tracker-dashboard/public/dashboard/js/views/pausa.js`.
- **Códigos de descuento:** son nuestros (no de Recurrente). El equipo de AndRho
  los maneja en el panel, sección *Códigos*; los clientes, en *Clientes AndRho*.
- Una cuenta sin verificar en Recurrente tiene tope de Q500 por cobro: la cuenta
  ya debe estar verificada; si un cobro grande falla, revisa eso primero.
- **Todavía no se ha visto un cobro real de un cliente en producción.** Con el
  primero, confirma que la cuenta pasa sola a "Al día" y que el dinero llega al
  saldo de Recurrente.

---

## 8. WhatsApp y Meta: cómo está hoy

- **Canal de control** (el dueño y sus supervisores le escriben al número de
  AndRho): funciona desde cualquier WhatsApp, también el personal.
- **WhatsApp propio de la tienda** (sus compradores reciben mensajes desde el
  número de la tienda, nunca desde el de AndRho): construido con *Embedded
  Signup* de Meta, pero **apagado** en producción (falta
  `WHATSAPP_EMBEDDED_SIGNUP_ENABLED` y la prueba real con un número +502). Meta
  solo conecta números de **WhatsApp Business** o números nuevos; un WhatsApp
  personal no se puede conectar. Meta no ofrece una API para saber si un número
  es personal o Business, así que el panel muestra cómo pasarse gratis a
  WhatsApp Business.
- La auditoría y las decisiones están en
  `andrho-api/docs/auditoria-whatsapp-por-cliente.md`.
- **Regla:** los compradores de un cliente **nunca** deben ver "AndRho".

---

## 9. ERP (Odoo)

- Cada cliente tiene su contenedor `odoo-<id>`, su volumen, su base `odoo_<id>`
  y su usuario en `andrho-pg`, en la VPS. Hoy solo existe el de AndRho
  (`odoo-andrho`); los clientes de prueba se borraron el 24 dic 2026.
- El panel abre Odoo con un enlace de un solo uso (`POST /erp/sso`). Odoo solo
  acepta destinos que empiezan con `/odoo` o `/report/` (`_safe_next` en
  `andrho_core`).
- Los usuarios **operativos** (roles editor y viewer) entran directo a Odoo al
  iniciar sesión en andrho.com.
- Para llevar una versión nueva de los módulos hay que reconstruir la imagen y
  **recrear** los contenedores (reiniciar no basta) y correr `-u` en cada base.
  Coordínalo con el equipo de Odoo.

---

## 10. Pendientes (al 25 dic 2026)

En orden de prioridad sugerida:

1. **Vigilar el primer cobro real** (sección 7).
2. **Factura electrónica (FEL)** de cada pago: sin decidir proveedor ni flujo.
3. **WhatsApp propio en producción**: prueba real con un número +502 en
   WhatsApp Business, luego activar `WHATSAPP_EMBEDDED_SIGNUP_ENABLED` y las
   variables `META_*` que falten.
4. **Inventario con fotos** (siguiente función pedida): el negocio toma fotos de
   estantes y productos, la IA identifica cada producto (nombre, cantidad, quizá
   precio y categoría) y lo carga al ERP. Puede reusar la carga por CSV del
   panel (Inventario → "+ Agregar").
5. **Accesos directos a cada caja del POS** desde el Inicio: necesita que el
   equipo de Odoo deje pasar `/pos/ui/<id>` en `_safe_next`. Hoy el acceso
   directo abre la lista de cajas.
6. **Respaldos**: no hay respaldos automáticos de `andrho-pg`, de los volúmenes
   `odoo-*` ni de `/opt/andrho/clients`.
7. Decidir si se borran las cuentas de prueba `qa-integration-test` y
   `qa-integration-test-2` (en la base de producción). El repo `servitec-web`
   **no** se borra.
8. Opcional: que la API también bloquee las cuentas en pausa (hoy solo el
   panel).
9. Seguridad: restringir `ALLOWED_ORIGINS` de la API a los orígenes reales;
   rotar el token de GitHub de la VPS a uno de permisos finos.
10. Venta en vivo por TikTok: solo diseñada (`ecosistema.md` §6.7), con riesgos
    serios de términos de servicio.

---

## 11. Si algo se rompe

| Síntoma | Dónde mirar |
|---|---|
| El sitio no carga | Railway → servicio `andrho` (prod) o `andrho-tracker-dashboard` (dev) → Deployments / Logs |
| Errores de la API | Railway → `andrho-api` → Logs. Los cobros escriben líneas `billing:` |
| Un cobro no se confirmó | Recurrente → Webhooks (intentos y respuestas). `401 bad signature` = el secreto del webhook no coincide; `503` = falta `RECURRENTE_WEBHOOK_SECRET` |
| Un ERP no responde | VPS: `docker ps`, `docker logs odoo-<id>`; ver `VPS-ESTADO.md` |
| Una variable nueva no toma efecto | ¿Se redesplegó? (ver "Cambiar variables en Railway") |

---

## 12. Más documentación

- [`ecosistema.md`](ecosistema.md): mapa completo (planes, repos,
  infraestructura, flujos, riesgos).
- `andrho-api/README.md`: cada endpoint, cada variable y el contrato del JWT.
- `andrho-tracker-dashboard/README.md`: panel, landing y variables del frontend.
- `~/AndRho/VPS-ESTADO.md`, `VPS-MANUAL.md`, `ERP.md` (fuera de los repos, en
  la máquina del dueño): la VPS y el ERP. Pídelos.
- [`PROMPTS.md`](PROMPTS.md): prompts para continuar con Claude Code.
