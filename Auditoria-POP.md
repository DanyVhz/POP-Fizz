# POP! Fizz · Auditoría profesional

**Resultado editorial de 7,41 a 8,11 sobre 10.** Media simple de 13 criterios, con la misma ponderación antes y después. Evaluación independiente con aspiración Awwwards. Las notas son juicios profesionales, sin jurado externo. En la última categoría, 10 significa máxima naturalidad.

| Criterio | Antes | Después | Motivo |
|---|---:|---:|---|
| Dirección artística | 8,6 | 8,6 | Identidad ácida reconocible. El salto al azul comercial sigue siendo abrupto. |
| Originalidad | 8,5 | 8,5 | El gesto de acumular y liberar presión vincula el producto con la navegación. |
| Tipografía y composición | 8,2 | 8,2 | Buen contraste de escalas. Persisten anotaciones pequeñas en horizontal. |
| UX | 7,4 | 8,3 | El teclado llega al destino y a la acción de añadir la caja completa. |
| Animación y microinteracciones | 8,5 | 8,5 | La respuesta física de la cámara supera en matices a la segunda mitad. |
| Narrativa y transiciones | 8,0 | 8,0 | Sabor compartido en el recorrido. La campaña fija Acid Lime rompe esa personalización. |
| Realismo 3D | 8,0 | 8,0 | Buen envase, anilla y giro. La luz del cartón y las sombras de contacto son aproximaciones. |
| Móvil | 7,6 | 8,0 | Controles de ficha más grandes. El hero requiere bastante desplazamiento en apaisado. |
| Rendimiento | 6,7 | 7,9 | Menos recursos iniciales y menor resolución adaptativa. Falta validar la GPU física. |
| Accesibilidad | 6,2 | 8,0 | Foco, salto, nombres y áreas táctiles corregidos. Falta prueba manual con lector de pantalla. |
| SEO | 4,0 | 8,0 | Metadatos de proyecto ficticio y generador de publicación. Dominio pendiente. |
| Código | 7,0 | 7,8 | Prueba de regresión repetible. Persisten estado global y reglas CSS superpuestas. |
| Naturalidad visual | 7,6 | 7,6 | Las etiquetas reales cohesionan el conjunto. Los macros y dos escenas sintéticas limitan la variedad editorial. |

## Defectos priorizados

- **Alta, corregida.** Los saltos dejaban el foco en el cuerpo del documento. Ahora llega al titular de la ficha o de la cámara. Se añadió un salto al archivo y se conserva la navegación al completar el pack.
- **Alta, corregida.** El modo 2D traía los recursos de WebGL. Se difirió su carga y la de las dos láminas fotográficas. En la versión por archivos, el arranque 2D a 1366 × 768 pasó de 3.813.699 a 685.072 bytes, un 82 % menos. Suma de archivos locales solicitados al inicio, sin compresión HTTP. El HTML portátil conserva todos los recursos.
- **Media, corregida.** Se resolvieron los avisos de rol, nombre accesible y tamaño de objetivo. En axe-core 4.14.1 se pasó de tres tipos de infracción a cero en ocho escaneos de la versión final. Se examinaron cuatro estados de la página en 1366 y 390 px con movimiento reducido y 2D. Esto no certifica conformidad WCAG.
- **Media, preparada.** Imagen social de 1200 × 630, favicon, Open Graph, tarjeta de X y JSON-LD WebSite. El proceso de publicación configura el dominio y el sitemap. Se validó en una carpeta de prueba sin desplegar.

## Pruebas y límites

Chromium 141 y Playwright, sin conexión. Se revisaron cinco tamaños desde 320 × 640 hasta 1366 × 768, incluido 844 × 390, sin desbordamiento horizontal del documento en los puntos medidos. Se probaron carga y liberación con teclado y toque, vuelta al inicio, selección y giro de lata, giro de caja, navegación por campaña, límite de 12, mezcla, carrito con dos packs distintos y una lata suelta, recarga, deshacer y almacenamiento bloqueado o corrupto.

La prueba reproducible verify.cjs pasó a 1366, 390 y 320 px en el proyecto, la vista portátil y la salida de publicación. No cubre por sí sola todas las pruebas anteriores.

Con cuatro hilos lógicos declarados, 8 GB declarados y CPU ralentizada 4×, el lienzo 3D del hero pasó de 720 × 720 a 650 × 650. Es un 18,5 % menos de píxeles. La GPU fue SwiftShader. No se midieron FPS en Intel UHD, RAM real del portátil ni Core Web Vitals en producción.

**Prioridad pendiente.** Medir el giro de la caja llena y la descarga de presión en el i3-10110U real. Después, probar Safari móvil y lector de pantalla, consolidar la cascada de estilos y revisar la campaña con fotografía propia. No se alcanzó el objetivo de 9 global ni el mínimo de 8 en todos los criterios.
