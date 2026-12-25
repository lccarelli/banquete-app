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

| Ambiente           | Proyecto de Firebase         | Build                              |
| ------------------ | ---------------------------- | ---------------------------------- |
| Local              | `demo-banquete` (emuladores) | `ng serve`                         |
| Preview de cada PR | `banquete-preview`           | `ng build --configuration preview` |
| Producción         | `banquete-app`               | `ng build`                         |

Los dos proyectos reales usan Firestore Standard en `southamerica-east1` y Authentication con correo y clave. Los alias de `.firebaserc` son `production` y `preview`.

## Deploy

Cada push a main corre CI y, si pasa, el workflow `Deploy` publica en `banquete-app` la web (Firebase Hosting), las reglas y los índices de Firestore, y prueba que https://banquete-app.web.app responda.

Necesita el secreto `FIREBASE_SERVICE_ACCOUNT_PRODUCTION` con la clave JSON de una cuenta de servicio con los roles Visualizador de Firebase, Administrador de Firebase Hosting, Administrador de reglas de Firebase, Administrador de índices de Cloud Datastore, Consumidor de Service Usage y Visualizador de claves de API.

Para volver a la versión anterior: consola de Firebase → Hosting → historial de versiones → Revertir. Las reglas se revierten con un PR.

## Dispositivos

Instalación única en macOS: Xcode, Java 21, `brew install --cask android-commandlinetools`, `brew install mobile-dev-inc/tap/maestro`, el SDK de Android en `~/Library/Android/sdk` y un emulador llamado `banquete`.

```bash
npm run movil
npm run e2e:movil
```

`npm run movil` levanta los emuladores de Firebase con datos de prueba, compila la app y la abre en el simulador de iPhone y en el emulador de Android. Con `-- ios` o `-- android` abre uno solo. `BANQUETE_IOS_DEVICE` y `BANQUETE_AVD` eligen otro dispositivo.

Las dependencias de Android están fijadas en `android/app/gradle.lockfile` y `android/buildscript-gradle.lockfile`. Al actualizar Capacitor o un plugin, regeneralas con `cd android && ./gradlew buildEnvironment :app:dependencies --write-locks`.

`npm run e2e:movil` reinicia los datos y corre los flujos de `.maestro` en cada dispositivo abierto. Las capturas y el reporte quedan en `e2e/`. En cada PR, el workflow E2E móvil corre lo mismo en GitHub y sube las capturas como artefacto.

## Arquitectura

Ver [docs/arquitectura.md](docs/arquitectura.md). Lo que quedó afuera está en [docs/fuera-de-alcance.md](docs/fuera-de-alcance.md).
