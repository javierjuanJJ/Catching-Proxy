# Feature 002 — Clear Cache

**Estado:** Implementado y verificado
**Dependencias:** Feature 001

## Resumen

El comando `caching-proxy --clear-cache` elimina por completo el directorio de persistencia de caché generado por la Feature 001, dejando el sistema listo para empezar de cero.

## Criterios de Aceptación

- [x] **AC-1:** Al ejecutar `node app.js --clear-cache`, la aplicación elimina `CACHE_DIR` (directorio `caching-proxy-cache` bajo el directorio temporal del sistema).
- [x] **AC-2:** Tras la purga, si no existe directorio de caché, no se produce error: el comando finaliza con éxito.
- [x] **AC-3:** El comando muestra por consola un mensaje confirmando la limpieza.
- [x] **AC-4:** La purga no requiere indicar puerto ni origen.
- [x] **AC-5:** Después de limpiar, la siguiente petición al proxy responde de nuevo `X-Cache: MISS` (la caché se regenera).