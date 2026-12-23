# MJOO 3D Store

Catálogo de impresión 3D por encargo en Bogotá, Colombia. Permite explorar categorías y colecciones, preparar una solicitud de cotización y copiarla para enviarla por Instagram.

## Vista local

Abre `index.html` en un navegador. El sitio usa HTML, CSS y JavaScript sin dependencias ni compilación.

## Actualizar el catálogo

- Edita las categorías y colecciones en `index.html`.
- Guarda las fotos y videos de producto en `assets/` y asócialos con cada categoría en `medios`, al inicio de `app.js`.
- Conserva las rutas relativas para que los recursos funcionen en GitHub Pages.

## Universos y música

En cada artículo del catálogo, el atributo `data-universos="Halo|Minecraft"` permite limitar sus temas. Sin ese atributo se puede consultar cualquier personalización.

El botón de música reproduce y pausa `assets/origami.mp3` con el reproductor nativo del navegador. La pista está en bucle y se solicita al pulsar el botón.

[Origami de Scott Buckley](https://www.scottbuckley.com.au/library/origami/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mezcla original sin modificaciones. El reproductor inicia al 15 % de volumen.
