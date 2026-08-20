function parseArguments(args) {
  const options = { clearCache: false };

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === '--port') {
      const rawPort = args[index + 1];
      options.port = Number(rawPort);
      if (rawPort === undefined || Number.isNaN(options.port)) {
        throw new Error('El argumento --port debe ir seguido de un número válido.');
      }
      index += 1;
    } else if (argument === '--origin') {
      options.origin = args[index + 1];
      if (!options.origin) {
        throw new Error('El argumento --origin debe ir seguido de una URL válida.');
      }
      index += 1;
    } else if (argument === '--clear-cache') {
      options.clearCache = true;
    } else {
      throw new Error(`Argumento desconocido: "${argument}".`);
    }
  }

  return options;
}

module.exports = { parseArguments };
