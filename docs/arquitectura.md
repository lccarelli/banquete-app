# Arquitectura

Banquete móvil es un cliente Ionic + Angular + Capacitor del backend NestJS de Banquete. Se organiza por **contextos delimitados** y, dentro de cada uno, por **capas**. Cada caso de uso vive en su propio archivo.

## Contextos

| Contexto | Responsabilidad | Lenguaje |
| --- | --- | --- |
| `identity` | Ingresar, salir y recordar la sesión del cocinero | Cook, Session |
| `recipes` | Recorrer el feed y dar o quitar el me gusta | Recipe, Likes, Author, FeedOrder |
| `shared` | Núcleo compartido mínimo: `DomainError` y `API_URL` | |

Un contexto **nunca** importa otro. Cada uno tiene su propio modelo: el autor de una receta es un `Author` en `recipes` y un `Cook` en `identity`, aunque los dos vengan del mismo usuario del backend. La unión ocurre solo en la raíz de composición (`app.config.ts`, `app.routes.ts`).

## Capas

```
src/app/<contexto>/
├── domain/          entidades, value objects, errores y puertos de repositorio
├── application/     casos de uso, comandos, queries y puertos de servicios externos
├── infrastructure/  adaptadores HTTP y de almacenamiento, mapeo de la API y providers
├── presentation/    páginas, componentes, stores de signals y guards
└── testing/         dobles de prueba y constructores de datos
```

| Capa | Puede depender de | No puede |
| --- | --- | --- |
| domain | su propio domain y `shared/domain` | Angular, RxJS, Capacitor ni ningún otro paquete |
| application | domain y `@angular/core` (solo DI y signals) | HTTP, Ionic, Capacitor |
| infrastructure | domain, application y cualquier paquete | presentation |
| presentation | domain, application e Ionic | infrastructure |

`npm run check:architecture` hace cumplir estas reglas y además controla que ningún archivo pase de 130 líneas ni tenga comentarios. `npm run check` corre ese chequeo, los tests y el build.

## Comandos y queries

- **Escritura:** `XxxCommand` (datos) + `Xxx` (caso de uso con `execute(command)`). El caso de uso aplica la regla del dominio **antes** de persistir: `LikeRecipe` llama a `recipe.like()`, que rechaza un segundo me gusta, y recién después llama a `addLike`.
- **Lectura:** `GetXxxQuery` + `GetXxx`. Si la query no tiene parámetros, no hay objeto.

## Puertos y adaptadores

Los puertos son clases abstractas, porque en Angular sirven como token de inyección. Cada contexto los conecta en su `provideXxx()`:

```ts
{ provide: RecipeRepository, useClass: HttpRecipeRepository }
```

Los repositorios de agregados van en `domain/`. Los demás servicios externos (autenticación, almacenamiento de la sesión) van en `application/ports/`.

La traducción del vocabulario de la API (`publicaciones`, `meGusta`, `titulo`) al del dominio ocurre en un solo lugar por contexto: `infrastructure/to-*.ts`.

## Estado de pantalla

Cada página tiene su store de signals (`FeedStore`), provisto en el propio componente, así que vive mientras la página está abierta. El store orquesta casos de uso y no conoce HTTP.

## Cómo agregar una funcionalidad

Ejemplo: guardar una receta en el recetario.

1. **Dominio:** el comportamiento va en el agregado (`recipe.save()`) y en un value object si tiene regla (`Saves`), con su error (`RecipeAlreadySaved`). El repositorio suma `addSave(id)`. Test del dominio.
2. **Aplicación:** `save-recipe.command.ts` + `save-recipe.use-case.ts`. Test del caso de uso con `InMemoryRecipeRepository`.
3. **Infraestructura:** se implementa `addSave` en `HttpRecipeRepository` (`POST /publicaciones/:id/guardar`) y el mapeo en `to-recipe.ts`.
4. **Presentación:** el store suma `toggleSave` y la tarjeta, el botón.
5. `npm run check`.

Un contexto nuevo (por ejemplo `comments`) copia la misma estructura de carpetas, suma su alias en `tsconfig.json` y en `scripts/check-architecture.mjs`, y registra su `provideComments()` en `app.config.ts`.

## Decisiones

- [ADR 0001: Ionic + Angular + Capacitor](adr/0001-ionic-angular-capacitor.md)
- [ADR 0002: Contextos y capas verificados](adr/0002-contextos-y-capas.md)
- [ADR 0003: Comandos y queries](adr/0003-comandos-y-queries.md)
