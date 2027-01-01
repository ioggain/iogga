# Este repositorio es el SITIO WEB de cuuplan (www.cuuplan.com)

**Aquí NO vive la app.**

| Proyecto | Repositorio | Dirección |
|---|---|---|
| **Sitio web de cuuplan** | `ioggain/iogga` ← *estás aquí* | www.cuuplan.com |
| **App de cuuplan** (PWA) | **`ioggain/iogga-app`** | iogga.com |
| **EdwCorp** | `ioggain/edwcorp` | — |

## Migración a cuuplan: dónde va

**Ya hecho y verificado en vivo:**

| | |
|---|---|
| `www.cuuplan.com` | Sirve el sitio, con certificado. Las 5 páginas en 200 |
| `cuuplan.com` | Sirve la app (Firebase ya tenía el dominio) |
| `iogga.com` | Sigue sirviendo la app, sin cambios |
| `www.iogga.com` | Reenvío 301 a `www.cuuplan.com`, puesto en GoDaddy |
| Correo de Zoho | Intacto: 3 MX, 2 SPF, DKIM y la verificación |

**Falta:**

- ~~**HTTPS del reenvío.**~~ **RESUELTO el 22 de diciembre.** GoDaddy ya
  emitió el certificado. Comprobado:
  `https://www.iogga.com` → **301** → `https://www.cuuplan.com/`, igual que
  `http://`. Con esto Googlebot ya puede ver la redirección, así que **ya
  tiene sentido pedir la reindexación y el cambio de dirección** en Search
  Console. Hasta hoy no servía de nada.
- ~~**Los enlaces a la app** siguen en `https://iogga.com`.~~ **Hecho el 22 de
  diciembre.** Las 11 apariciones visibles de `iogga.com` en `index.html` y
  `encuesta/index.html` pasaron a `cuuplan.com`: los botones de abrir la app,
  las instrucciones de instalación, el dato estructurado de la aplicación y
  la credencial «Dominio propio». El inicio de sesión desde `cuuplan.com` ya
  estaba confirmado, el dominio está en la lista de Firebase Auth y
  `arranque.ts` ya declara `CASA = 'https://cuuplan.com'`.
  `ioggain.github.io` en `ir/index.html` no se tocó: es el respaldo de Pages.
- **El correo** sigue en `edward@edwardhh.com`. Debe quedar
  **`contacto@cuuplan.com`**, pero solo cuando ese buzón exista:
  `cuuplan.com` todavía no tiene registros `MX`. Crearlos no toca nada del
  Zoho de `ceo@iogga.com`, que vive en otro dominio.
- **La app** (`ioggain/iogga-app`): 79 apariciones de `iogga.com` en código y
  configuración. Dos no se tocan nunca:
  - `src/lib/calendario.ts` — el UID `@iogga.com` ya está en los calendarios
    de la gente; cambiarlo duplica los eventos en vez de actualizarlos.
  - `functions/imagenes.js` — `BASE` se queda como está
    (`https://iogga.com/img/`). **Aquí decía que debía volverse relativo
    (`/img/`). Era un error.** El valor guardado se mete tal cual en
    `og:image` y `twitter:image` (`functions/publico.js:309` y `313`) y en el
    JSON-LD (`240`), y esas etiquetas exigen URL absoluta: con una ruta
    relativa se rompe la vista previa de cada foto nueva en WhatsApp,
    Facebook y Google. Para guardarlas relativas habría que hacer que
    `publico.js` las vuelva absolutas al armar la página, y eso es otro
    cambio con su propio riesgo. Tampoco se mueve a cuuplan.com: mezclar
    dominios deja dos formatos que mantener para siempre.

**Un apunte que toca al sitio de refilón** (el detalle va en el `CLAUDE.md`
de `iogga-app`, no aquí): del 3 al 22 de diciembre la app estuvo caída
porque el presupuesto de Google Cloud estaba en MXN 2 **como límite, no como
aviso**, y pausó las funciones. Importa aquí solo porque los botones del
sitio llevan a la app: si la app se apaga, esos botones llevan a algo roto.
Durante ese diagnóstico se afirmó que «un presupuesto solo avisa y no pausa
nada»; **era falso**.

**No borrar `iogga.com`, nunca.** La app guarda las fotos con la URL absoluta
`https://iogga.com/img/{huella}` dentro de Firestore. Ese dominio tiene que
quedarse pagado y redirigiendo para siempre.

**Limpieza pendiente:**

- **El código de autorización de `cuuplan.com` NO se puede regenerar hasta el
  17 de febrero de 2027.** GoDaddy no lo da en los primeros 60 días de un
  dominio. Queda anotado para esa fecha; hasta entonces no hay nada que
  hacer, aunque el código viejo haya quedado en un historial.
- **Token `cuuplan-dns` de la API de GoDaddy: sigue vivo.** No se revocó;
  vence solo el 28 de diciembre de 2026. Puede escribir DNS, así que conviene
  revocarlo a mano en vez de esperar a que caduque.

## Los videos del sitio

**Las tres escenas ya están, y la tarea programada que las hizo quedó
desactivada** (`trig_011uHBAVhUUMjAXwmMqoNkaX`, enabled=false). Corrió tres
noches seguidas a las 00:17 UTC, reclamando los 20 créditos diarios de
vidIQ y gastando 24 por escena. No hay nada pendiente de ella.

| Dónde | Archivo | Qué se ve |
|---|---|---|
| Portada | `header.mp4` / `header-movil.mp4` | Ella entra al café con el celular, la cámara se desplaza y sus amigas la saludan |
| Sección del problema | `escena2.mp4` | Aburrida en el sofá, le llega la notificación, se levanta corriendo a cambiarse |
| Sección de Negocios | `escena3.mp4` | El dueño del bistró publica su oferta, levanta la mirada y entran clientes |

Todos son metraje generado con MiniMax H3 (vidIQ), no fotografías animadas.

**Dos reglas que costaron caro aprender:**

1. **Nunca usar el filtro `zoompan` de ffmpeg.** Redondea la posición del
   recorte a píxeles enteros en cada cuadro y, con el zoom cambiando al
   mismo tiempo, produce un temblor visible en las líneas rectas. La
   primera portada se hizo así y hubo que rehacerla entera.
2. **El bucle se empalma, no se corta.** El final se funde con el
   principio en 0.35 s (split en 3, trim de cola y cabeza, xfade con
   offset 0, concat con el tramo de en medio). Sin eso, el ciclo da el
   brinco de un GIF.

Las dos escenas de sección **salen sin `src` en el HTML**. El guion del
final del archivo recorre `video[data-src]` y se lo pone cuando la sección
entra en pantalla, y las pausa al salir. Quien no baje hasta ahí no
descarga nada. Con el ahorro de datos encendido, sin JavaScript o con
`prefers-reduced-motion`, se quedan los pósteres y los videos no se piden.

**Pendiente, de la app y no del sitio:** las capturas del panel de negocio
(`assets/biz-ofertas.jpg` y `assets/biz-dash.jpg`) todavía muestran la
marca **«iogga»** dentro de la interfaz. En una página que ya es cuuplan,
eso se nota. Arreglarlo pide capturas nuevas de la app, así que el trabajo
vive en `ioggain/iogga-app`, no aquí.

## Autorizaciones automáticas

`.claude/settings.json` lleva reglas `permissions.allow` para git, ffmpeg,
curl, los guiones de armado y las herramientas de vidIQ y ElevenLabs. Sin
ellas, la sesión programada se detendría a pedir permiso con nadie
enfrente y se quedaría colgada.

No existe un «acepta todo» global en las sesiones de la nube: el modo
**Auto** se elige a mano en el menú junto al cuadro de texto, y **Bypass
permissions no se ofrece**. Lo único permanente son estas reglas por
comando, y solo las lee una sesión que tenga **un** repositorio.

## Si te pidieron trabajar en la app

**Estás en el repositorio equivocado.** La app —React, Vite, Firebase, la
carpeta `src/`, los pagos con Mercado Pago— vive en **`ioggain/iogga-app`**,
rama `main`. Ahí está su propio `CLAUDE.md` con las reglas del producto.

No copies la app a este repositorio ni empujes ramas de la app aquí: los dos
proyectos ya se cruzaron una vez por trabajar en el que no era.

## Qué sí vive aquí

El sitio público: `index.html`, `panel.html`, la lista de espera
(`apps-script/`), los textos legales y las imágenes de `assets/`.

## Ramas viejas que se pueden borrar

Quedaron de antes de separar los proyectos. No estorban, pero sobran:

- `respaldo/sitio-web-iogga` — **sigue ahí; se puede borrar sin riesgo.** Se
  comprobó con `git log origin/main..origin/respaldo/sitio-web-iogga`: no
  tiene ni un commit que `main` no tenga. No se pudo borrar desde la sesión
  en la nube (el proxy rechaza `git push --delete` y la ruta de la API que
  borra referencias). Se hace a mano en GitHub → Branches.

**`claude/ai-studio-app-features-rlth7p` NO SE BORRA.** Aquí decía que era
«la app, ya migrada a `iogga-app`». **Es falso.** Tiene 132 commits que
`main` no tiene, y ninguno de ellos existe en `iogga-app` —ni por
identificador ni por título: la app se rehízo allá con historial nuevo. Esta
rama es el único registro que queda de ese desarrollo. Una rama no estorba;
borrarla no tiene vuelta.
