import { describe, it, expect } from 'vitest';
import { parseArguments } from '../src/lib/cli.js';

describe('parseArguments', () => {
  it('parsea --port y --origin', () => {
    const options = parseArguments(['--port', '3000', '--origin', 'http://localhost:8080']);
    expect(options).toEqual({ clearCache: false, port: 3000, origin: 'http://localhost:8080' });
  });

  it('activa clearCache con --clear-cache', () => {
    const options = parseArguments(['--clear-cache']);
    expect(options).toEqual({ clearCache: true });
  });

  it('lanza error con argumento desconocido', () => {
    expect(() => parseArguments(['--bogus'])).toThrow('Argumento desconocido');
  });

  it('lanza error si --port no tiene valor numérico', () => {
    expect(() => parseArguments(['--port', 'abc'])).toThrow('--port');
    expect(() => parseArguments(['--port'])).toThrow('--port');
  });

  it('lanza error si --origin está vacío', () => {
    expect(() => parseArguments(['--origin'])).toThrow('--origin');
  });
});