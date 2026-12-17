import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

describe('defaults dos scripts de carga', () => {
  it('nao aponta para pastas protegidas sem caminho explicito', async () => {
    const pkg = JSON.parse(await readFile(new URL('../../package.json', import.meta.url), 'utf8'));
    const scripts = Object.values(pkg.scripts).join('\n');
    expect(scripts).not.toContain('/mnt/storage/vote/bweb');
    expect(scripts).not.toContain('/mnt/storage/vote/bu');
    expect(pkg.scripts['carga:paralelo']).toContain('PASTA obrigatoria');
    expect(pkg.scripts['totalizacao:carregar:paralelo']).toContain('PASTA obrigatoria');
  });
});
