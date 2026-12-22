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

- **HTTPS del reenvío. NO se está arreglando solo.** `http://www.iogga.com`
  da 301, pero `https://www.iogga.com` **rechaza la conexión** (comprobado el
  22 de diciembre, varios días después de ponerlo). Aquí decía «se arregla
  solo»: ya no vale esperar. Hay que entrar a GoDaddy, ver si el certificado
  del reenvío se emitió, y si lleva días sin emitirse, borrar el reenvío y
  volver a crearlo.
  Por qué importa más de lo que parece: Google tiene indexada la versión
  `https://`, así que Googlebot no puede ver el 301 y sigue mostrando un
  título viejo de prueba. Y peor, **toda persona que abra un enlace
  `https://www.iogga.com` guardado o indexado ve un error de conexión**, no
  una redirección. Pedir reindexación no sirve de nada hasta que esto se
  arregle.
- **Los enlaces a la app** en el sitio siguen en `https://iogga.com`. No
  moverlos a `cuuplan.com` hasta confirmar que el inicio de sesión funciona
  desde ese dominio: Firebase Auth tiene una lista de dominios autorizados y
  hay que ver si `cuuplan.com` está en ella.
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

- `claude/ai-studio-app-features-rlth7p` — la app, ya migrada a `iogga-app`
- `respaldo/sitio-web-iogga` — copia idéntica a `main`
