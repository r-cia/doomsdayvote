import { describe, expect, it } from 'vitest';
import { iniciarLote } from '../../../src/modules/importacao/lote.js';

function dbCom(resultado, existente = null, aoExecutar = () => {}) {
  return {
    getExecutor: () => ({
      transformQuery: (node) => node,
      compileQuery: () => ({ sql: 'insert ... on conflict ...', parameters: [], query: { sql: 'insert ... on conflict ...' } }),
      executeQuery: async (query) => {
        aoExecutar(query);
        return resultado;
      },
    }),
    selectFrom: () => ({
      selectAll: () => ({
        where: () => ({ executeTakeFirst: async () => existente }),
      }),
    }),
  };
}

describe('iniciarLote', () => {
  it('usa INSERT ON CONFLICT atomico e retorna lote processando', async () => {
    let sqlExecutado = '';
    const lote = { id: 'l1', status: 'processando' };
    const db = dbCom({ rows: [lote] }, null, (query) => { sqlExecutado = query.sql; });
    const resultado = await iniciarLote(db, {
      nomeArquivo: 'a.csv',
      sha256: 'abc',
      tamanhoBytes: 10,
      capturedAt: new Date(),
    });
    expect(resultado).toEqual({ ignorado: false, lote });
    expect(sqlExecutado.toLowerCase()).toContain('on conflict');
  });

  it('retorna ignorado quando lote existente ja esta concluido', async () => {
    const existente = { id: 'l1', status: 'concluido' };
    const resultado = await iniciarLote(dbCom({ rows: [] }, existente), {
      nomeArquivo: 'a.csv',
      sha256: 'abc',
      tamanhoBytes: 10,
      capturedAt: new Date(),
    });
    expect(resultado).toEqual({ ignorado: true, lote: existente });
  });
});
