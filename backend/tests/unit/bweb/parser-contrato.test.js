import { describe, expect, it } from 'vitest';
import { CAMPOS_2014_31, CAMPOS_2018_42, CAMPOS_45, CAMPOS_CANONICOS } from '../../../src/modules/importacao/bweb/campos.js';
import { parsearRegistro } from '../../../src/modules/importacao/bweb/parser-45.js';
import { parsearRegistro2018 } from '../../../src/modules/importacao/bweb/parser-2018.js';

describe('contrato dos parsers BWeb', () => {
  it('todos os leiautes usam o mesmo parser canonico e campos canonicos completos', () => {
    expect(CAMPOS_CANONICOS).toEqual([...CAMPOS_45, 'DT_ELEICAO']);
    expect(new Set(CAMPOS_CANONICOS).size).toBe(CAMPOS_CANONICOS.length);
    const valores = Object.fromEntries(CAMPOS_45.map((campo) => [campo, '']));
    const base = parsearRegistro(CAMPOS_45.map((campo) => valores[campo]), CAMPOS_45, 1);
    const via2018 = parsearRegistro2018(CAMPOS_45.map((campo) => valores[campo]), CAMPOS_45, 1);
    expect(Object.keys(base.valores).sort()).toEqual([...CAMPOS_CANONICOS].sort());
    expect(via2018.nrLinha).toBe(1);
    expect(Object.keys(via2018.valores).sort()).toEqual(Object.keys(base.valores).sort());
    expect(CAMPOS_2018_42.length).toBeGreaterThan(0);
    expect(CAMPOS_2014_31.length).toBeGreaterThan(0);
  });
});
