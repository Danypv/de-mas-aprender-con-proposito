# Ciencia en la ciudad dentro de DE+Lab

Dirección prevista: https://somosdemas.com/lab/ciencia-en-la-ciudad/

El repositorio `Danypv/ciencia-en-la-ciudad` conserva el código, los datos y su
actualización semanal. No se modifica el cron `17 4 * * 1`: domingo, 11:17 p. m.
en Colombia. La dirección de GitHub Pages sigue disponible como respaldo.

`publicar-lab.yml` construye el sitio principal completo y añade el buscador en
`lab/ciencia-en-la-ciudad/`. Lee versiones concretas de las ramas `main` y `datos`
del buscador, ejecuta sus pruebas y reconstruye el índice sin volver a cosechar.
Valida el número de publicaciones y la existencia de cada fragmento antes de subir
el artefacto. Si una validación falla, la publicación anterior sigue disponible.

Se ejecuta con cada cambio en `main`, a mano y cada hora (minuto 47 UTC).
La comprobación horaria solo construye si las versiones publicadas cambiaron.
Esto incorpora la cosecha cuando termina, sin suponer cuánto tardará ni necesitar
credenciales que permitan escribir entre repositorios. GitHub puede retrasar las
ejecuciones programadas. El registro de versiones queda en
`/lab/ciencia-en-la-ciudad/publicacion.json`.

## Activación única

1. Esperar a que la primera ejecución de **Publicar DE+ con Ciencia en la ciudad**
   termine de construir y validar el artefacto.
2. En **este repositorio principal**, abrir **Settings → Pages → Build and
   deployment → Source**, seleccionar **GitHub Actions**. Conservar
   **Custom domain: somosdemas.com** y HTTPS.
3. Ejecutar **Publicar DE+ con Ciencia en la ciudad → Run workflow**, o esperar
   a la próxima comprobación horaria.
4. Verificar portada DE+, DE+Lab, búsqueda y método en la nueva dirección.

Mientras Pages siga en publicación desde una rama, el flujo construye y valida
en los cambios de código, pero omite el despliegue. La página actual no cambia.
La tarjeta de DE+Lab solo se activa en el paquete que contiene el buscador completo.
Los enlaces canónicos, la dirección para citar y el sitemap se adaptan en ese paquete.

El flujo de publicación de contenidos del repositorio de borradores sigue
escribiendo en `main`; ese cambio activa la publicación integrada. No añadir otro
flujo que publique únicamente la portada, porque sustituiría el paquete completo.
