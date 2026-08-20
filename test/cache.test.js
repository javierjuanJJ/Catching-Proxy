import { describe, it, expect, beforeEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readCache, setCachedResponse, getCachedResponse, handleClearCache } from '../src/lib/cache.js';

const cacheDir = path.join(os.tmpdir(), 'caching-proxy-cache');

beforeEach(() => {
  handleClearCache();
});

describe('cache', () => {
  it('lee caché vacía cuando no existe archivo', () => {
    expect(readCache()).toEqual({});
  });

  it('guarda y recupera una respuesta por URL', () => {
    const url = 'http://origin.test/hola';
    setCachedResponse(url, { headers: { 'content-type': 'application/json' }, body: 'aGVsbG8=' });

    const entry = getCachedResponse(url);
    expect(entry).not.toBeNull();
    expect(entry.body).toBe('aGVsbG8=');
    expect(entry.ttl).toBeGreaterThan(0);
  });

  it('limpia toda la caché', () => {
    setCachedResponse('http://origin.test/a', { headers: {}, body: 'eA==' });
    expect(fs.existsSync(cacheDir)).toBe(true);

    handleClearCache();
    expect(fs.existsSync(cacheDir)).toBe(false);
  });
});