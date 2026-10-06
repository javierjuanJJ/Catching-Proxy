# caching-proxy

Servidor **proxy HTTP CLI con caché en disco**: reenvía peticiones a un servidor origen y responde con la cabecera `X-Cache: MISS` (primera vez) o `X-Cache: HIT` (respuesta cacheada). Incluye comando `--clear-cache` para purgar la caché.

> Tipo de proyecto: **CLI + servidor HTTP** (Node.js, CommonJS).  
> Versión probada: Node **v24.15.0** (`engines`: `>=18`), `caching-proxy@1.0.0`.

## Índice

1. [Descripción](#descripción)
2. [Funcionamiento](#funcionamiento)
3. [Estructura del proyecto](#estructura-del-proyecto)
4. [Requisitos de instalación](#requisitos-de-instalación)
5. [Instalación](#instalación)
6. [Dominio de datos](#dominio-de-datos)
7. [Referencia de comandos](#referencia-de-comandos)
8. [Ejemplos de uso](#ejemplos-de-uso)
9. [Pruebas realizadas](#pruebas-realizadas)
10. [Tests](#tests)
11. [Limitaciones conocidas](#limitaciones-conocidas)
12. [Licencia](#licencia)

## Descripción

`caching-proxy` levanta un servidor HTTP local que actúa de intermediario frente a un origen (HTTP o HTTPS). Cada petición se identifica por su **URL absoluta hacia el origen**:

- Si la URL está en caché y no ha expirado → responde **`X-Cache: HIT`** desde disco.
- Si no está (o expiró) → reenvía la petición al origen, guarda la respuesta y responde **`X-Cache: MISS`**.
- Si el origen no responde → **`502 Bad Gateway`**.

Fuera de línea existe el modo `--clear-cache`, que borra el directorio de caché sin levantar el servidor.

## Funcionamiento

Flujo de una petición:

```mermaid
flowchart TD
    A[Cliente: GET /recurso] --> B{parseArguments<br/>--port --origin}
    B -->|faltan datos| E1[Error de ejecución, exit 1]
    B -->|válidos| C[startProxyServer]
    C --> D{getCachedResponse<br/>URL absoluta}
    D -->|entrada válida y sin TTL expirado| F[HIT: 200 + headers cacheados<br/>+ body Base64 + X-Cache: HIT]
    D -->|sin entrada o expirada| G[fetchFromOrigin<br/>http/https.request al origen]
    G -->|éxito| H[setCachedResponse<br/>headers + body Base64 + TTL 1h]
    H --> I[MISS: status origen + headers<br/>+ X-Cache: MISS]
    G -->|error de conexión| J[502 Bad Gateway]
```

Decisiones de implementación (verificadas en código y en ejecución):

- **Clave de caché**: `new URL(req.url, originUrl).href` (incluye query: `/json?a=1` y `/json?a=2` son claves distintas).
- **Cuerpo en Base64** dentro de `cache.json`; se limpian las cabeceras *hop-by-hop* (`connection`, `transfer-encoding`, `content-length`, …) antes de cachear.
- **TTL fijo de 1 hora** (`CACHE_TTL_MS = 3600000` en `src/const/config.js`), comprobado en cada petición (no hay temporizador).
- **Lectura de caché en cada request**: los cambios de disco se ven al instante (se probó `--clear-cache` con el servidor corriendo).
- **`--clear-cache` tiene prioridad** sobre `--port`/`--origin` si se combinan.
- `DEFAULT_PORT` (3000) existe en `config.js` pero **no se usa**: el servidor exige `--port` explícito.

## Estructura del proyecto

```
Catching-Proxy/
├── app.js                     # Punto de entrada: parseo, dispatch y manejo de errores
├── package.json               # scripts, engines (node >=18), license MIT
├── src/
│   ├── const/
│   │   └── config.js          # TTL, cabecera X-Cache, rutas de caché, headers hop-by-hop
│   └── lib/
│       ├── cli.js             # parseArguments() — validación de flags
│       ├── cache.js           # lectura/escritura JSON en disco + purge
│       └── proxy.js           # servidor HTTP, reenvío e inyección de X-Cache
├── test/
│   ├── cli.test.js            # 5 tests de parseo de argumentos
│   ├── cache.test.js          # 3 tests de persistencia y purge
│   └── proxy.test.js          # 2 tests de MISS/HIT end-to-end
├── docs/                      # Implementación de features 001 y 002
├── spec/                      # Constitución, roadmap y specs (Loop Engineering)
└── README.md
```

Arquitectura por módulos:

```mermaid
flowchart LR
    APP[app.js<br/>único try/catch] --> CLI[cli.js<br/>parseArguments]
    APP --> CACHE[cache.js<br/>disk JSON + clear]
    APP --> PROXY[proxy.js<br/>http server]
    PROXY --> CACHE
    PROXY --> CONFIG[const/config.js]
    CACHE --> CONFIG
```

## Requisitos de instalación

| Requisito | Versión mínima | Verificado |
| --- | --- | --- |
| Node.js | 18 | ✔ v24.15.0 |
| npm | — | ✔ 11.12.1 |
| Dependencias de runtime | ninguna | ✔ (solo `vitest` en dev) |
| SO | cualquier Unix/Windows con Node | ✔ Linux |

## Instalación

```bash
git clone <repo> && cd Catching-Proxy
npm install          # instala vitest (devDependency)
```

Arrancar el proxy (dos terminales o segundo plano):

```bash
node app.js --port 8098 --origin http://localhost:8099
# equivalente vía script npm:
npm start -- --port 8098 --origin http://localhost:8099
```

Purgar la caché:

```bash
node app.js --clear-cache
```

Ejecutar los tests:

```bash
npm test
```

## Dominio de datos

### Entradas

| Entrada | Origen | Tipo | Validación |
| --- | --- | --- | --- |
| `--port <n>` | CLI | número entero | debe ser numérico y `1..65535` (0 se rechaza, ver límites) |
| `--origin <url>` | CLI | string URL | `new URL()` debe ser válida (http/https) |
| `--clear-cache` | CLI | booleano | idempotente |
| Peticiones HTTP | cliente | método + path + query + headers + body | sin límite; body reenviado con `req.pipe` |

### Salidas

| Salida | Destino | Formato |
| --- | --- | --- |
| Respuesta HTTP | cliente | status de origen (siempre `200` en HIT) + headers + body + cabecera `X-Cache` con `MISS` o `HIT` |
| 502 | cliente | `text/plain` con el mensaje de error de conexión |
| Log de arranque / errores | stdout / stderr | `[Proxy] ...`, `[Caché] ...`, `[Error de ejecución]: ...` |
| Código de salida | shell | `0` con `--clear-cache`; `1` en cualquier error de argumentos o de socket |

### Persistencia

| Dato | Ruta | Formato |
| --- | --- | --- |
| Directorio de caché | `$TMPDIR/caching-proxy-cache/` (`os.tmpdir()`) | carpeta |
| Caché | `.../caching-proxy-cache/cache.json` | JSON: `{ [urlAbsoluta]: { headers, body (Base64), timestamp, ttl } }` |

Ejemplo real de entrada en `cache.json`:

```json
{
  "http://localhost:4500/hola": {
    "headers": { "content-type": "text/plain", "x-origin": "demo", "date": "..." },
    "body": "c2FsdWRvOi9ob2xh",
    "timestamp": 1791292585428,
    "ttl": 3600000
  }
}
```

## Referencia de comandos

Uso: `node app.js (--port <n> --origin <url>) | --clear-cache`

| Parámetro | Alias | Tipo | Obligatorio | Default | Descripción |
| --- | --- | --- | --- | --- | --- |
| `--port <n>` | — | número | Sí (para servir) | — (`DEFAULT_PORT` no se usa) | Puerto TCP de escucha del proxy |
| `--origin <url>` | — | URL | Sí (para servir) | — | URL del servidor origen (http/https) |
| `--clear-cache` | — | flag | No | `false` | Borra `CACHE_DIR` completo; prioridad sobre los otros flags |
| `--help`, `-h`, `--version` | — | — | — | — | **No existen**: se tratan como argumento desconocido (exit 1) |

### Matriz de pruebas del CLI

| Comando | Parámetros | Combinación | Resultado esperado | Resultado real | Estado |
| --- | --- | --- | --- | --- | --- |
| `node app.js` | — | sin argumentos | error de uso, exit 1 | `[Error de ejecución]: Argumentos inválidos. Use --port <numero> --origin <url> o --clear-cache`, exit 1 | ✔ |
| `node app.js --help` | — | ayuda | texto de ayuda | `Argumento desconocido: "--help".`, exit 1 (sin ayuda implementada) | ✘ |
| `node app.js -h` | — | ayuda corta | texto de ayuda | `Argumento desconocido: "-h".`, exit 1 | ✘ |
| `node app.js --version` | — | versión | versión | `Argumento desconocido: "--version".`, exit 1 | ✘ |
| `node app.js --clear-cache` | `--clear-cache` | purge simple | purge + exit 0 | `[Caché] La caché ha sido eliminada correctamente.`, exit 0 | ✔ |
| `node app.js --clear-cache --clear-cache` | duplicado | idempotencia | purge + exit 0 | igual que anterior, exit 0 | ✔ |
| `node app.js --bogus` | desconocido | flag inexistente | error, exit 1 | `Argumento desconocido: "--bogus".`, exit 1 | ✔ |
| `node app.js --port` | `--port` sin valor | falta valor | error, exit 1 | `El argumento --port debe ir seguido de un número válido.`, exit 1 | ✔ |
| `node app.js --port abc --origin http://example.com` | `--port` no numérico | tipo inválido | error, exit 1 | `El argumento --port debe ir seguido de un número válido.`, exit 1 | ✔ |
| `node app.js --port -1 --origin http://example.com` | `--port -1` | fuera de rango | error claro, exit 1 | exit 1 con mensaje crudo de Node: `options.port should be >= 0 and < 65536...` | ⚠ |
| `node app.js --port 0 --origin http://example.com` | `--port 0` | borde | arrancar en puerto aleatorio | exit 1: `Argumentos inválidos...` (0 es falsy en `app.js`) | ⚠ |
| `node app.js --port 65536 --origin http://example.com` | fuera de rango | límite superior | error claro, exit 1 | exit 1 con mensaje crudo de Node (`< 65536`) | ⚠ |
| `node app.js --origin` | `--origin` sin valor | falta valor | error, exit 1 | `El argumento --origin debe ir seguido de una URL válida.`, exit 1 | ✔ |
| `node app.js --origin ""` | `--origin ""` | cadena vacía | error, exit 1 | `El argumento --origin debe ir seguido de una URL válida.`, exit 1 | ✔ |
| `node app.js --port 3000` | falta `--origin` | requerido ausente | error, exit 1 | `Argumentos inválidos...`, exit 1 | ✔ |
| `node app.js --origin http://example.com` | falta `--port` | requerido ausente | error, exit 1 | `Argumentos inválidos...`, exit 1 | ✔ |
| `node app.js --clear-cache --port 3999 --origin http://example.com` | todos | prioridad de purge | solo purge, exit 0 | solo purge, exit 0 (no arranca servidor) | ✔ |
| `node app.js --port 3000 --port 4001 --origin http://example.com` | `--port` duplicado | último gana | arranca en 4001 | arranca en `localhost:4001` | ✔ |
| `node app.js --origin http://example.com --port 4002` | orden invertido | flexibilidad de orden | arranca | arranca en `localhost:4002` | ✔ |
| `node app.js --port 4003 --origin 'http://x.com;rm -rf /'` | inyección de shell | URL inválida | rechazo sin ejecutar nada | `Invalid URL`, exit 1 (sin ejecución) | ✔ |

### Matriz de pruebas funcionales (end-to-end)

Origin de prueba en `:4500`, proxy en `:4600`.

| Escenario | Comprobación | Resultado esperado | Resultado real | Estado |
| --- | --- | --- | --- | --- |
| Primera petición `GET /hola` | cabecera | 200 + `X-Cache: MISS` | `HTTP/1.1 200 OK`, `X-Cache: MISS`, cuerpo `saludo:/hola` | ✔ |
| Segunda petición `GET /hola` | caché | 200 + `X-Cache: HIT` | `X-Cache: HIT`, cuerpo idéntico | ✔ |
| `GET /otra` tras `/hola` | claves independientes | `MISS` | `X-Cache: MISS` | ✔ |
| `GET /json?a=1` vs `?a=2` | query en la clave | ambos `MISS` | ambos `MISS` | ✔ |
| `POST` con body | reenvío y caché | `MISS` y luego `HIT` | `MISS` → `HIT` | ✔ |
| Cabeceras de origen | se conservan | `content-type`, `x-origin` presentes | conservadas en MISS y HIT | ✔ |
| Persistencia | inspeccionar `cache.json` | JSON con body Base64 y `ttl: 3600000` | coincide | ✔ |
| `--clear-cache` con proxy corriendo | directorio | desaparece | `ls: No existe el archivo o el directorio`; siguiente petición → `MISS` | ✔ |
| TTL expirado (timestamp −2 h) | revalidación | `MISS` | `MISS` y, tras volver a cachear, `HIT` | ✔ |
| Origen caído (`:49999`) | error de red | 502 | `HTTP/1.1 502 Bad Gateway` + `connect ECONNREFUSED` | ✔ |
| Origen HTTPS (cert válido) | `--origin https://...` | `MISS`/`HIT` | `MISS` → `HIT` | ✔ |
| Origen HTTPS (cert auto-firmado) | validación TLS por defecto | — | `502` con `self-signed certificate` (comportamiento real de Node) | ⚠ |
| Respuesta `404` cacheada | 2ª llamada | 404 con `HIT` | **`200 OK` con `X-Cache: HIT`** (el status no se preserva) | ✘ |

Leyenda: ✔ comportamiento correcto y verificado · ⚠ funciona pero con mensaje/comportamiento mejorable · ✘ no coincide con lo esperado. La suite `npm test` (10/10 en verde) se detalla en [Tests](#tests).

## Ejemplos de uso

Todos verificados en ejecución real.

Salidas reales de las pruebas (origin local en `:4500`, proxy en `:4600`):

```bash
# 1. Arrancar el proxy contra un origen local
node app.js --port 4600 --origin http://localhost:4500
# [Proxy] Servidor proxy escuchando en http://localhost:4600
# [Proxy] Servidor origen: http://localhost:4500

# 2. MISS en la primera llamada
curl -i http://localhost:4600/hola
# HTTP/1.1 200 OK
# X-Cache: MISS
# saludo:/hola

# 3. HIT en la segunda
curl -i http://localhost:4600/hola
# HTTP/1.1 200 OK
# X-Cache: HIT
# saludo:/hola

# 4. Purgar la caché (funciona también con el proxy en marcha)
node app.js --clear-cache
# [Caché] La caché ha sido eliminada correctamente.

# 5. Origen HTTPS (verificado contra un origen local con TLS)
node app.js --port 4601 --origin https://localhost:4501
# X-Cache: MISS  →  X-Cache: HIT
```

## Pruebas realizadas

Se ejecutaron **43 pruebas**: 10 unitarias (`npm test`), 20 de CLI y 13 funcionales end-to-end.

- **CLI (20)**: sin argumentos, `--help`/`-h`/`--version`, cada flag por separado, valores ausentes/vacíos/no numéricos/out-of-range, flags duplicados, orden invertido, combinaciones y payload con caracteres especiales.
- **Funcionales (13)**: MISS/HIT, claves independientes con query, POST con body, conservación de cabeceras, persistencia en disco, purge en caliente, expiración de TTL, 502 con origen caído, HTTPS (válido y auto-firmado) y respuesta 404 cacheada.
- **Unitarias (10)**: `parseArguments` (5), `cache` (3), `proxy` (2).

Resultados: **35 ✔ correctas, 4 ⚠ con matices, 4 ✘ que no cumplen lo esperado** (`--help`, `-h` y `--version` no existen; el `404` cacheado se sirve como `200`). Los 10 tests de Vitest están todos en verde.

## Tests

```bash
npm test          # vitest run  →  3 archivos, 10 tests
npm run test:watch
```

| Archivo | Cubre |
| --- | --- |
| `test/cli.test.js` | parseo de `--port`/`--origin`/`--clear-cache`, argumento desconocido, valores inválidos |
| `test/cache.test.js` | lectura de caché vacía, guardar/recuperar, purge del directorio |
| `test/proxy.test.js` | flujo MISS → HIT, claves independientes por URL |

## Limitaciones conocidas

- No existe `--help`, `-h` ni `--version` (exit 1 con `Argumento desconocido`).
- El HIT responde **siempre 200**: el status de la respuesta original (p. ej. 404) no se guarda ni se restituye.
- `--port 0` no se acepta (falsy en `app.js`); puertos fuera de `0..65535` fallan con el mensaje crudo de Node.
- TTL fijo de 1 hora, sin soporte de `ETag`/`Cache-Control`/invalidación condicional (fuera de alcance según `spec/constitution/mission.md`).
- La caché es única por proceso de máquina (`os.tmpdir()`), no compartida entre hosts.
- Con orígenes HTTPS de certificado no verificable el proxy responde 502 (validación TLS de Node por defecto).

## Licencia

MIT (declarada en `package.json`; el repositorio no incluye archivo `LICENSE`).
