import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import http from 'node:http';
import { startProxyServer } from '../src/lib/proxy.js';
import { handleClearCache } from '../src/lib/cache.js';

function startOrigin() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/plain', 'X-Origin-Marker': 'origen' });
      res.end('respuesta-origen');
    });
    server.listen(0, () => resolve(server));
  });
}

function request(port, pathname) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: 'localhost', port, path: pathname }, (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () =>
          resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString() })
        );
      })
      .on('error', reject);
  });
}

function getPort(server) {
  return new Promise((resolve) => {
    server.once('listening', () => resolve(server.address().port));
  });
}

function close(server) {
  return new Promise((resolve) => {
    server.close(() => resolve());
  });
}

describe('proxy', () => {
  let origin;
  let proxy;
  let proxyPort;

  beforeEach(async () => {
    handleClearCache();
    origin = await startOrigin();
    const originPort = origin.address().port;
    proxy = startProxyServer(0, `http://localhost:${originPort}`);
    proxyPort = await getPort(proxy);
  });

  afterEach(async () => {
    await close(proxy);
    await close(origin);
    handleClearCache();
  });

  it('primera llamada responde X-Cache: MISS y segunda X-Cache: HIT', async () => {
    const first = await request(proxyPort, '/recurso');
    expect(first.status).toBe(200);
    expect(first.body).toBe('respuesta-origen');
    expect(first.headers['x-cache']).toBe('MISS');

    const second = await request(proxyPort, '/recurso');
    expect(second.status).toBe(200);
    expect(second.body).toBe('respuesta-origen');
    expect(second.headers['x-cache']).toBe('HIT');
  });

  it('reconoce distintas URLs como claves de caché independientes', async () => {
    await request(proxyPort, '/uno');
    const destino = await request(proxyPort, '/dos');
    expect(destino.headers['x-cache']).toBe('MISS');
  });
});