import { describe, expect, it } from 'vitest';
import { medianaDoHistograma } from '../../../src/modules/totalizacao/agregacao.js';

describe('medianaDoHistograma', () => {
  it('interpola a posição dentro do balde quando há múltiplas amostras', () => {
    const histograma = new Map([
      [10, { qt: 2, somaMs: 20500 }],
      [11, { qt: 1, somaMs: 11000 }],
    ]);
    expect(medianaDoHistograma(histograma, 3)).toBe(10750);
  });

  it('mantém o valor exato em baldes unitários e trata total zero', () => {
    const histograma = new Map([
      [10, { qt: 1, somaMs: 10000 }],
      [20, { qt: 1, somaMs: 20000 }],
      [30, { qt: 1, somaMs: 30000 }],
    ]);
    expect(medianaDoHistograma(histograma, 3)).toBe(20000);
    expect(medianaDoHistograma(histograma, 0)).toBeNull();
  });

  it('calcula média das duas posições centrais para total par', () => {
    const histograma = new Map([
      [10, { qt: 1, somaMs: 10000 }],
      [20, { qt: 1, somaMs: 20000 }],
    ]);
    expect(medianaDoHistograma(histograma, 2)).toBe(15000);
  });
});
