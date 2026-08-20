# Plan — Feature 001: Proxy Forward + Cache

**Objetivo:** Modularizar el proxy de reenvío con caché en tres piezas aisladas (`cli`, `proxy`, `cache`) coordinadas por `app.js`.

## Decisiones de Diseño

1. `app.js` únicamente orquesta: parsea, decide la rama (`--clear-cache` o `--port`/`--origin`) y captura errores en su único `try/catch`. Sin `async` ni `.run()`.
2. `src/lib/cli.js` expone `parseArguments(args)` — función pura sin efectos secundarios, con validación por argumento.
3. `src/lib/cache.js` centraliza la persistencia en disco:
   - Archivo JSON único (`cache.json`) dentro de `CACHE_DIR` (bajo el directorio temporal del sistema).
   - Entrada: `{ headers, body(Base64), timestamp, ttl }` keyed por URL completa.
   - API síncrona (`fs.readFileSync`/`writeFileSync`) para mantener el ciclo simple.
4. `src/lib/proxy.js` gestiona el reenvío:
   - `startProxyServer(port, origin)` crea el servidor y lo deja escuchando.
   - Decisión HIT/MISS delegada a `getCachedResponse` / `setCachedResponse` de `cache.js`.
   - Reenvío con `http.request`/`https.request` según el protocolo del origen.
   - Limpieza de cabeceras hop-by-hop para evitar tamaños de contenido incorrectos.

## Flujo por Petición

```
cliente → proxy (startProxyServer)
        → target = new URL(req.url, origin)
        → getCachedResponse(target.href)
             ├── HIT  → writeHead(200, ...X-Cache: HIT) → fin
             └── MISS → fetch al origen → setCachedResponse(...)
                     → writeHead(status, ...X-Cache: MISS) → fin
```

## Plan de Implementación

| Paso | Acción                                            | Archivo            |
|------|---------------------------------------------------|--------------------|
| 1    | Definir constantes (cabecera, rutas, TTL)          | `src/const/config.js` |
| 2    | Parser de argumentos con validación               | `src/lib/cli.js`   |
| 3    | Persistencia de caché (lectura/escritura/expiración) | `src/lib/cache.js` |
| 4    | Servidor y reenvío con X-Cache                    | `src/lib/proxy.js` |
| 5    | Coordinador `app.js` con manejo global de errores  | `app.js`           |
| 6    | Pruebas unitarias e integración                   | `test/*.test.js`   |