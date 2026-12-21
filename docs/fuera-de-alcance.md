# Fuera de alcance

Lo que quedó afuera a propósito o falta verificar. Cuando algo se resuelve, se borra de acá.

## Del TP2, todavía sin pasar

Relevado contra el código final del TP2 (rutas del front y módulos del back), no solo contra los documentos de planificación.

Funcionalidades:

- Recetas compartidas: elegir hasta 20 cocineros con un buscador, la solapa "Compartidas" con la marca "Nueva" y el contador de las que no viste.
- Orden "más guardadas" y "más compartidas" en el feed: hace falta un contador de cada una en la receta.
- Editar una receta propia (`publicaciones/:id/editar`).
- Buscador de recetas.
- Notificaciones (la campanita): comentario, me gusta y compartida, con leer, leer todas y borrar.
- Avisos push en el dispositivo (en el TP2, Web Push; acá serían avisos nativos).
- Ingreso con Google.
- Fotos por paso de la preparación (hasta 5 por paso y 20 por receta).
- Registro completo: nombre, apellido, fecha de nacimiento, descripción y repetir la clave. Hoy pide correo, clave, usuario y nombre visible.
- Ingresar con el nombre de usuario además del correo.

Administración:

- Dashboard de usuarios: listado, alta de usuarios con rol (incluida la cuenta docente), habilitar y deshabilitar. Un usuario deshabilitado no ingresa.
- Dashboard de estadísticas: recetas por cocinero, comentarios por día y por receta, ingresos por usuario, visitas a perfiles y me gusta por día. Hace falta registrar ingresos y visitas.

Propias de la web, a decidir si van en la app:

- Inicio para invitados con recetas de ejemplo y la receta pública sin cuenta (`publico/:id`).
- Home con tableros y el saludo.
- Instalar la PWA y el aviso de versión nueva: en la app los reemplazan las tiendas.
- Inglés además de español.
- Webhook de notificaciones.

## Limitaciones conocidas

- **Fotos huérfanas:** si las fotos suben a Storage pero falla la creación de la receta, quedan sin dueño. No hay limpieza.
- **Reglas y listas:** las reglas de Firestore no pueden recorrer listas. Controlan los topes de 40 ingredientes y pasos, pero cada ingrediente y cada paso los valida solo el dominio.
- **Contador del feed:** Ionic deja el feed guardado en memoria, así que al volver de una receta donde comentaste o diste me gusta, la tarjeta muestra el número viejo hasta recargar.
- **GIF:** al achicar las fotos se pasan a JPEG, así que un GIF animado queda quieto.
- **Datos del autor copiados:** las recetas y los comentarios guardan el nombre del autor al publicarse y no guardan su foto. Si el cocinero cambia su nombre, lo ya publicado sigue con el nombre viejo; en las tarjetas se ve la foto genérica.
- **Administradores:** no hay pantalla para nombrar uno; el rol `admin` se pone a mano en `cooks/{uid}` desde la consola de Firebase. El seed no crea ninguno.
- **Receta borrada:** sus fotos quedan en Storage y sus me gusta y comentarios en Firestore, ocultos junto con la receta.
- **`firestore.rules`:** pasa las 130 líneas. El chequeo de arquitectura no revisa archivos `.rules` y Firestore no permite partirlas.

## Falta verificar

- Reordenar pasos arrastrando: el arrastre automatizado no mueve los elementos de Ionic; probarlo a mano.
- Todo el flujo en iOS y Android reales: cámara o galería desde el `input type="file"`, la pantalla de publicar a pantalla completa y el borrador en IndexedDB.
- "Cargar más" con más de 10 comentarios.

## Para salir a producción

- Crear el proyecto real en la consola de Firebase y completar `src/environments/environment.ts`.
- Publicar las reglas de Firestore y Storage y los índices.
