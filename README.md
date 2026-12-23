# MJOO 3D Store

Catálogo de impresión 3D por encargo en Bogotá, Colombia. Permite explorar categorías y colecciones, preparar una solicitud de cotización y copiarla para enviarla por Instagram.

## Vista local

Abre `index.html` en un navegador. El sitio usa HTML, CSS y JavaScript sin dependencias ni compilación.

## Actualizar el catálogo

- Cada línea de productos en `catalogo.js` contiene un ID único de texto, título, autor, enlace, universos y categorías. Usa los nombres exactos de los filtros en `index.html`. Para un modelo nuevo añade la ficha y su miniatura en `assets/referencias/ID.webp` o su material propio.
- Guarda fotos y videos en `assets/` o en subcarpetas. Ejemplos válidos para una misma pieza son `2633008-01.jpg`, `2633008-02.mp4` o `2633008/detalle.webp`. También se admite el título original o traducido si es único. Se recomienda WebP y MP4 H.264.
- Ejecuta `node actualizar.cjs` en la raíz. Revisa los archivos sin asignar que indique la consola y recarga la web. Sube a GitHub el índice `medios.js` junto a los archivos de la tienda. Las referencias de MakerWorld solo aparecen en las fichas sin material propio. Revisa los permisos de uso de cada diseño e imagen.
- El sitio muestra 24 piezas por tanda. Las que tienen material propio salen primero. La carpeta local de organización está excluida de Git.

## Dimensiones y plazos

Guarda la duración del perfil elegido en `minutosImpresion` por ID. Hasta 720 minutos se estima 1 día hábil y por encima de 720 se estiman 2. Sin duración se muestra el rango de 1 a 2 días hábiles. Un plazo de elaboración explícito en la ficha tiene prioridad. Se excluyen sábados, domingos y festivos. El envío se confirma aparte.

En fichas.js se configuran los plazos generales y las excepciones por ID. Las medidas se registran en centímetros como [largo, ancho, alto]. Para elaboración y envío se usa [mínimo, máximo] en días o [días] para un plazo único. El envío empieza al terminar la elaboración. El total suma ambos rangos. Usa habiles en verdadero para días hábiles o falso para calendario y zona para el destino de envío. Si faltan datos se indican al cotizar.

Para importar un Excel conviene tener ID, título, largo, ancho, alto, unidad, elaboración mínima y máxima, envío mínimo y máximo, destino y tipo de día. Se puede adaptar el formato al archivo original.

## Música

El botón de música reproduce y pausa `assets/origami.mp3` con el reproductor nativo del navegador. La pista está en bucle y se solicita al pulsar el botón.

[Origami de Scott Buckley](https://www.scottbuckley.com.au/library/origami/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mezcla original sin modificaciones. El reproductor inicia al 15 % de volumen.
