# ADR 0001: Ionic + Angular + Capacitor

**Estado:** aceptada (2026-12-05)

## Contexto

Banquete ya tiene un frontend web en Angular y una API en NestJS. Se busca una app para iOS y Android con el mismo stack que se usa en el trabajo.

## Decisión

Angular 22 standalone y zoneless, Ionic 9 para los componentes móviles y Capacitor 9 para empaquetar. La sesión se guarda con `@capacitor/preferences`. `CapacitorHttp` está habilitado para que en el dispositivo las llamadas salgan por la capa nativa y no las frene el CORS del backend, que solo acepta el origen web.

## Consecuencias

- Se reusa el conocimiento de Angular y de los contratos de la API.
- La UI es web dentro de un WebView. Si alguna pantalla necesita rendimiento nativo, se evalúa entonces.
- El presupuesto del bundle inicial sube a 1 MB porque la app se instala, no se descarga en cada visita.
