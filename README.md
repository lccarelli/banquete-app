# Banquete móvil

App de Banquete para iOS y Android: recetas de todos los días.

Ionic 9 · Angular 22 · Capacitor 9 · Vitest

## Correr

```bash
npm install
npm start
```

En desarrollo usa el backend local en `http://localhost:3001`. El backend acepta el origen `http://localhost:4200`, que es el puerto del servidor de desarrollo.

## Verificar

```bash
npm run check
```

Corre el chequeo de arquitectura, los tests y el build.

## Dispositivos

```bash
npm run build
npx cap sync
npx cap open android
npx cap open ios
```

## Arquitectura

Ver [docs/arquitectura.md](docs/arquitectura.md).
