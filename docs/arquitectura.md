# Arquitectura

Banquete móvil es una app Ionic + Angular + Capacitor sobre Firebase (Auth, Firestore y Storage), sin servidor propio. Se organiza por **contextos delimitados** y, dentro de cada uno, por **capas**. Cada caso de uso vive en su propio archivo.

## Contextos

| Contexto | Responsabilidad | Lenguaje |
| --- | --- | --- |
| `identity` | Crear la cuenta, ingresar, salir, recordar la sesión y mostrar y editar el perfil de un cocinero (nombre, sobre mí y foto en `cooks/{uid}/avatar`) | Cook, Username, CookProfile |
| `recipes` | Publicar, recorrer el feed, ver una receta, dar o quitar el me gusta y borrar | Recipe, NewRecipe, Ingredient, PreparationStep, RecipeFacts, Likes, Author, FeedOrder |
| `comments` | Escribir, editar y listar los comentarios de una receta | Comment, CommentAuthor, CurrentCook |
| `shared` | Núcleo compartido mínimo: `DomainError`, la conexión a Firebase, el autor con sesión y `FormSubmission` | |

Un contexto **nunca** importa otro. Cada uno tiene su propio modelo: el autor de una receta es un `Author` en `recipes` y un `Cook` en `identity`, aunque los dos describan a la misma persona. La unión ocurre solo en la raíz de composición: `app.config.ts`, `app.routes.ts` y `shell/` (las pestañas; la página de la receta, que junta `RecipeDetail` de `recipes` con `CommentsSection` de `comments`; y las de perfil, que juntan `CookProfileHeader` de `identity` con `RecipeList` de `recipes`, unidas por el nombre de usuario, que no cambia).

Las recetas guardadas viven en `cooks/{uid}/saved/{recipeId}` con `savedAt`; solo las lee y escribe su dueño, y solo se guarda una receta publicada. Mi recetario las muestra en la solapa "Guardadas" y saltea las que después se borraron.

## Capas

```
src/app/<contexto>/
├── domain/          entidades, value objects, errores y puertos de repositorio
├── application/     casos de uso, comandos, queries y puertos de servicios externos
├── infrastructure/  adaptadores de Firebase, mapeo de documentos y providers
├── presentation/    páginas, componentes, stores de signals y guards
└── testing/         dobles de prueba y constructores de datos
```

| Capa | Puede depender de | No puede |
| --- | --- | --- |
| domain | su propio domain y `shared/domain` | Angular, Firebase ni ningún otro paquete |
| application | domain y `@angular/core` (solo DI y signals) | Firebase, Ionic, Capacitor |
| infrastructure | domain, application y cualquier paquete | presentation |
| presentation | domain, application, `shared/presentation` e Ionic | infrastructure |

`npm run check:architecture` hace cumplir estas reglas y además controla que ningún archivo pase de 130 líneas ni tenga comentarios. `npm run check` corre ese chequeo, los tests de la app, los tests de las reglas de Firestore y el build.

## Comandos y queries

- **Escritura:** `XxxCommand` (datos) + `Xxx` (caso de uso con `execute(command)`). El caso de uso aplica la regla del dominio **antes** de persistir: `LikeRecipe` llama a `recipe.like()`, que rechaza un segundo me gusta, y recién después llama a `addLike`.
- **Lectura:** `GetXxxQuery` + `GetXxx`. Si la query no tiene parámetros, no hay objeto.

## Puertos y adaptadores

Los puertos son clases abstractas, porque en Angular sirven como token de inyección. Cada contexto los conecta en su `provideXxx()`:

```ts
{ provide: RecipeRepository, useClass: FirestoreRecipeRepository }
```

Los repositorios de agregados van en `domain/`. Los demás servicios externos (como la autenticación) van en `application/ports/`.

Los documentos de Firestore (`RecipeDocument`, `CookDocument`) se traducen al dominio en un solo lugar: `infrastructure/to-*.ts`. Los errores de Firebase se traducen a errores del dominio en `to-domain-error.ts`.

Las reglas de Firestore no pueden recorrer listas: controlan el autor, los campos, los textos, los topes de 40 ingredientes y pasos y que solo una receta lleve cuerpo. Cada ingrediente y cada paso los valida el dominio (`toNewRecipe`).

Las fotos se achican en el dispositivo (`shrink-photo.ts`, 1600 px en JPEG) y se suben a Storage en `cooks/{cookId}/recipes/{recipeId}/` antes de crear el documento. `firebase/storage.rules` limita la carpeta a su dueño, 2 MB e imágenes; `firestore.rules` exige que cada URL de `photoUrls` apunte a esa carpeta. Se eligen con un `input type="file"`, que en iOS y Android ya ofrece cámara o galería sin plugin.

El borrador de una publicación se guarda solo en el dispositivo, en IndexedDB y por cocinero, con sus fotos (puerto `RecipeDrafts`, adaptador `IndexedDbRecipeDrafts`). `RecipeDraftAutosave` lo recupera al abrir la pantalla y lo guarda mientras se escribe; `PublishRecipe` lo descarta al publicar.

Un comentario nuevo suma uno a `commentCount` de la receta en el mismo batch y deja su id en `lastCommentId`: así la regla de la receta puede comprobar que el contador sube solo junto con un comentario que no existía.

Borrar una receta es una baja: `removed` pasa a `true` con `removedAt`. Las reglas la esconden de toda lectura (el feed filtra `removed == false`, con índices compuestos en `firestore.indexes.json`) y la puede bajar quien la publicó o un cocinero con rol `admin`. `RemovedRecipes` avisa al feed guardado en memoria para que la saque sin recargar.

El cursor de paginación (`FeedCursor`) es opaco para el dominio: por dentro es el último documento de Firestore, pero nadie fuera de infraestructura lo sabe.

## Estado de pantalla

Cada página tiene su store de signals (`FeedStore`), provisto en el propio componente, así que vive mientras la página está abierta. El store orquesta casos de uso y no conoce Firebase.

## Cómo agregar una funcionalidad

Ejemplo: guardar una receta en el recetario.

1. **Dominio:** el comportamiento va en el agregado (`recipe.save()`) y en un value object si tiene regla (`Saves`), con su error (`RecipeAlreadySaved`). El repositorio suma `addSave(id)`. Test del dominio.
2. **Aplicación:** `save-recipe.command.ts` + `save-recipe.use-case.ts`. Test del caso de uso con `InMemoryRecipeRepository`.
3. **Infraestructura:** se implementa `addSave` en `FirestoreRecipeRepository` (un documento en `recipes/{id}/saves/{cookId}` y el contador en el mismo batch) y el mapeo en `to-recipe.ts`.
4. **Reglas:** se agrega la regla en `firebase/firestore.rules` y su test en `firestore.rules.spec.ts`. Si el test no falla con la regla sacada, el test no sirve.
5. **Presentación:** el store suma `toggleSave` y la tarjeta, el botón.
6. `npm run check`.

Un contexto nuevo (por ejemplo `comments`) copia la misma estructura de carpetas, suma su alias en `tsconfig.json` y en `scripts/check-architecture.mjs`, y registra su `provideComments()` en `app.config.ts`.

## Decisiones

- [ADR 0001: Ionic + Angular + Capacitor](adr/0001-ionic-angular-capacitor.md)
- [ADR 0002: Contextos y capas verificados](adr/0002-contextos-y-capas.md)
- [ADR 0003: Comandos y queries](adr/0003-comandos-y-queries.md)
- [ADR 0004: Firebase sin servidor propio](adr/0004-firebase-sin-servidor.md)
