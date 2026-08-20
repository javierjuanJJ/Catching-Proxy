# Feature 002 — Implementación: Clear Cache

## Resumen

`caching-proxy --clear-cache` purga por completo el almacenamiento de caché en disco. Es una operación fuera de línea: no levanta el servidor proxy ni requiere `--port`/`--origin`.

## Arquitectura

La responsabilidad de purga recae en `src/lib/cache.js` (cohesiva con el resto de la gestión de caché):

```js
function handleClearCache() {
  if (fs.existsSync(CACHE_DIR)) {
    fs.rmSync(CACHE_DIR, { recursive: true, force: true });
  }
  console.log('[Caché] La caché ha sido eliminada correctamente.');
}
```

### Decisión de diseño clave

- `fs.rmSync` con `recursive: true` elimina `CACHE_DIR` completo (`cache.json` incluido).
- `force: true` vuelve idempotente la operación: borrar algo inexistente no lanza `ENOENT`.
- `CACHE_DIR` se resuelve una sola vez en `src/const/config.js` (única fuente de verdad de la ruta).
- En `app.js`, la rama `--clear-cache` tiene prioridad: si se indica junto a `--port`/`--origin`, solo se limpia.

## Flujo

```
node app.js --clear-cache
  → options.clearCache === true
  → handleClearCache()
  → mensaje de confirmación
```

## Cómo verificar

```bash
node app.js --port 8098 --origin http://localhost:8099   # en otro terminal
curl http://localhost:8098/x                            # MISS, crea caché
node app.js --clear-cache                               # borra CACHE_DIR
curl http://localhost:8098/x                            # MISS de nuevo
npm test                                                # 10/10 verde
```

## Plan de Rollback

1. **Código:** eliminar `handleClearCache` de `src/lib/cache.js` y la rama `if (options.clearCache)` de `app.js`, o restaurar versiones previas (`git checkout -- <archivo>`).
2. **Tests:** revertir `test/cache.test.js` si la prueba «limpia toda la caché» no debe existir.
3. **Documentación:** revertir `docs/002-clear-cache.md` y la marca `[x]` de la feature en el roadmap.
4. **Datos:** tras revertir, volver a generar la caché ejecutando peticiones al proxy (la feature 001 la recrea automáticamente).

### Pasos rápidos (si ya hay commits)

```bash
git revert HEAD          # si el último commit es la feature 002
git checkout -- app.js   # para cambios sin commitear
```