# Referencia Técnica y Reglas

## Tecnologías

- **Lenguaje:** JavaScript (ES6+ / CommonJS o ESM nativo)
- **Runtime:** Node.js v18+
- **Dependencias externas:** Mínimas (preferencia por módulos nativos de Node.js como `http`, `https`, `fs`, `path`, `url`).
- **Tests:** Vitest o Jest (módulos aislados)

## Archivos y Módulos Clave

- `app.js` — Punto de entrada central, controlador principal del ciclo de vida y manejo global de errores `try/catch`.
- `src/const/` — Constantes de configuración, encabezados HTTP (`X-Cache`) y rutas de almacenamiento.
- `src/lib/cli.js` — Parser de argumentos de la línea de comandos (`--port`, `--origin`, `--clear-cache`).
- `src/lib/cache.js` — Gestor de persistencia de caché en disco/memoria.
- `src/lib/proxy.js` — Lógica de reenvío de peticiones al servidor origen.
- `docs/` — Documentación técnica precisa de las características y guías de rollback.

## Comandos

- `node app.js --port <puerto> --origin <url>` — Arranca el proxy de caché.
- `node app.js --clear-cache` — Limpia toda la caché almacenada.
- `npm test` — Ejecuta las pruebas unitarias.

## Convenciones

- Nombres de funciones y variables en `camelCase`.
- Funciones puras e independientes exportadas desde `src/lib/`.
- `app.js` coordina mediante callbacks o invocando funciones síncronas/encapsuladas sin declarar `async` en su contexto principal.
- Idioma de los mensajes de error: claro y descriptivo en español o inglés técnico.

## Límites Duros (Reglas Inviolables)

- NO declarar `async` en la raíz de `app.js`.
- NO llamar a métodos estilo `.run()`.
- NINGUNA función fuera de `app.js` debe capturar errores con `try/catch` globales que silencien excepciones.
- No modificar directamente el código en `src/legacy/` si existiera.