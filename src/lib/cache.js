const fs = require('fs');
const { CACHE_DIR, CACHE_FILE, CACHE_TTL_MS } = require('../const/config');

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function readCache() {
  if (!fs.existsSync(CACHE_FILE)) {
    return {};
  }
  const raw = fs.readFileSync(CACHE_FILE, 'utf8');
  return JSON.parse(raw);
}

function writeCache(cache) {
  ensureCacheDir();
  fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
}

function isExpired(entry) {
  return Date.now() - entry.timestamp > entry.ttl;
}

function getCachedResponse(url) {
  const cache = readCache();
  const entry = cache[url];

  if (!entry || isExpired(entry)) {
    return null;
  }

  return entry;
}

function setCachedResponse(url, response) {
  const cache = readCache();

  cache[url] = {
    headers: response.headers,
    body: response.body,
    timestamp: Date.now(),
    ttl: CACHE_TTL_MS,
  };

  writeCache(cache);
}

function handleClearCache() {
  if (fs.existsSync(CACHE_DIR)) {
    fs.rmSync(CACHE_DIR, { recursive: true, force: true });
  }
  console.log('[Caché] La caché ha sido eliminada correctamente.');
}

module.exports = {
  readCache,
  getCachedResponse,
  setCachedResponse,
  handleClearCache,
};
