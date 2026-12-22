# POP! Fizz · Auditoría profesional
Descomprime el ZIP y abre index.html en un navegador moderno. Funciona sin conexión, sin servidor y sin instalar dependencias.

- index.html contiene la estructura, el titular y las líneas técnicas.
- style.css controla composición, tipografía y adaptación móvil.
- app.js contiene sabores, paneles, carrito de demostración y partículas estáticas.
- assets incluye la lata Acid Lime, los SVG, las fuentes locales y sus licencias.

La imagen de respaldo 2D mide 320 × 404 px. Los textos de sabor y los datos del envase son ficticios. El carrito es local y no realiza compras.

## Fase 8 · Producto tridimensional

En la primera pantalla, pulsa el control 3D / 2D junto al código del lote para comparar ambas versiones. Arrastra la lata en horizontal para girarla y en vertical para inclinarla. Al desplazarte, la lata da una vuelta y vuelve al frente en la ficha. Al entrar en la cámara, la inclinación descubre la anilla. La descarga activa la palanca, el panel de apertura y el retroceso.

El modo automático usa WebGL 2 si está disponible. Con recursos limitados puede empezar en 2D o bajar la resolución y pasar a 2D durante el movimiento. Puedes probar 3D con el botón si el equipo admite WebGL. El ajuste de movimiento reducido conserva las vistas estáticas. El control de sonido y la navegación funcionan en ambos modos.

### Archivos editables

- volume.js conecta el modelo al arrastre, la carga, los sabores y el desplazamiento. No crea otro bucle de animación.
- model/can.js contiene la geometría, los materiales y los shaders de Three.js 0.180.0. La licencia se incluye en vendor/three-LICENSE.txt.
- model/maps contiene las cuatro texturas planas de 2048 × 1184. Las etiquetas son ilustrativas. El metal, los reflejos y la condensación se calculan en pantalla.
- vendor/vessel.js y vendor/prints.js son archivos generados que permiten abrir la web sin servidor.

### Solo para editar el modelo

Con Node instalado, dentro de model ejecuta npm install y, después de editar can.js o las texturas, npm run build. Para regenerar los mapas a partir del SVG, instala antes Chromium con npx playwright install chromium y ejecuta npm run labels seguido de npm run build. Desde la raíz del proyecto, node preview.cjs crea el HTML autónomo. Ninguno de estos pasos hace falta para ver la web.

## Fase 4 · Under Pressure

- Mantén pulsada la lata hasta que aparezca RELEASE! y suelta. Arrástrala en cualquier dirección para variar el impulso. Un toque breve abre el detalle.
- Con teclado, enfoca la lata con Tab. Mantén Espacio para cargar o pulsa Intro para abrir la ficha. Escape cancela la carga o cierra un panel.
- Prueba los cuatro sabores. En escritorio, pasa el puntero por las líneas del titular.
- El modo de movimiento reducido del sistema omite la introducción y la simulación. Se mantienen los controles y la selección de sabores.

motion.js coordina los resortes, las partículas, la tipografía, el arrastre y las transiciones. El lettering editable está dentro de index.html. GSAP 3.13.0 está incluido en vendor, con la licencia indicada en la cabecera de la librería y en https://gsap.com/standard-license. No hay compilación ni dependencias de red.

Pruebas en Chromium con conexión desactivada, versión autónoma y proyecto separado. Se comprobaron navegación, selector, carrito, ventanas, ratón, teclado, emulación táctil y movimiento reducido. No se midió el rendimiento en hardware móvil físico.

## Fase 5 · Breaking the Grid

Abre index.html directamente con Chrome, Edge, Firefox o Safari. Baja con la rueda, desliza el dedo fuera de la lata o usa «Scroll to break the grid». En la segunda sección se puede cambiar de sabor, abrir las anotaciones de presión y sabor y volver al inicio. El mismo elemento de producto recorre ambas secciones.

- grid.js controla la trayectoria, las anotaciones y la deformación de la retícula en Canvas. ScrollTrigger toma el progreso del desplazamiento. Lenis suaviza la rueda en dispositivos con puntero fino. Con movimiento reducido se cambia de composición sin interpolar.
- La fuente editorial es Archivo Black. Su licencia está en assets/archivo-OFL.txt. Lenis incluye su licencia MIT en vendor/LICENSE. ScrollTrigger se distribuye con GSAP.
- El botón de retorno conserva el sabor activo. La presión, el lote y los sabores son parte de la identidad ficticia. 

## Fase 6 · Pressure Chamber

Baja desde la ficha o pulsa «Pressure Chamber». El sabor se conserva entre secciones. En la cámara, la etiqueta inferior cambia de sabor y «Product file» vuelve a la ficha.

- Mantén pulsado «Release the Fizz» y suelta para descargar la presión. Con teclado usa Espacio o Intro. Un toque breve inicia un ciclo automático. Escape cancela la carga.
- El sonido se sintetiza localmente con Web Audio tras interactuar. Usa Sound para silenciarlo. Respeta la opción de movimiento reducido del sistema.
- chamber.js controla la geometría, los mandos y el sonido. grid.js gestiona el recorrido común. No se requieren servidor, compilación ni conexión.


## Fase 7 · POP! Press

Big Shoulders Display varía con la carga. Anybody cambia de anchura al pasar a la ficha. Space Grotesk organiza los controles y párrafos e IBM Plex Mono distingue las medidas. Se distribuyen localmente en assets con sus licencias OFL.

En la versión 2D, las cuatro etiquetas se dibujan en SVG sobre un único cuerpo de lata. Cada sabor tiene un patrón, nombre, índice y paleta propios. El metal de la tapa y la base conserva la resolución de la imagen de origen. Los textos y códigos de barras son ilustrativos. No son artes de imprenta.

- sleeves.js contiene los patrones, el sombreado y el registro de la etiqueta.
- index.html contiene el lettering de fondo y el sello vectorial de la lata.
- app.js define nombres, acentos, notas de sabor y ajuste del titular.
- Los archivos de movimiento conservan los recorridos y ciclos de presión de las fases anteriores.

## Fase 10 · POP! Archive

Abre index.html. En escritorio, [ARCHIVE] abre la colección y TASTING NOTES sube al capítulo 04. En móvil usa MENU. También puedes continuar el recorrido desde Pressure Chamber.

- Las flechas de What’s Inside? cambian el sabor en toda la web. En escritorio mueve el puntero sobre la fruta para ampliar el detalle.
- Selecciona una lata y arrástrala para girarla en 3D. Con teclado usa izquierda y derecha para elegir, arriba y abajo para girar e Inicio para centrar. VIEW CAN abre la ficha con acceso al carrito de prueba.
- archive.js conecta las dos secciones con el selector original. En el archivo solo la lata activa usa WebGL. Las vistas en reposo de assets/shelf*.webp se renderizaron con la geometría y los mapas originales. El ajuste 2D del hero se aplica también al archivo.
- (Hasta la fase 14) assets/taste.webp reunía las cuatro imágenes macro generadas para los perfiles sensoriales. Las notas son ilustrativas y no constituyen una lista de ingredientes.
- Para reconstruir el HTML portátil después de editar, ejecuta node preview.cjs en esta carpeta. No requiere instalar paquetes.

## Fase 11 · POP! Burst

Abre index.html sin conexión. Desde el menú principal, Shop lleva al configurador. Para ver la campaña directamente desde la caja, pulsa Street Series. En móvil también puedes acceder a ambas secciones desde Menu.

- En Built to Burst cambia el fotograma con las flechas o deslizando la imagen. assets/roll.webp contiene dos escenas sintéticas generadas con la lata Acid Lime como referencia.
- En Grab Your Fizz toca la imagen de una lata o pulsa + para añadirla. Usa − para quitarla. Mix all four reparte 12 latas entre los cuatro sabores. Fill remaining conserva la selección y completa los huecos priorizando los sabores menos representados.
- Arrastra la caja o usa las flechas izquierda y derecha con la caja enfocada. Inicio restaura el ángulo. En modo 2D o sin WebGL verás la distribución plana.
- Con 12 latas puedes añadir el pack. La selección queda lista para repetirla o modificarla. Reset solo vacía el configurador. El carrito agrupa las cajas de composición idéntica y cuenta latas individuales (dos cajas + una lata = 25).
- burst.js gestiona campaña, controles y animaciones. model/carton.js reutiliza la geometría y los materiales de can.js. Para editar la escena instala las dependencias de model con npm install y ejecuta npm run build dentro de model. Para actualizar la vista portátil, vuelve a la raíz del proyecto y ejecuta node preview.cjs.

## Fase 12 · Acabados y persistencia

La cesta y la mezcla en curso se guardan por separado en localStorage (pop.fizz.cart.v1 y pop.fizz.mix.v1). Abre la misma dirección en el mismo navegador para recuperarlas. Si el navegador bloquea el almacenamiento, la sesión sigue siendo funcional en memoria. Al abrir archivos locales, la persistencia puede variar entre navegadores y rutas. Para disponer de un origen estable también puedes ejecutar npx serve . en la carpeta y volver a abrir la misma URL.

El botón Undo del carrito restaura la última línea eliminada antes de cerrar el panel. Undo reset recupera la última mezcla vaciada antes de comenzar otra. Ninguna acción realiza pedidos o pagos.

En model/can.js las texturas se ajustan según el tamaño de visualización. Para generar de nuevo el HTML portátil ejecuta node preview.cjs después de actualizar el proyecto. El archivo resultante se llama POP-Audit-Preview.html.

## Fase 13 · Pruebas y publicación

- Abre index.html. Para comparar las rutas de renderizado, añade ?view=2d o ?view=3d a su URL. La opción 2D omite el motor y los mapas en la versión por archivos. El HTML portátil los lleva dentro para funcionar sin red.
- Consulta Auditoria-POP.md para ver el alcance y las limitaciones de las pruebas.
- Para repetir la prueba con Playwright desde el directorio principal usa npm install --prefix model, luego npx --prefix model playwright install chromium y node verify.cjs. La variable opcional CHROMIUM_PATH admite la ruta a un Chromium ya instalado. Para validar el HTML autónomo ejecuta node preview.cjs y node verify.cjs POP-Audit-Preview.html.
- Para preparar la publicación usa node publish.cjs seguido de la URL HTTPS definitiva, incluida su ruta con barra final. El comando prepara dist/ localmente. Usa una carpeta dist exclusiva para este proyecto. Genera la URL canónica, las direcciones sociales absolutas, los datos WebSite, sitemap.xml y, para un dominio raíz, robots.txt. Si alojas la web en una subcarpeta, administra robots.txt en la raíz del dominio.
- Publica solo el contenido de dist/ cuando corresponda. No hay transacciones, productos reales, precios ni opiniones de clientes. Los metadatos describen un proyecto creativo ficticio.


## Fase 14 · Apertura y pulido final

La visita empieza en la anilla de la misma lata del hero. No es un vídeo ni otro modelo: es el mismo lienzo y la misma geometría con otra proyección, y al terminar vuelve a su sitio.

- crack.js dirige el gesto, la secuencia y el retorno al hero. volume.js sigue calculando la pose. motion.js expone `pressure` para que el titular y las letras salgan con la descarga.
- model/fizz.js contiene el estampado de la tapa, el líquido, la condensación, el chorro, el gas y la espuma. Una sola llamada de dibujo para todas las partículas; se elimina de memoria al llegar al hero.
- model/can.js acepta `detail` (solo la lata del hero): anilla con borde enrollado, lengüeta, relieve y sombra de contacto. La cámara cercana es la función `lens`.
- Se abre tirando con ratón o dedo, con un clic o toque, con la rueda, o con Intro o Espacio. Se omite con Skip intro, Escape o bajando la página.
- No aparece con movimiento reducido, ahorro de datos, 2D, sin WebGL 2, con 2 hilos o menos, o si el modelo tarda más de 6,5 s. En esos casos se ve el hero original.
- Parámetro ?intro=0 para entrar directamente al hero.
- El sonido de la apertura está apagado hasta que se activa. Si se usa ese botón, la elección vale también para Pressure Chamber.
- grid.js adelanta la ficha para que no quede la pantalla vacía al salir del hero. chamber.js abre la cámara con un iris en lugar de fundir a gris.
- Los titulares ajustados descuentan el tracking final (inkWidth en app.js).

## Fase 15 · Pase comercial

- catalog.js reúne lo que debe rellenar una tienda real: precios, moneda, enlace de pago, contacto, redes, ingredientes y valores nutricionales. Lo que está vacío no aparece en la web. El total en dinero solo sale si están todos los precios que intervienen.
- Ficha de producto con tres fotos por sabor, cantidad, cambio de sabor y notas. Carrito y menú laterales. Selector de sabores con foto.
- shop.js muestra una barra fija con navegación y carrito a partir de What's Inside.
- What's Inside, Flavor Archive y la barra permiten comprar sin volver al inicio.
- La campaña tiene tres fotogramas (array campaign). El primero es un render de los cuatro sabores, con versión vertical para móvil.
- Imágenes: assets/shot-*.webp y film2*.webp son renders de model/can.js. taste0-3.webp y film0-1.webp proceden de las imágenes originales taste.webp y roll.webp, separadas, ampliadas y con el fondo igualado.
- El acento de Carbon Black pasa de gris a lavanda, el color de su propia etiqueta.
- verify.cjs usa la barra fija y admite el hueco reservado para la barra de desplazamiento.
