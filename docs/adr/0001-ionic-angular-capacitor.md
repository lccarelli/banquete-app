# ADR 0001: Ionic + Angular + Capacitor

**Estado:** aceptada (2026-12-05)

## Contexto

Banquete ya tiene un frontend web en Angular. Se busca una app para iOS y Android con el mismo stack que se usa en el trabajo.

## Decisión

Angular 22 standalone y zoneless, Ionic 9 para los componentes móviles y Capacitor 9 para empaquetar.

## Consecuencias

- Se reusa el conocimiento de Angular.
- La UI es web dentro de un WebView. Si alguna pantalla necesita rendimiento nativo, se evalúa entonces.
- El presupuesto del bundle inicial sube a 2 MB, por Firestore, porque la app se instala y no se descarga en cada visita.
