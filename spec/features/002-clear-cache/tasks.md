# Tasks — Feature 002: Clear Cache

**Estado: COMPLETADO**

## Tareas Planificadas

- [x] T1. Implementar `handleClearCache` en `src/lib/cache.js` usando `fs.rmSync` con `recursive` y `force`.
- [x] T2. Añadir la rama `if (options.clearCache)` en `app.js`, con prioridad sobre el arranque del proxy.
- [x] T3. Ampliar `test/cache.test.js` con el caso «limpia toda la caché».
- [x] T4. Documentar en `docs/002-clear-cache.md` la implementación, pruebas y plan de rollback.

## Tareas de Verificación

- [x] V1. `npm test` — 10/10 pruebas en verde.
- [x] V2. Smoke test manual: `node app.js --clear-cache` elimina el directorio y confirma por consola.
- [x] V3. Verificación de que `--clear-cache` no requiere `--port`/`--origin`.

## Notas de Implementación

- `force: true` garantiza idempotencia: ejecutar el comando dos veces seguidas no lanza errores.
- La constante `CACHE_DIR` se reutiliza desde `src/const/config.js`, manteniendo una única fuente de verdad para la ruta.