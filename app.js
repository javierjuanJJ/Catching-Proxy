const { parseArguments } = require('./src/lib/cli');
const { handleClearCache } = require('./src/lib/cache');
const { startProxyServer } = require('./src/lib/proxy');

try {
  const options = parseArguments(process.argv.slice(2));

  if (options.clearCache) {
    handleClearCache();
  } else if (options.port && options.origin) {
    startProxyServer(options.port, options.origin);
  } else {
    throw new Error("Argumentos inválidos. Use --port <numero> --origin <url> o --clear-cache");
  }
} catch (error) {
  console.error(`[Error de ejecución]: ${error.message}`);
  process.exit(1);
}