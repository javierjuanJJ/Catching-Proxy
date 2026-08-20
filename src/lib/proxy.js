const http = require('http');
const https = require('https');
const { URL } = require('url');
const { CACHE_HEADER, HOP_BY_HOP_HEADERS } = require('../const/config');
const { getCachedResponse, setCachedResponse } = require('./cache');

function cleanHeaders(headers) {
  const cleaned = {};

  Object.entries(headers).forEach(([name, value]) => {
    if (!HOP_BY_HOP_HEADERS.includes(name.toLowerCase())) {
      cleaned[name] = value;
    }
  });

  return cleaned;
}

function serveFromCache(cached, res) {
  res.writeHead(200, { ...cached.headers, [CACHE_HEADER]: 'HIT' });
  res.end(Buffer.from(cached.body, 'base64'));
}

function fetchFromOrigin(req, target, originUrl, res) {
  const transport = originUrl.protocol === 'https:' ? https : http;
  const defaultPort = originUrl.protocol === 'https:' ? 443 : 80;

  const forwardRequest = transport.request(
    {
      hostname: originUrl.hostname,
      port: originUrl.port || defaultPort,
      path: target.pathname + target.search,
      method: req.method,
      headers: { ...req.headers, host: originUrl.host },
    },
    (originResponse) => {
      const chunks = [];

      originResponse.on('data', (chunk) => {
        chunks.push(chunk);
      });

      originResponse.on('end', () => {
        const body = Buffer.concat(chunks);
        const headers = cleanHeaders(originResponse.headers);

        setCachedResponse(target.href, { headers, body: body.toString('base64') });

        res.writeHead(originResponse.statusCode, { ...headers, [CACHE_HEADER]: 'MISS' });
        res.end(body);
      });
    }
  );

  forwardRequest.on('error', (error) => {
    res.writeHead(502, { 'Content-Type': 'text/plain' });
    res.end(`[Proxy] Error al conectar con el origen: ${error.message}`);
  });

  req.pipe(forwardRequest);
}

function handleRequest(req, res, originUrl) {
  const target = new URL(req.url, originUrl);
  const cached = getCachedResponse(target.href);

  if (cached) {
    serveFromCache(cached, res);
    return;
  }

  fetchFromOrigin(req, target, originUrl, res);
}

function startProxyServer(port, origin) {
  const originUrl = new URL(origin);
  const server = http.createServer((req, res) => handleRequest(req, res, originUrl));

  server.on('error', (error) => {
    console.error(`[Proxy] Error del servidor: ${error.message}`);
  });

  server.listen(port, () => {
    console.log(`[Proxy] Servidor proxy escuchando en http://localhost:${port}`);
    console.log(`[Proxy] Servidor origen: ${origin}`);
  });

  return server;
}

module.exports = { startProxyServer };
