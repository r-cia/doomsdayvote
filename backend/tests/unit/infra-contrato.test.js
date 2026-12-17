import { describe, expect, it } from 'vitest';
import { AppError } from '../../src/lib/erros.js';
import { FUSO_ORIGEM_BWEB, dataOrigem, instanteOrigemSql, localOrigem } from '../../src/lib/datas.js';

describe('contrato das bibliotecas de infraestrutura', () => {
  it('mantém o contrato de erro de domínio', () => {
    const erro = new AppError('VALIDATION', 400, 'inválido', { campo: 'x' });
    expect(erro).toMatchObject({ name: 'AppError', code: 'VALIDATION', statusCode: 400, message: 'inválido', details: { campo: 'x' } });
  });

  it('mantém o fuso e as extrações de data originais', () => {
    expect(FUSO_ORIGEM_BWEB).toBe('America/Sao_Paulo');
    expect(dataOrigem({ data: '2026-10-04' })).toBe('2026-10-04');
    expect(localOrigem({ local: '2026-10-04T10:00:00' })).toBe('2026-10-04T10:00:00');
    expect(dataOrigem(null)).toBeNull();
    expect(instanteOrigemSql(null)).toBeNull();
    expect(instanteOrigemSql('2026-10-04T10:00:00')).toBeTruthy();
  });
});
