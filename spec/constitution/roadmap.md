# Roadmap del Proyecto

## Features

- [x] `001-proxy-forward-cache` — Iniciar servidor proxy con `--port` y `--origin`, añadiendo cabeceras `X-Cache: HIT/MISS`.
- [x] `002-clear-cache` — Funcionalidad de purga manual de caché mediante el parámetro `--clear-cache`.

## Criterios de Completitud por Feature

Cada feature se considera terminada cuando:

1. Su `spec.md` define criterios de aceptación verificables.
2. Su `plan.md` describe la modularización acordada.
3. Su `tasks.md` refleja el estado real de las tareas ejecutadas.
4. Existe cubrimiento de pruebas en `test/` y las pruebas pasan con `npm test`.
5. La documentación de implementación y rollback está en `docs/`.

## Historial de Roadmap

| Fecha       | Feature              | Estado      | Notas                                      |
|-------------|----------------------|-------------|--------------------------------------------|
| 2026-08-20  | 001-proxy-forward-cache | Completado | MISS en primera llamada, HIT en siguientes |
| 2026-08-20  | 002-clear-cache         | Completado | Purgado del directorio de caché en disco   |