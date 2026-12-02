# de-mas-aprender-con-proposito
DE+ · Aprender con propósito. Filosofía, educación, lectura y cultura.

## DE+Lab

La página `/lab/` reúne los desarrollos del laboratorio. Su contenido está en `lab/index.html`, con estilos propios en `assets/lab.css` y la fotografía aprobada de «Ciencia en la ciudad» en `assets/imagenes/lab/`, con versiones WebP adaptadas a la pantalla. Comparte las fuentes, el amarillo `#ffb600`, los logotipos, el pie y el buscador global de DE+. El enlace desde la portada se incorporará en una etapa posterior.

Cada desarrollo tiene una sola ficha en la sección `desarrollos`. «Ciencia en la ciudad» se presenta en preparación y el botón «Explorar el proyecto» permanece desactivado hasta integrar el buscador. En ese momento se debe convertir en un enlace a su dirección verificada y actualizar el estado. Para añadir otros desarrollos, se pueden incorporar artículos a la misma sección, cada uno con su presentación y su destino. La página se conserva durante las publicaciones de Pages CMS y participa en el sitemap y la búsqueda del sitio.

## Imágenes adaptables

La publicación prepara copias adaptables de alta calidad de las imágenes locales de más de 32 KB que se usan en páginas públicas. Los originales de `assets/imagenes/blog` permanecen intactos. Las copias conservan el encuadre, la proporción, la transparencia y el perfil de color; no se amplían por encima de la resolución original. Se usa WebP cuando reduce el peso. Si el original ya es más eficiente a gran resolución, se preparan copias pequeñas en su propio formato y se conserva el original como candidato de máxima resolución. Los logotipos, las imágenes externas, las animaciones y los archivos pequeños conservan su tratamiento anterior.

`build:search` ejecuta antes la preparación de imágenes, después de generar todas las secciones y el sitemap. Por eso el mismo proceso funciona desde Pages CMS y en las comprobaciones del repositorio. También se puede ejecutar `npm run build:images`. Las páginas usan `picture`, con varias resoluciones y un tamaño según su contexto; el archivo original queda como alternativa. Se mantienen los atributos del `img` y los estilos existentes.

Las copias están en `assets/imagenes/responsivas`, con direcciones que cambian al sustituir la imagen. El manifiesto permite reutilizar copias verificadas y conservar una generación anterior para páginas en caché. Al retirar la última referencia pública se eliminan las copias generadas, conservando los originales. Las fuentes sociales y los datos estructurados siguen señalando al original de mayor resolución.

`npm run test:images` comprueba publicación, reemplazo, tamaños, orientación, transparencia, color, conservación de originales y retirada de las copias. `check:site` verifica también las variantes antes de publicar.

El buscador global usa Pagefind y se actualiza en la publicación de Pages CMS. Después de generar los contenidos y el sitemap, ejecutar `npm run build:search` y `npm run check:search`. El índice incluye las publicaciones públicas, las series, las colecciones y la presentación del proyecto; excluye borradores y copias antiguas de páginas.

`npm run test:search` comprueba texto completo, transcripciones y filtros con el motor real, además de nuevas publicaciones, ediciones, retiradas y cobertura. La interfaz comparte los estilos de DE+ y está disponible en todas las plantillas.

Las recomendaciones de «Para seguir pensando» se recalculan con `npm run build:latest`, después de generar las cuatro secciones. La primera tarjeta conserva la mayor afinidad temática; la segunda muestra la publicación más reciente entre las demás que comparten al menos un tema. No se repiten tarjetas, no se incluyen borradores y el bloque se oculta si no hay contenido afín. Los empates de afinidad se resuelven por fecha; los de fecha, por afinidad y dirección, para mantener una salida estable.

`npm run test:related` comprueba esta selección y la integración de Blog, Lecturas selectas, Video y Podcast con sus plantillas reales, incluidos los temas heredados, la retirada de episodios y los destinos o marcadores ausentes. El flujo `Comprobar sitio y recomendaciones` ejecuta las pruebas y la generación completa en cada push a `main` y en cada pull request. Este flujo valida el sitio sin publicar cambios.
# Ensayos

La franja del Blog también se genera automáticamente desde las publicaciones de `content/posts`. Reutiliza los componentes visuales de Ensayos y muestra la publicación más reciente por fecha, con su imagen horizontal, título y una presentación breve. El enlace a todas las publicaciones conduce al catálogo interno del Blog, donde se conserva el selector alfabético de temas y se agrupan variantes de mayúsculas o tildes. Editar o eliminar una publicación actualiza esta franja durante `build:latest`; `npm run test:home-blog` comprueba esos comportamientos.

Ensayos reúne textos que desarrollan ideas y abren preguntas. El Blog se presenta como un espacio de reflexiones breves sobre asuntos del presente.

La colección `content/essays` genera `/ensayos/` y las páginas individuales. `npm run build:essays` valida y genera el catálogo; `build:latest` actualiza la franja entre Lecturas selectas y Podcast y video. La portada elige la fecha de publicación más reciente, sin depender de una marca manual de destacado. Sin publicaciones muestra un aviso breve.

Los temas se seleccionan de una lista alfabética de quince opciones, incluidas Ciencia y Teología. La plantilla conserva las fuentes y los colores de DE+, presenta las portadas en 16:9 y admite un enlace HTTPS opcional junto a la firma. Dos párrafos centrales se destacan con una selección estable por dirección cuando el texto tiene al menos cinco párrafos elegibles; los textos más breves conservan su estructura.

El ciclo completo se ejecuta en el publicador privado de Pages CMS: aprobación, edición y eliminación actualizan páginas, portada, novedades, recomendaciones, redirecciones, sitemap y buscador global. El borrado se basa en `cms_source`, conserva publicaciones ajenas a Pages y retira también las direcciones anteriores del ensayo. Las imágenes compartidas se conservan para evitar afectar otras publicaciones.

`npm run test:essays` comprueba el ciclo editorial con contenido temporal. `test:search` comprueba consultas reales de Pagefind, incluyendo altas, cambios y retirada de ensayos. El publicador privado incorpora una prueba adicional de eliminación con cambio previo de dirección.


## Referencias opcionales

Las seis colecciones admiten `references` como texto Markdown opcional en el front matter. `scripts/references.mjs` genera un desplegable nativo cerrado después del contenido, solo cuando hay referencias. Conserva cursivas y enlaces; convierte URL y DOI completos en enlaces y aplica sangría francesa con `assets/referencias.css`. Las entradas se preparan en APA 7 y se pegan en orden alfabético, una por párrafo; no se generan ni se corrigen datos bibliográficos automáticamente.

El buscador incluye el texto de las referencias aunque el desplegable esté cerrado. Editar o vaciar el campo renueva la página y el índice; eliminar la publicación desde Pages retira también sus referencias. `test:references`, `test:search` y el publicador privado comprueban estas rutas con contenido temporal. Los destacados y tiempos de lectura siguen calculándose solo sobre el cuerpo principal.
# Portada editable desde Pages CMS

La primera franja conserva su composición, textos, botones, degradado y reglas de móvil. El apartado **Portada · Imagen principal** del editor permite subir una o varias fotos, ordenar la lista y activar o desactivar el carrusel. Con el carrusel desactivado se muestra la primera imagen activa; con una sola foto no se genera movimiento ni un botón adicional.

El publicador copia únicamente una configuración aprobada y sus imágenes. `build:search` prepara antes las fotos de portada con `scripts/portada.mjs`; por eso las publicaciones habituales conservan esta automatización. Se conservan los originales, los WebP ya optimizados y sus proporciones. Se puede indicar una foto o recorte alternativo para teléfono y ajustar por separado las posiciones horizontal y vertical, entre 0 y 100. Las versiones se eligen según el tamaño del marco, la proporción de la foto y la densidad de pantalla.

El cambio entre imágenes usa un fundido de 1,2 segundos. El control de pausa aparece solo cuando hay varias fotos. La rotación respeta el movimiento reducido y se detiene fuera de pantalla, en pestañas ocultas, al leer con teclado y al mantener el ratón sobre la franja. La siguiente foto se carga cuando hace falta y una descarga fallida no vacía la portada. El carrusel de novedades funciona de forma independiente.

`npm run test:portada` comprueba los dos modos, los encuadres, la carga diferida, la pausa y las sustituciones. `check:site` valida los archivos y la correspondencia con la configuración publicada.

El encuadre de las nuevas fotografías es automático por análisis de atención visual, tanto en computador como en teléfono. Las cariátides iniciales conservan su composición. Al quitar una foto de la lista y publicar, se eliminan sus originales gestionados y sus versiones si no están referenciados en otra publicación; las nuevas subidas aún no incorporadas a la lista se conservan. La limpieza del editor se confirma con un commit y no reescribe el historial. Una lista vacía conserva la franja y sus textos sobre el fondo de marca.


### Textos completos del buscador en Pages

En el Pages de `Danypv/somosdemas-borradores`, abre **Ciencia en la ciudad · Sobre el buscador** (`buscador_sobre`). Sus 16 apartados se editan con formato visual. El publicador copia `content/settings/buscador-sobre.json` a este repositorio y la construcción integrada lo aplica antes de generar la página y el índice global. Una lista o un texto vacío elimina el contenido anterior; el colector no lo restaura. Las cifras y las filas de revistas continúan siendo automáticas. La administración de las tarjetas permanece en **DE+Lab · Proyectos**.


### Franja de líneas de DE+ en la portada

En el Pages de `somosdemas-borradores`, la entrada **Portada · Franja de DE+Lab, Empresas y Campus** administra `content/settings/lineas.json`. Permite editar los textos y botones, reordenar, ocultar o retirar cada línea. Los vaciados y eliminaciones se reflejan tanto en la portada como en el buscador global sin recuperar textos antiguos. Ocultar esta franja no elimina las páginas de las líneas.

La marca utiliza siempre el isotipo oficial blanco y amarillo y las tipografías existentes. Las direcciones están vinculadas a cada línea y no se editan en Pages. Empresas y Campus se mantienen desactivadas hasta disponer de su página. La franja queda entre Novedades y Blog.

En el texto de la franja, un salto de línea separa la presentación en blanco del remate en amarillo. Se edita en el mismo campo de Pages; no requiere HTML.
