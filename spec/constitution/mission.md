# Misión del Proyecto

## Propósito

Construir una herramienta CLI ligera y de alto rendimiento que funcione como un servidor proxy con capacidad de caché HTTP. Debe redirigir las peticiones entrantes a un servidor origen, almacenar las respuestas en caché e identificar mediante encabezados personalizados (`X-Cache: HIT` / `X-Cache: MISS`) la procedencia de los datos.

## Alcance

- Reenvío de peticiones HTTP/HTTPS a un servidor origen determinado.
- Almacenamiento local temporal del cuerpo y encabezados de las respuestas.
- Comando para purgar la caché guardada.

## Fuera de Alcance

- Cacheo con estrategias avanzadas de invalidación (ETag, condicionales, expiración por `Cache-Control`).
- Balanceo de carga o descubrimiento dinámico de orígenes.
- Implementación de caché distribuida o compartida entre procesos.

## Criterios de Éxito

- Toda petición a través del proxy responde consistentemente con la cabecera `X-Cache`.
- La caché sobrevive al reinicio del proceso (persistencia en disco).
- La caché puede purgarse manualmente con un único comando.
- El código mantiene una separación estricta de responsabilidades a nivel modular.