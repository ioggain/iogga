# Este repositorio es el SITIO WEB de cuuplan (www.cuuplan.com)

**Aquí NO vive la app.**

| Proyecto | Repositorio | Dirección |
|---|---|---|
| **Sitio web de cuuplan** | `ioggain/iogga` ← *estás aquí* | www.cuuplan.com |
| **App de cuuplan** (PWA) | **`ioggain/iogga-app`** | iogga.com |
| **EdwCorp** | `ioggain/edwcorp` | — |

## Migración a cuuplan: lo que falta

El **nombre** ya está en todo el sitio. Las **direcciones** siguen siendo las
de hoy, a propósito: GitHub Pages sirve un solo dominio personalizado, así que
cambiar el `CNAME` antes de que exista el DNS de cuuplan.com dejaría las dos
direcciones caídas.

Cuando `cuuplan.com` ya apunte a GitHub Pages y Firebase tenga el dominio, hay
que cambiar de una sola pasada:

| Hoy | Debe quedar |
|---|---|
| `CNAME` → `www.cuuplan.com` | `www.cuuplan.com` |
| canonical, `og:url`, `sitemap.xml`, `robots.txt` | `www.cuuplan.com` |
| enlaces a la app → `https://iogga.com` | `https://cuuplan.com` |
| `edward@edwardhh.com` | **`contacto@cuuplan.com`** |

El correo entra **solo cuando ese buzón exista**: uno que rebota es peor que el
nombre viejo. Crearlo pide registros `MX` en `cuuplan.com`, que son
independientes de los de `iogga.com` — **no se toca nada del Zoho de
`ceo@iogga.com`**.

No borrar `iogga.com`, nunca: la app guarda las fotos con la URL absoluta
`https://iogga.com/img/{huella}` dentro de Firestore. Ese dominio tiene que
quedarse redirigiendo para siempre.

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
