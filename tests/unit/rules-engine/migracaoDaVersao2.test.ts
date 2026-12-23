// RN-93 e CA-102: o que a 001 e a 002 gravaram abre igual na versão 3, sem comentário nem grupo. Os
// estados saíram do código de cada entrega, com respostas inventadas:
//
// - v2-plano-b: "Melhorar o tempo" na semana 8, com tempo recente novo por desfazer.
// - v2-plano-novo: plano trocado hoje, com plano anterior, um pendente que foi para outro dia e a troca
//   por desfazer.
// - v2-vindo-da-001: o plano da 001 que a 002 abriu e gravou.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  desfazer,
  faixaDoHoje,
  lerEstado,
  marcarFeito,
  recusaDeDesfazer,
  registroDoTreino,
  salvarRegistro,
  treinosDoDia,
  type Estado,
} from '@app-corrida/rules-engine';

import { COMENTARIO_DE_TESTE as TEXTO, em, valor } from './apoio';

const gravado = (nome: string) =>
  readFileSync(join(__dirname, 'dados', `estado-${nome}.txt`), 'utf8');

const DA_002 = [
  ['v2-plano-b', '2027-02-24'],
  ['v2-plano-novo', '2027-01-28'],
  ['v2-vindo-da-001', '2027-02-24'],
] as const;
const DA_001 = [
  ['v1-plano-b', '2027-02-24'],
  ['v1-caminhada', '2027-01-06'],
  ['v1-plano-novo', '2027-01-27'],
] as const;

describe.each(DA_002)('estado da 002: %s', (nome, hoje) => {
  const antigo = JSON.parse(gravado(nome)) as Estado;

  it('abre igual, só com a versão nova e nenhum registro, e não conta como mudança', () => {
    const lido = valor(lerEstado(gravado(nome)));
    expect(lido).toEqual({ ...antigo, versao: 3, registros: [] });
    expect(abrirODia(lido, em(hoje))).toBe(lido);
    expect(valor(lerEstado(JSON.stringify(lido)))).toEqual(lido);
  });

  it('desfazer devolve o que a cópia tinha', () => {
    const lido = valor(lerEstado(gravado(nome)));
    expect(recusaDeDesfazer(lido, hoje)).toBeNull();
    const { plano } = valor(desfazer(lido, em(hoje)));
    const { retorno } = antigo;
    expect(plano!.id).toBe(retorno!.plano.id);
    expect(plano!.respostas).toEqual(retorno!.plano.respostas);
    const semTreinos = plano!.semanas.map((semana) => ({ ...semana, treinos: null }));
    expect(semTreinos.slice(retorno!.semanasIntactas)).toEqual(
      retorno!.plano.semanas.map((semana) => ({ ...semana, treinos: null })),
    );
  });
});

it.each([...DA_002, ...DA_001])('%s: comentar, reabrir e ver a faixa', (nome, hoje) => {
  const aberto = abrirODia(valor(lerEstado(gravado(nome))), em(hoje));
  const treino = treinosDoDia(aberto, hoje)[0]!;
  const feito = valor(marcarFeito(aberto, treino.id, em(hoje)));
  const estado = valor(salvarRegistro(feito, treino.id, { comentario: TEXTO }, em(hoje)));
  const reaberto = valor(lerEstado(JSON.stringify(estado)));
  expect(reaberto).toEqual(estado);
  expect(registroDoTreino(reaberto, treino.id).comentario).toBe(TEXTO);
  const { semanas } = faixaDoHoje(reaberto, hoje);
  expect(semanas.flatMap(({ dias }) => dias).some(({ data }) => data === hoje)).toBe(true);
});

describe('registro que não se consegue ler (RN-93)', () => {
  const hoje = '2027-02-24';
  const base = valor(lerEstado(gravado('v2-plano-b')));
  const [um, dois, tres] = treinosDoDia(base, '2027-02-23')
    .concat(treinosDoDia(base, '2027-02-21'), treinosDoDia(base, '2027-02-20'))
    .map(({ id }) => id);
  const ler = (registros: unknown) => valor(lerEstado({ ...base, registros })).registros;

  it.each([null, undefined, 'texto', 42, {}, { 0: 'x' }])('%p: abre sem nenhum', (registros) => {
    const lido = valor(lerEstado({ ...base, registros }));
    expect(lido).toEqual(base);
    expect(abrirODia(lido, em(hoje))).toBe(lido);
  });

  it('perde só o que está estragado', () => {
    const hostil = {
      treinoId: dois,
      get comentario() {
        throw new Error('segredo');
      },
      grupos: ['peito', 'orelha', 7, 'costas'],
    };
    expect(
      ler([
        null,
        'x',
        { treinoId: 9, comentario: 'sem dono', grupos: [] },
        { treinoId: 'p99-1-1', comentario: 'de treino que não existe', grupos: [] },
        { treinoId: um, comentario: TEXTO, grupos: 'peito', outro: 1 },
        { treinoId: um, comentario: 'repetido', grupos: [] },
        hostil,
        { treinoId: tres, comentario: '  ', grupos: null },
      ]),
    ).toEqual([
      { treinoId: um, comentario: TEXTO, grupos: [] },
      { treinoId: dois, comentario: null, grupos: ['peito', 'costas'] },
    ]);
  });

  it('um comentário maior que o limite fica inteiro', () => {
    const longo = 'a'.repeat(900);
    expect(ler([{ treinoId: um, comentario: longo, grupos: [] }])[0]!.comentario).toBe(longo);
  });
});
