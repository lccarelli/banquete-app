# Banquete móvil

App de Banquete para iOS y Android: recetas de todos los días.

Ionic 9 · Angular 22 · Capacitor 9 · Firebase (Auth, Firestore y Storage) · Vitest

## Correr en local

Necesita Java 21 para los emuladores de Firebase.

```bash
npm install
npm run emulators
npm run seed
npm start
```

`npm run seed` carga dos cocineros y doce recetas en el emulador, y muestra el correo y la clave de prueba. La consola de los emuladores queda en `http://localhost:4000`.

## Verificar

```bash
npm run check
```

Corre el chequeo de arquitectura, los tests de la app, los tests de las reglas de Firestore y el build.

## Ambientes

| Ambiente | Proyecto de Firebase | Build |
| --- | --- | --- |
| Local | `demo-banquete` (emuladores) | `ng serve` |
| Preview de cada PR | `banquete-preview` | `ng build --configuration preview` |
| Producción | `banquete-app` | `ng build` |

Los dos proyectos reales usan Firestore Standard en `southamerica-east1` y Authentication con correo y clave. Los alias de `.firebaserc` son `production` y `preview`.

## Deploy

Cada push a main corre CI y, si pasa, el workflow `Deploy` publica en `banquete-app` la web (Firebase Hosting), las reglas y los índices de Firestore, y prueba que https://banquete-app.web.app responda.

Necesita el secreto `FIREBASE_SERVICE_ACCOUNT_PRODUCTION` con la clave JSON de una cuenta de servicio con los roles Visualizador de Firebase, Administrador de Firebase Hosting, Administrador de reglas de Firebase, Administrador de índices de Cloud Datastore, Consumidor de Service Usage y Visualizador de claves de API.

Para volver a la versión anterior: consola de Firebase → Hosting → historial de versiones → Revertir. Las reglas se revierten con un PR.

## Dispositivos

```bash
npm run build
npx cap sync
npx cap open android
npx cap open ios
```

## Arquitectura

Ver [docs/arquitectura.md](docs/arquitectura.md). Lo que quedó afuera está en [docs/fuera-de-alcance.md](docs/fuera-de-alcance.md).
