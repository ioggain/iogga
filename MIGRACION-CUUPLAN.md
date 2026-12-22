# Migración de marca: iogga → cuuplan

Plan de los cambios que **no están en el código**: los registros en consolas y
servicios de terceros. El código lo cambia Claude Code; esto se hace a mano en
pantalla.

Estado al 22 de diciembre de 2026.

---

## Regla general, vale para todo el documento

En todas las consolas se **AGREGA** el dominio nuevo. **Nunca se quita el viejo.**

`iogga.com` tiene que seguir funcionando para siempre: la app guarda las fotos
con la URL absoluta `https://iogga.com/img/{huella}` dentro de Firestore. El día
que ese dominio deje de responder, se rompen todas las fotos que ya existen.

El proyecto de Firebase se llama `iogga-b932b` y **ese identificador no se puede
cambiar**. Vive en el dominio de las funciones
(`us-central1-iogga-b932b.cloudfunctions.net`), en el bucket de fotos y en el
espejo `iogga-b932b.web.app`. Seguirá apareciendo en lugares técnicos aunque la
marca sea cuuplan. Migrar a un proyecto nuevo significaría mover usuarios, base
de datos y las cuentas de Stripe conectadas: es otro proyecto, no esta migración.

---

## Ya hecho (verificado en vivo)

| | |
|---|---|
| `www.cuuplan.com` | Sirve el sitio, con certificado |
| `cuuplan.com` | Sirve la app |
| `iogga.com` | Sigue sirviendo la app |
| `www.iogga.com` | Reenvío 301 a `www.cuuplan.com` (falta su certificado HTTPS) |
| Correo de Zoho | Intacto: 3 MX, 2 SPF, DKIM y verificación |

---

## Qué está conectado de verdad

Sacado del código, no de la memoria. Esta es la lista completa de servicios de
terceros que la app usa hoy.

| Servicio | Dónde vive su llave | ¿Le afecta el cambio de marca? |
|---|---|---|
| **Firebase** (login, base de datos, hosting, avisos) | `src/lib/firebase.ts` y la consola | **Sí** — bloque 1 |
| **Google Maps** | `VITE_GOOGLE_MAPS_KEY` | **Sí** — la llave está restringida por dominio |
| **Gemini** (la vigilancia con IA) | secreto `GEMINI_API_KEY` | No |
| **Mercado Pago** | secreto `MP_ACCESS_TOKEN` | Solo el nombre visible al cobrar |
| **Stripe** | en Firestore, en `config/stripe` | Solo el nombre visible al cobrar |
| **OpenStreetMap / Nominatim** | sin llave | No |
| **Unsplash** (imágenes) | sin llave | No |
| **GitHub Actions** (publicación y vigilancia) | secreto `FIREBASE_SERVICE_ACCOUNT` | No |
| **Fuentes de eventos** (Google News, El Diario, Tiempo, La Opción, OEM, Ichicult, Cultura Chihuahua, i2c, Suma Impacto) | sin llave, lectura pública | No |

Dos cosas que conviene saber:

- La llave de **Stripe** no está en una variable de entorno: vive en la base de
  datos, en `config/stripe`. Se pone desde el panel de administración.
- Existe una variable llamada **`IOGGA_FEE_PCT`** (la comisión). Tiene la marca
  vieja en el nombre pero no la ve nadie. Cambiarla pide tocar código y volver a
  configurarla en el servidor; no corre prisa.

### ⚠️ Lo que NUNCA se renombra, aunque diga iogga

Hay identificadores con la marca vieja que, si se cambian, **rompen a los
usuarios que ya existen**:

| Qué | Por qué |
|---|---|
| Las claves de `localStorage`: `iogga_arranco_ok`, `iogga_tutorial_completed`, `iogga_plan_draft`, `iogga_coords`, `iogga_authored_plans`, `iogga_accepted_plans`, `iogga_sel_counted` | Viven en el teléfono de cada persona. Renombrarlas hace que el tutorial reaparezca, que se pierdan los borradores y que la app olvide que este dominio ya funcionaba aquí |
| `UID:...@iogga.com` en `src/lib/calendario.ts` | Ya está en los calendarios de la gente. Cambiarlo duplica los eventos en vez de actualizarlos |
| `https://iogga.com/img/{huella}` guardado en Firestore | Son las fotos que ya existen. Por eso el dominio no se puede soltar nunca |
| El identificador del proyecto `iogga-b932b` | No se puede cambiar |

Si algún día hay que renombrar las claves de `localStorage`, se hace con un
puente: leer la vieja, escribir la nueva, y borrar la vieja. Nunca de golpe.

En cambio, los nombres de color de Tailwind (`iogga-primary`, `iogga-accent`,
`iogga-scrim` — más de 800 usos) sí se pueden renombrar sin riesgo: son solo
nombres de CSS y no los ve nadie.

---

## Bloque 1 — Lo que impide usar la app (urgente)

Mientras esto no esté, quien entre por `cuuplan.com` no puede iniciar sesión.

### 1.1 Dominios autorizados de Firebase Auth

`console.firebase.google.com` → proyecto **iogga-b932b** → Authentication →
Settings → **Authorized domains** → Add domain:

```
cuuplan.com
www.cuuplan.com
```

No borrar `iogga.com`, `iogga-b932b.web.app`, `iogga-b932b.firebaseapp.com` ni
`localhost`.

### 1.2 URI de redirección de OAuth

`console.cloud.google.com` → mismo proyecto → APIs y servicios → Credenciales →
el cliente OAuth de tipo **Web client** → URIs de redireccionamiento autorizados:

```
https://cuuplan.com/__/auth/handler
```

No borrar `https://iogga.com/__/auth/handler`.

### 1.3 Pantalla de consentimiento de OAuth

**Esto se olvida siempre y es lo que más se ve.** Es la pantalla que Google le
enseña a la persona al iniciar sesión: *"Acceder a ___ para continuar"*. Si ahí
dice iogga, cada usuario ve la marca vieja en el momento de mayor desconfianza.

`console.cloud.google.com` → APIs y servicios → **Pantalla de consentimiento de
OAuth**:

- **Nombre de la aplicación** → `cuuplan`
- **Logotipo** → el de cuuplan
- **Dominios autorizados** → agregar `cuuplan.com`
- **Página principal**, **Política de privacidad** y **Condiciones del servicio**
  → apuntar a `https://www.cuuplan.com/`, `/privacidad.html` y `/terminos.html`

### 1.4 Llave de Google Maps

Mismo lugar, en Credenciales → la llave de Maps → Restricciones de aplicación →
Referentes HTTP → agregar:

```
cuuplan.com/*
www.cuuplan.com/*
```

Sin esto los mapas dejan de cargar en el dominio nuevo. No borrar las de
`iogga.com`.

### 1.5 Nombre del proyecto en Firebase

El **identificador** `iogga-b932b` no se puede cambiar, pero el **nombre visible**
sí: Configuración del proyecto → Nombre del proyecto → `cuuplan`. Aparece en
correos de Firebase y en algunas pantallas de Google.

---

## Bloque 2 — Que las redes no la bloqueen (lo importante a mediano plazo)

`cuuplan.com` es un dominio **recién registrado**. Para los filtros de escuelas y
oficinas eso significa *"no sé qué es, no pasa"* — exactamente el problema que ya
se trabajó con iogga.com. **Hay que volver a hacer los seis envíos**, porque cada
proveedor tiene su propia lista y no se hablan entre ellos.

Dominios a enviar en **todos**:

```
cuuplan.com
www.cuuplan.com
```

Texto para pegar en la casilla de descripción o comentarios:

```
cuuplan is a local marketplace for the city of Chihuahua, Mexico. People post
plans (what they want to do) and local businesses publish offers that match
those plans. It works as a local business directory and deals platform.
It was previously known as iogga (iogga.com).

There is no chat or private messaging between users, no adult content, no
gambling, no file sharing and no downloads.

Please categorize as: Business / Economy (or Shopping).

Contact: omareduardo_@hotmail.com
```

En orden de importancia para México:

| # | Proveedor | Dónde | Categoría a pedir |
|---|---|---|---|
| 1 | **Fortinet (FortiGuard)** | `fortiguard.com/faq/wfratingsubmit` | Business |
| 2 | Palo Alto Networks | `urlfiltering.paloaltonetworks.com` | business-and-economy |
| 3 | Symantec / Blue Coat | `sitereview.bluecoat.com` | Business/Economy |
| 4 | Trend Micro | `global.sitesafety.trendmicro.com` | Business/Economy |
| 5 | McAfee / Skyhigh | `sitelookup.mcafee.com` | Business |
| 6 | Cisco Talos | `talosintelligence.com/reputation_center` | Business and Industry |

Cada petición la revisa una persona: tardan de 24 horas a una semana.

**Ojo con la categoría.** Si un revisor clasifica cuuplan como *"Social
Networking"* —tiene perfiles y seguidores—, esa categoría **sí** la bloquean las
escuelas. Hay que insistir en Business / Economy, que es lo que de verdad es.

**Comprobar que Google no la marcó:**
`transparencyreport.google.com/safe-browsing/search` → escribir `cuuplan.com`.
Debe decir que no hay problemas. Si Google marcara el sitio, todos los filtros
del mundo lo bloquearían de golpe.

**Zscaler** (`sitereview.zscaler.com`) deja consultar pero solo los clientes
pueden pedir cambios. Si una escuela dice que usa Zscaler, se le pide al
encargado de sistemas de esa escuela que lo mande él.

**Una semana después:** volver a cada buscador y comprobar que donde decía
*"Uncategorized"* o *"Newly Observed Domain"* ahora diga **Business**.

---

## Bloque 3 — Buscadores

### 3.1 Google Search Console

- Crear propiedad para `www.cuuplan.com` y para `cuuplan.com`
- Enviar el sitemap: `https://www.cuuplan.com/sitemap.xml`
- En la propiedad vieja `www.iogga.com` → Configuración → **Cambio de dirección**
  → apuntar a `www.cuuplan.com`. Esto le dice a Google que transfiera el
  posicionamiento en vez de tratarlo como un sitio nuevo.

### 3.2 Google Analytics

Admin → Flujos de datos → el flujo web → cambiar la URL a
`https://www.cuuplan.com`. El identificador de medición `G-KHPF9VBP5S` no cambia,
así que el histórico se conserva.

### 3.3 Vista previa al compartir

WhatsApp, Facebook y LinkedIn guardan en caché la imagen y el título viejos.
Forzar que la vuelvan a leer en `developers.facebook.com/tools/debug/` pegando
`https://www.cuuplan.com/` y dándole a *Scrape Again*.

---

## Bloque 4 — Pagos

Los webhooks **no usan el dominio**: apuntan a
`us-central1-iogga-b932b.cloudfunctions.net`, que sale del identificador del
proyecto. **No hay que tocar nada en los paneles de Mercado Pago ni de Stripe**
para que sigan funcionando.

Lo que sí conviene revisar, porque es lo que ve el cliente:

- **Stripe** → Configuración → Información pública: nombre del negocio, el que
  sale en el estado de cuenta, logo y color. Que digan cuuplan.
- **Mercado Pago** → el nombre de la aplicación en el panel de desarrollador.
- En el código ya está: `statement_descriptor: 'cuuplan'`.

---

## Bloque 5 — Correo: se queda en iogga por ahora

**Decisión del 22/12: los correos de `iogga.com` se conservan un tiempo.** La
migración a `contacto@cuuplan.com` se hará después, completa.

No hay nada que hacer aquí hoy. Cuando llegue el momento:

- `cuuplan.com` **no tiene registros MX**, así que hoy no recibe correo. Habrá que
  dar de alta el buzón en el proveedor y poner sus MX, SPF y DKIM en GoDaddy.
- Eso **no toca nada del Zoho de `ceo@iogga.com`**: son dominios distintos, con
  zonas DNS distintas.
- Ya existe un `_dmarc` con `p=quarantine` en `cuuplan.com` pero sin SPF ni MX.
  Si se usa correo ahí, hay que completar los tres o los mensajes caerán en spam.

Mientras tanto el sitio sigue mostrando el correo actual: uno que rebota es peor
que la marca vieja.

---

## Bloque 6 — Limpieza y seguridad

- **Regenerar el código de autorización de `cuuplan.com`** en GoDaddy →
  Configuración adicional → Código de autorización → Regenerar. El actual quedó
  expuesto en una conversación.
- **Borrar los tokens de la API de GoDaddy** (`developer.godaddy.com`) cuando
  termine la migración. Ya no hacen falta.
- **Pendiente de antes, sin relación con la marca pero sin resolver:** quitar el
  rol *Editor* de `firebase@flutterflow.io` en
  `console.cloud.google.com/iam-admin/iam?project=iogga-b932b`.
- **Alerta de gasto:** crear un presupuesto de 50 pesos con avisos al 50, 90 y
  100 % en `console.cloud.google.com/billing/budgets?project=iogga-b932b`.

---

## Bloque 7 — Para pensar, no urgente

- **El espejo `iogga-b932b.web.app`** sigue diciendo iogga y es la dirección que
  la app usa sola cuando la red bloquea el dominio principal. Firebase permite
  agregar un segundo sitio de Hosting, por ejemplo `cuuplan.web.app`, que sería
  un espejo con la marca correcta. Implica cambiar `DIRECCION_ALTERNA` en
  `src/lib/firebase.ts` y volver a catalogarlo en los seis filtros.
- **Los repositorios** siguen llamándose `ioggain/iogga` y `ioggain/iogga-app`.
  Renombrarlos conserva historial y GitHub deja una redirección, pero cambia la
  dirección de respaldo `ioggain.github.io/iogga/`, que está escrita a mano en
  `ir/index.html` del sitio. Decisión pendiente.
- **Redes sociales:** los perfiles son `@ioggain`. Se quitaron del sitio, pero
  las cuentas siguen con ese nombre.

---

## Orden sugerido

1. Bloque 1 completo. Sin eso la app no sirve en el dominio nuevo.
2. Bloque 2. Tarda una semana en surtir efecto, así que entre antes se mande,
   mejor.
3. Bloque 3, para no perder el posicionamiento que ya existe.
4. Bloques 4 y 6, que son revisiones rápidas.
5. Bloque 5 cuando se decida el proveedor de correo.
