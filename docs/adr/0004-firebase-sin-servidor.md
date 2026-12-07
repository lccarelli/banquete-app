# ADR 0004: Firebase sin servidor propio

**Estado:** aceptada (2026-12-07). Reemplaza el uso del backend NestJS + MongoDB del TP2.

## Contexto

Se quiere mantener solo la app: sin servidor, sin base de datos que administrar y en el plan gratis.

## Decisión

- **Firebase Auth** con correo y clave. La sesión la persiste el propio SDK (`indexedDBLocalPersistence`).
- **Firestore** como base: `cooks/{uid}`, `usernames/{username}`, `recipes/{id}` y `recipes/{id}/likes/{uid}`.
- SDK web de Firebase, sin AngularFire, que todavía no soporta Angular 22.
- Sin Cloud Functions, que exigen el plan Blaze. Las reglas del dominio que tienen que cumplirse en el servidor viven en `firebase/firestore.rules`:
  - el me gusta y su contador se escriben en el mismo batch, y la regla exige que se muevan juntos;
  - un me gusta por cocinero y receta (el documento de me gusta lleva el id del cocinero);
  - el usuario se reserva en `usernames` en la misma transacción que crea el perfil;
  - nadie se crea a sí mismo como administrador.
- Las reglas tienen tests contra el emulador (`npm run test:rules`).
- En desarrollo se usan los emuladores con el proyecto `demo-banquete`, sin cuenta ni red.

## Consecuencias

- Los datos del autor se copian en cada receta para no leer el perfil por cada tarjeta. Si un cocinero cambia el nombre, actualizar sus recetas es una tarea aparte.
- Saber si me gusta cada receta del feed cuesta una lectura por receta.
- Si alguna regla no se puede expresar en las reglas de Firestore, se evalúa el plan Blaze con Cloud Functions.
