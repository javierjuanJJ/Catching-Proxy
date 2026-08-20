# Feature 001 — Implementación: Proxy Forward + Cache

## Resumen

`caching-proxy` intercepta peticiones en `--port` y las reenvía a `--origin`. La primera petición por URL responde `X-Cache: MISS` y queda persistida en disco; las siguientes responden `X-Cache: HIT` desde la caché local.

## Arquitectura

```
app.js                       → coordinador, único try/catch
├── src/const/config.js      → constantes (cabecera, rutas, TTL, hop-by-hop)
├── src/lib/cli.js           → parseArguments (función pura)
├── src/lib/cache.js         → persistencia en disco (JSON) + clear
└── src/lib/proxy.js         → servidor HTTP + reenvío + inyección X-Cache
```

### Decisión de diseño clave

- El cuerpo se guarda como Base64 y las cabeceras se limpian de hop-by-hop (`connection`, `transfer-encoding`, `content-length`, …) para que la respuesta servida desde caché sea válida.
- La clave de caché es la URL absoluta hacia el origen (`new URL(req.url, origin).href`).
- El TTL por defecto es 1 hora (`CACHE_TTL_MS`), configurable desde `src/const/config.js`.

### Flujo

1. `parseArguments` valida `--port` y `--origin`.
2. `startProxyServer(port, origin)` levanta `http.createServer`.
3. Por petición: `getCachedResponse(target.href)`.
   - HIT: `writeHead(200, {...headers, X-Cache: HIT})` + body en Base64 decodificado.
   - MISS: `http/https.request` al origen, se cachea, y se responde con `X-Cache: MISS`.
4. Errores de conexión al origen → `502 Bad Gateway`.

## Cómo verificar

```bash
node app.js --port 8098 --origin http://localhost:8099
curl -i http://localhost:8098/foo      # X-Cache: MISS
curl -i http://localhost:8098/foo      # X-Cache: HIT
npm test                               # 10/10 verde
```

## Plan de Rollback

La Feature 001 se aísla en 5 artefactos; revertir es deshacerlos:

1. **Código:** eliminar `src/lib/proxy.js` y `src/lib/cache.js` (o restaurar versiones previas con `git checkout -- <archivo>`), y quitar los imports y la rama proxy de `app.js`.
2. **Tests:** `git checkout -- test/proxy.test.js test/cache.test.js` para llevar las suites a su estado anterior.
3. **Documentación:** revertir `docs/001-proxy-forward-cache.md` y la sección correspondiente del roadmap.
4. **Dependencias:** esta feature no añadió dependencias de runtime; si se elimina `vitest` (dev), revertir `package.json`.
5. **Datos:** borrar la caché residual con `node app.js --clear-cache` o `rm -rf` sobre `CACHE_DIR`.

### Pasos rápidos (si ya hay commits)

```bash
git revert HEAD          # si el último commit es la feature 001
git checkout -- app.js   # para cambios sin commitear
node app.js --clear-cache
```