# Plan — Feature 002: Clear Cache

**Objetivo:** Exponer una acción de purga total de la caché desde la CLI, sin arrancar el servidor proxy.

## Decisiones de Diseño

1. `handleClearCache` vive en `src/lib/cache.js`, junto al resto de la gestión de persistencia (cohesión de responsabilidad).
2. El borrado usa `fs.rmSync(CACHE_DIR, { recursive: true, force: true })`:
   - `recursive: true` elimina el directorio con todo su contenido.
   - `force: true` evita lanzar un `ENOENT` si la caché no existe (AC-2).
3. `app.js` decide la rama por prioridad: si viene `--clear-cache`, se ignora cualquier otro argumento de proxy.
4. No se requiere red: la operación es puramente de sistema de archivos.

## Flujo de Ejecución

```
node app.js --clear-cache
  → parseArguments → { clearCache: true }
  → handleClearCache()
      → fs.existsSync(CACHE_DIR)?
          ├── sí   → fs.rmSync(CACHE_DIR, { recursive, force })
          └── no   → sin operación
  → console.log('[Caché] La caché ha sido eliminada correctamente.')
```

## Plan de Implementación

| Paso | Acción                                           | Archivo              |
|------|--------------------------------------------------|----------------------|
| 1    | Implementar `handleClearCache` en el gestor de caché | `src/lib/cache.js` |
| 2    | Encadenar la rama `clearCache` en `app.js`       | `app.js`             |
| 3    | Cubrir con prueba unitaria (crea y purga)        | `test/cache.test.js` |