import Fastify from 'fastify';
import { describe, expect, it } from 'vitest';
import { buildApp } from '../../src/app.js';

describe('log de resposta', () => {
  it('registra a rota sem query string sensivel', async () => {
    const registros = [];
    const logger = {
      info: (obj, msg) => registros.push([obj, msg]),
      error: () => {},
      warn: () => {},
      debug: () => {},
      trace: () => {},
      fatal: () => {},
      child: () => logger,
      level: 'info',
    };
    const app = buildApp({
      deps: { logger },
      rotas: async (escopo) => {
        escopo.get('/api/teste', async () => ({ ok: true }));
      },
    });
    await app.ready();
    await app.inject({ method: 'GET', url: '/api/teste?token=segredo&api_key=abc' });
    await app.close();
    const httpLog = registros.find(([, msg]) => msg === 'http_resposta');
    expect(httpLog).toBeTruthy();
    expect(httpLog[0].rota).not.toContain('segredo');
    expect(httpLog[0].rota).not.toContain('token=');
  });
});
