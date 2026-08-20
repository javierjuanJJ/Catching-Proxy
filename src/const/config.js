const path = require('path');
const os = require('os');

const DEFAULT_PORT = 3000;
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_HEADER = 'X-Cache';
const CACHE_DIR = path.join(os.tmpdir(), 'caching-proxy-cache');
const CACHE_FILE = path.join(CACHE_DIR, 'cache.json');
const HOP_BY_HOP_HEADERS = [
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailers',
  'transfer-encoding',
  'upgrade',
  'content-length',
];

module.exports = {
  DEFAULT_PORT,
  CACHE_TTL_MS,
  CACHE_HEADER,
  CACHE_DIR,
  CACHE_FILE,
  HOP_BY_HOP_HEADERS,
};
