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

## El presupuesto de Google Cloud SÍ puede apagar la app

La caída del 3 al 22 de diciembre —19 días sin fotos ni páginas públicas— la
causó el presupuesto llamado **«iogga»** del proyecto `iogga-b932b`: estaba
en **MXN 2** y marcado **como límite, no como aviso**. Al tocar el tope,
Cloud Run Functions se pausó. El 22 de diciembre se subió a **MXN 20 al mes**
y las 47 funciones volvieron solas.

**Aquí se afirmó dos veces que «un presupuesto de Google Cloud solo avisa y
no pausa nada». Era falso**, y por esa idea se buscó la causa en el sitio
equivocado (APIs apagadas, secretos, el contenedor) durante horas. Lo que lo
demostró fue cambiar el presupuesto y ver volver las funciones.

**Dos cosas que hay que tener claras:**

- **MXN 20 ≈ 1 dólar al mes.** Sigue siendo un tope muy bajo. Si se vuelve a
  tocar, la app se vuelve a apagar.
- **Un tope que pausa no es un aviso.** La app estuvo muerta 19 días y nadie
  se enteró. Si lo que se quiere es *saber* cuánto se gasta, el presupuesto
  debe quedar como **aviso** (con correo al tocar el 50%, 90% y 100%) y el
  gasto se controla por otro lado: la limpieza de imágenes en el despliegue y
  el tope de instancias, que ya están puestos en `iogga-app`.

**No borrar `iogga.com`, nunca.** La app guarda las fotos con la URL absoluta
`https://iogga.com/img/{huella}` dentro de Firestore. Ese dominio tiene que
quedarse pagado y redirigiendo para siempre.

**Limpieza pendiente:** regenerar el código de autorización de `cuuplan.com` en
GoDaddy, y borrar los tokens de la API al terminar la migración.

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
