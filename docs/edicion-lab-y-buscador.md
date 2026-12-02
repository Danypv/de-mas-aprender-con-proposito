# Altas, cambios y bajas sincronizados

## DE+Lab en Pages CMS

En el repositorio privado `somosdemas-borradores`, usar **DE+Lab · Proyectos**.
Guardar modifica el catálogo único `content/settings/lab.json` y activa el publicador.
Se pueden editar el titular y sus palabras destacadas, crear tarjetas, cambiar textos,
imágenes y botones, desactivar un proyecto o eliminarlo de la lista.
Las rutas públicas pertenecen a `/lab/`; el buscador conserva su ruta oficial.
Una tarjeta nueva puede dejarse sin enlace hasta que su herramienta exista.
Agregar una tarjeta no crea el código de una herramienta nueva.

El publicador actualiza las tarjetas y regenera la búsqueda global. Cuando se retira
Ciencia en la ciudad del catálogo, el paquete deja de incluir su página, sus datos,
su índice y su entrada en el sitemap y en el buscador global. Los originales de
imágenes compartidas se conservan cuando otra página o el catálogo los referencia.
Los archivos que se retiran del proyecto quedan recuperables en el historial de GitHub.
No hay que editar el HTML ni mantener otra lista de tarjetas.

## Ciencia en la ciudad en Pages CMS

Abrir el repositorio `ciencia-en-la-ciudad` en Pages CMS.
**Buscador · Textos y selección** modifica `config/editorial.json`.

- El texto de presentación se comparte con los metadatos de la portada.
- Para retirar un artículo cosechado, añadir su DOI, URL completa o identificador
  `portal/id` a Artículos retirados. Quitar esa exclusión lo vuelve a incluir.
- Para retirar una revista, usar `portal/ruta`, por ejemplo `udea/iatreia`.
- Para retirar un portal, añadir su identificador a Portales retirados o
  desactivarlo en **Buscador · Portales y revistas**.
- Artículos añadidos por el editor permite registrar publicaciones con título,
  autores y enlace HTTPS. Eliminar una entrada retira esa aportación manual.
  Para corregir un artículo cosechado, excluir el original y añadir la ficha corregida.
- Eliminar todo el archivo editorial retira el contenido público del índice.

**Buscador · Portales y revistas** modifica `config/fuentes.toml`. Agregar una fuente
OAI permite cosechar sus revistas. Se necesita una nueva cosecha para obtener artículos
que aún no están guardados: usar el flujo semanal a mano o esperar al domingo.
Los cambios de selección sobre datos ya guardados no necesitan consultar los portales.

Todas las reglas se aplican antes de generar el índice, las facetas, los conteos,
las tablas, los gráficos y las exportaciones. Las bajas no borran la cosecha original.
Así se pueden revertir decisiones sin descargar todos los datos otra vez.
La dirección antigua de GitHub dirige al sitio oficial de DE+.

## Publicación

El flujo integrado reemplaza el paquete entero y vuelve a crear la búsqueda global.
La actualización semanal sigue el domingo a las 23:17 de Colombia. La comprobación
horaria integra cambios del repositorio del buscador en DE+. Los cambios aparecen
cuando termina la publicación, no en el instante de guardar. Una pestaña ya abierta
puede necesitar recargarse. No se controlan cachés de terceros ni copias descargadas.
