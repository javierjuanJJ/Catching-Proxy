# Tasks — Feature 001: Proxy Forward + Cache

**Estado: COMPLETADO**

## Tareas Planificadas

- [x] T1. Crear `src/const/config.js` con constantes de caché (dir, archivo, `CACHE_HEADER`, `HOP_BY_HOP_HEADERS`, `CACHE_TTL_MS`).
- [x] T2. Implementar `parseArguments` en `src/lib/cli.js` soportando `--port`, `--origin` y validando valores.
- [x] T3. Implementar persistencia en `src/lib/cache.js`: `ensureCacheDir`, `readCache`, `writeCache`, `isExpired`, `getCachedResponse`, `setCachedResponse`.
- [x] T4. Implementar `startProxyServer` en `src/lib/proxy.js` con reenvío HTTP/HTTPS e inyección de `X-Cache: HIT/MISS`.
- [x] T5. Crear `app.js` como coordinador con un único `try/catch`, sin `async` ni `.run()`.
- [x] T6. Añadir pruebas en `test/cli.test.js`, `test/cache.test.js` y `test/proxy.test.js`.

## Tareas de Verificación

- [x] V1. `npm install` sin errores.
- [x] V2. `npm test` — 10/10 pruebas en verde.
- [x] V3. Smoke test manual: primera llamada `X-Cache: MISS`, segunda `X-Cache: HIT`, cuerpo reenviado correctamente.

## Notas de Implementación

- El cuerpo cacheado se guarda en Base64 y se reconstruye con `Buffer.from(body, 'base64')`.
- Las cabeceras hop-by-hop se filtran antes de cachear para evitar que `content-length` o `transfer-encoding` corrompan las respuestas servidas desde caché.
- `startProxyServer(0, ...)` permite puerto efímero (usado en las pruebas).