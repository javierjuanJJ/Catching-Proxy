# Feature 001 — Proxy Forward + Cache

**Estado:** Implementado y verificado
**Dependencias:** Ninguna

## Resumen

El proxy arranca escuchando en `--port`, intercepta cada petición HTTP entrante, la reenvía al servidor definido por `--origin`, almacena la respuesta en caché local y decora la respuesta con la cabecera `X-Cache`.

## Criterios de Aceptación

- [x] **AC-1:** El comando `node app.js --port <numero> --origin <url>` inicia un servidor HTTP en el puerto indicado.
- [x] **AC-2:** La URL de origen se parsea con el módulo nativo `url`; si la URL es inválida, `app.js` captura el error y finaliza con un mensaje claro.
- [x] **AC-3:** Una petición entrante construye una clave de caché basada en la URL completa reenvida al origen.
- [x] **AC-4:** Si la clave existe y no está expirada, se responde desde caché con la cabecera `X-Cache: HIT`.
- [x] **AC-5:** Si la clave no existe o expiró, se realiza el fetch al origen y se responde con `X-Cache: MISS`.
- [x] **AC-6:** Las respuestas `MISS` se almacenan en disco para que sean reutilizadas como `HIT` en peticiones posteriores (incluidos reinicios del proceso).
- [x] **AC-7:** Las cabeceras hop-by-hop (`connection`, `transfer-encoding`, `content-length`, etc.) se eliminan al cachear para evitar respuestas corruptas.
- [x] **AC-8:** El cuerpo de la respuesta se persiste en Base64 para preservar contenido binario.
- [x] **AC-9:** Los errores de conexión con el origen responden con `502 Bad Gateway` sin romper el proceso.

## Pruebas de Referencia

- `test/cli.test.js` — parser de argumentos.
- `test/cache.test.js` — persistencia y limpieza.
- `test/proxy.test.js` — flujo MISS → HIT y claves de caché independientes por URL.