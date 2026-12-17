import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { sql } from 'kysely';
import { instanteOrigemSql } from '../../lib/datas.js';

export function calcularSha256(caminho) {
  return new Promise((resolver, rejeitar) => {
    const hash = createHash('sha256');
    const stream = createReadStream(caminho);
    stream.on('error', rejeitar);
    stream.on('data', (bloco) => hash.update(bloco));
    stream.on('end', () => resolver(hash.digest('hex')));
  });
}

export async function iniciarLote(db, { nomeArquivo, sha256, tamanhoBytes, capturedAt }) {
  const resultado = await sql`
    insert into lote_importacao (nome_arquivo, sha256, tamanho_bytes, captured_at, started_at, status)
    values (${nomeArquivo}, ${sha256}, ${tamanhoBytes}, ${capturedAt}, now(), 'processando')
    on conflict (sha256) do update set
      status = 'processando',
      started_at = now(),
      imported_at = null,
      duracao_ms = null,
      qt_linhas = null,
      qt_linhas_importadas = null,
      qt_erros = 0,
      qt_alertas = 0,
      erro_codigo = null,
      erro_mensagem = null
    where lote_importacao.status <> 'concluido'
    returning *
  `.execute(db);

  if (resultado.rows[0]) return { ignorado: false, lote: resultado.rows[0] };

  const existente = await db
    .selectFrom('lote_importacao')
    .selectAll()
    .where('sha256', '=', sha256)
    .executeTakeFirst();
  return { ignorado: true, lote: existente };
}

export async function concluirLote(db, loteId, { leiaute, dtGeracaoArquivo, qtLinhas, qtLinhasImportadas, qtErros, qtAlertas, metadados, duracaoMs }) {
  return db
    .updateTable('lote_importacao')
    .set({
      status: 'concluido',
      leiaute,
      dt_geracao_arquivo: instanteOrigemSql(dtGeracaoArquivo),
      qt_linhas: qtLinhas,
      qt_linhas_importadas: qtLinhasImportadas,
      qt_erros: qtErros,
      qt_alertas: qtAlertas,
      metadados: metadados ?? {},
      imported_at: new Date(),
      duracao_ms: duracaoMs,
    })
    .where('id', '=', loteId)
    .returningAll()
    .executeTakeFirstOrThrow();
}

export async function falharLote(db, loteId, { codigo, mensagem, duracaoMs }) {
  return db
    .updateTable('lote_importacao')
    .set({
      status: 'falhou',
      erro_codigo: codigo,
      erro_mensagem: mensagem,
      imported_at: new Date(),
      duracao_ms: duracaoMs ?? null,
    })
    .where('id', '=', loteId)
    .returningAll()
    .executeTakeFirstOrThrow();
}
