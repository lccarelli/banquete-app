# ADR 0003: Comandos y queries

**Estado:** aceptada (2026-12-05)

## Contexto

Cada caso de uso tiene que ser fácil de encontrar, de probar y de cambiar, sin agregar ceremonia que no aporta nada.

## Decisión

- Un caso de uso por archivo, con un solo método `execute`.
- Las escrituras reciben un `Command` y aplican la regla del agregado antes de persistir.
- Las lecturas reciben una `Query`, salvo que no tengan parámetros.
- Por ahora las lecturas usan el mismo repositorio que las escrituras. Si una pantalla necesita una forma de datos propia, nace un puerto de lectura para ella.

## Consecuencias

- El nombre del archivo dice qué hace la app: `like-recipe.use-case.ts`, `get-feed.use-case.ts`.
- Los tests de casos de uso corren sin HTTP, con dobles de `testing/`.
