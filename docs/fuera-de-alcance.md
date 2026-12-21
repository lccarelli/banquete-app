# Fuera de alcance

Lo que quedó afuera a propósito o falta verificar. Cuando algo se resuelve, se borra de acá.

## Del TP2, todavía sin pasar

- Perfil propio, editar perfil y perfil de otro cocinero.
- Recetas guardadas y compartidas.
- Buscador.
- Notificaciones (la campanita).
- Ingreso con Google.
- Dashboards de estadísticas y de usuarios.
- Fotos por paso de la preparación (hasta 5 por paso y 20 por receta).

## Limitaciones conocidas

- **Fotos huérfanas:** si las fotos suben a Storage pero falla la creación de la receta, quedan sin dueño. No hay limpieza.
- **Reglas y listas:** las reglas de Firestore no pueden recorrer listas. Controlan los topes de 40 ingredientes y pasos, pero cada ingrediente y cada paso los valida solo el dominio.
- **Contador del feed:** Ionic deja el feed guardado en memoria, así que al volver de una receta donde comentaste o diste me gusta, la tarjeta muestra el número viejo hasta recargar.
- **GIF:** al achicar las fotos se pasan a JPEG, así que un GIF animado queda quieto.
- **Avatar:** las recetas y los comentarios no guardan el avatar del autor.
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
