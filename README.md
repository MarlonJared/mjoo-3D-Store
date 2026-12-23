# Marlon Craft

Catálogo de impresión 3D por encargo en Bogotá, Colombia. Permite explorar categorías y colecciones, preparar una solicitud de cotización y abrirla en WhatsApp con el texto preparado o copiarla para Instagram.

## Vista local

Abre `index.html` en un navegador. El sitio usa HTML, CSS y JavaScript sin dependencias ni compilación.

## Actualizar el catálogo

- Cada línea de productos en `catalogo.js` contiene un ID único de texto, título, autor, enlace, universos y categorías. Usa los nombres exactos de las categorías de index.html en groups. Los filtros de universo y tipo se generan a partir de themes y type. Usa display para mejorar el título visible sin perder el nombre original. Para un modelo nuevo añade la ficha y su miniatura en `assets/referencias/ID.webp` o su material propio.
- Guarda fotos y videos en `assets/` o en subcarpetas. Ejemplos válidos para una misma pieza son `2633008-01.jpg`, `2633008-02.mp4` o `2633008/detalle.webp`. También se admite el título original o traducido si es único. Se recomienda WebP y MP4 H.264.
- Ejecuta `node actualizar.cjs` en la raíz. Revisa los archivos sin asignar que indique la consola y recarga la web. Sube a GitHub el índice `medios.js` junto a los archivos de la tienda. Las referencias de MakerWorld solo aparecen en las fichas sin material propio. Revisa los permisos de uso de cada diseño e imagen.
- El sitio muestra 24 piezas por tanda. Las que tienen material propio salen primero. La carpeta local de organización está excluida de Git.

## Música

El botón de música reproduce y pausa `assets/origami.mp3` con el reproductor nativo del navegador. La pista está en bucle y se solicita al pulsar el botón.

[Origami de Scott Buckley](https://www.scottbuckley.com.au/library/origami/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mezcla original sin modificaciones. El reproductor inicia al 15 % de volumen.

## Idioma y apariencia

La tienda usa español o inglés según el idioma del navegador, con español como alternativa. El tema sigue al sistema hasta que el visitante elija uno. La selección manual se guarda en el navegador. En idiomas.js, englishTitles permite indicar el título inglés por ID si el título original está en otro idioma. Añade las nuevas etiquetas de filtros al diccionario translations.
