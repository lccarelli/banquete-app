# ADR 0002: Contextos y capas verificados

**Estado:** aceptada (2026-12-05)

## Contexto

Agregar o cambiar una funcionalidad no debería obligar a tocar código de otras. Las reglas de dependencia que solo están escritas se rompen sin que nadie lo note.

## Decisión

- Carpetas por contexto delimitado (`identity`, `recipes`), con las capas `domain`, `application`, `infrastructure` y `presentation`.
- El dominio es TypeScript puro. La aplicación solo usa la DI y los signals de Angular.
- Cada contexto tiene su propio modelo y nunca importa otro. `shared` contiene solo lo que ya usan los dos.
- `scripts/check-architecture.mjs`, sin dependencias, verifica las reglas, el tope de 130 líneas y la ausencia de comentarios.

## Consecuencias

- Una violación rompe `npm run check`.
- Algunos datos se repiten entre contextos (`Author` y `Cook`), a propósito.
- Una regla nueva de capas se agrega en `ALLOWED_LAYERS`.
