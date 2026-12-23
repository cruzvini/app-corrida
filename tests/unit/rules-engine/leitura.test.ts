import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  estadoInicial,
  guardarRascunho,
  lerEstado,
  somarDias,
  type Estado,
} from '@app-corrida/rules-engine';

import { lerEstado as lerComMigracoes } from '../../../packages/rules-engine/src/leitura';
import { BASE, comecar, em, mudar, PLANO_A, PLANO_B, treinoEm, valor, viver } from './apoio';

const lido = (json: unknown) => valor(lerEstado(json));

/** Um estado com tudo dentro: ajuste automático, mudanças de todo tipo e plano anterior. */
function estadoCheio(): Estado {
  const inicio = '2027-01-04';
  const cheio = {
    ...BASE,
    inicio,
    nivel: 'iniciante',
    distanciaKm: 30,
    corridaMaisLongaKm: 5,
    corridasPorSemana: 3,
    dataDoObjetivo: '2027-04-18',
    atividades: { inferiores: 7, superiores: 1, natacao: 3 },
  } as const;
  let estado = viver(comecar(cheio), inicio, '2027-01-18', ({ tipo }) =>
    tipo === 'longao' ? 'naoFeito' : 'feito',
  );
  const hoje = '2027-01-18';
  const mover = (de: string, para: string, tipo: 'longao' | 'leve' | 'inferiores') =>
    ({ tipo: 'mover', treinoId: treinoEm(estado, de, tipo).id, para }) as const;
  estado = mudar(estado, mover('2027-01-24', '2027-01-21', 'longao'), hoje);
  estado = mudar(estado, { tipo: 'semanaMaisLeve' }, hoje);
  estado = mudar(estado, { tipo: 'mudarData', data: '2027-05-30' }, hoje);
  return estado;
}

describe('ler o estado guardado (ADR 0245)', () => {
  it.each([
    ['inicial', estadoInicial()],
    [
      'com rascunho pela metade',
      guardarRascunho(estadoInicial(), { respostas: { distanciaKm: 0.5 }, passo: 's1' }),
    ],
    ['com plano de corrida e caminhada', comecar(PLANO_A)],
    ['com pace', viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-15')],
    ['com mudanças e riscos', estadoCheio()],
    ['depois de uma parada longa', abrirODia(comecar(PLANO_B), em('2027-02-20'))],
  ])('o que foi gravado volta igual: %s', (_, estado) => {
    expect(lido(JSON.stringify(estado))).toEqual(estado);
    expect(lido(JSON.parse(JSON.stringify(estado)))).toEqual(estado);
  });

  it('abrir o app depois de ler não muda nada', () => {
    const estado = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-01-20');
    const relido = lido(JSON.stringify(estado));
    expect(abrirODia(relido, em('2027-01-20', '21:00'))).toBe(relido);
  });

  it.each([
    ['', 'json'],
    ['{"versao":1', 'json'],
    ['null', 'formato'],
    ['[]', 'formato'],
    ['{}', 'formato'],
    [null, 'formato'],
    [undefined, 'formato'],
    [42, 'formato'],
    [{ versao: 1 }, 'formato'],
    [{ versao: '1' }, 'formato'],
    [{ versao: 4 }, 'versao'],
    [{ versao: 0 }, 'formato'],
  ])('%p não é estado: %p, sem exceção', (json, erro) => {
    expect(lerEstado(json)).toEqual({ ok: false, erro });
  });

  it('um objeto hostil não derruba a leitura', () => {
    const hostil = {
      get versao() {
        throw new Error('segredo');
      },
    };
    expect(lerEstado(hostil)).toEqual({ ok: false, erro: 'formato' });
  });

  it('Segurança 7: qualquer campo estragado é recusado, em qualquer profundidade', () => {
    const texto = JSON.stringify(estadoCheio());
    const estragar = (mexer: (estado: never) => void) => {
      const copia = JSON.parse(texto) as never;
      mexer(copia);
      return lerEstado(copia);
    };
    const falha = { ok: false, erro: 'formato' };
    type Solto = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
    const casos: ((estado: Solto) => void)[] = [
      (e) => (e.revisao = -1),
      (e) => (e.plano.id = 5),
      (e) => (e.plano.criadoEm = 'ontem'),
      (e) => (e.plano.respostas.nivel = 'elite'),
      (e) => (e.plano.respostas.idade = 5),
      (e) => (e.plano.respostas.dataDoObjetivo = null),
      (e) => (e.plano.respostas.dataDoObjetivo = '2027-01-01'),
      (e) => (e.plano.respostas.atividades.natacao = 9),
      (e) => (e.plano.semanas = []),
      (e) => (e.plano.semanas[0].inicio = '2027-01-05'),
      (e) => (e.plano.semanas[1].numero = 7),
      (e) => (e.plano.semanas[0].treinos[0].data = '2027-02-30'),
      (e) => (e.plano.semanas[0].treinos[0].situacao = 'talvez'),
      (e) => (e.plano.semanas[0].treinos[0].blocos[0].distanciaKm = '5'),
      (e) => delete e.plano.riscos,
      (e) => (e.plano.semanas[0].treinos[1].id = e.plano.semanas[0].treinos[0].id),
      (e) => (e.plano.riscos[0].motivo = 'outro'),
      (e) => (e.mudancas[0].descricao.tipo = 'constructor'),
      (e) => (e.mudancas[0].quando = 'x'.repeat(50)),
      (e) => (e.dispensados = 'todos'),
      (e) => (e.dispensados = ['x'.repeat(201)]),
      (e) => (e.emCurso.segunda = null),
      (e) => delete e.retorno,
    ];
    const aceitos = casos.filter((caso) => estragar(caso as (estado: never) => void).ok);
    expect(aceitos.map(String)).toEqual([]);
    expect(estragar(casos[0] as (estado: never) => void)).toEqual(falha);
  });

  it('Segurança 1: campo desconhecido é descartado', () => {
    const estado = comecar(PLANO_B);
    const comSobra = JSON.parse(JSON.stringify(estado)) as Record<string, unknown>;
    comSobra.peso = 80;
    (comSobra.plano as Record<string, unknown>).lesoes = 'joelho';
    expect(lido(comSobra)).toEqual(estado);
    const comProto = JSON.stringify(estado).replace('{', '{"__proto__":{"admin":true},');
    expect((lido(comProto) as unknown as { admin?: boolean }).admin).toBeUndefined();
  });

  it('rascunho com data que não existe ou objetivo desconhecido é recusado', () => {
    const com = (respostas: object) => ({
      ...estadoInicial(),
      rascunho: { respostas, passo: null },
    });
    expect(lerEstado(com({ inicio: '2027-02-30' })).ok).toBe(false);
    expect(lerEstado(com({ objetivo: 'outro' })).ok).toBe(false);
    expect(lerEstado(com({})).ok).toBe(true);
  });
});

describe('migração de versão', () => {
  it('passa por cada versão até a atual', () => {
    const estado = comecar(PLANO_B);
    const antigo = { ...estado, versao: 0, dispensados: undefined };
    const migracoes = {
      0: (e: Record<string, unknown>) => ({ ...e, versao: 1, dispensados: [] }),
      1: (e: Record<string, unknown>) => ({ ...e, versao: 2 }),
      2: (e: Record<string, unknown>) => ({ ...e, versao: 3 }),
    };
    expect(lerComMigracoes(antigo, migracoes)).toEqual({ ok: true, valor: estado });
  });

  it('migração que falha é recusa, e não exceção', () => {
    const migracoes = {
      0: () => {
        throw new Error('defeito');
      },
    };
    expect(lerComMigracoes({ versao: 0 }, migracoes)).toEqual({ ok: false, erro: 'formato' });
    expect(lerComMigracoes({ versao: 0 }, { 0: () => null })).toMatchObject({ erro: 'formato' });
  });
});

it('o estado guardado cresce devagar: um ano de treinos cabe com folga no aparelho', () => {
  const ano = {
    ...PLANO_B,
    atividades: { natacao: 4, superiores: 4 },
    dataDoObjetivo: '2027-12-26',
  };
  const estado = viver(comecar(ano), ano.inicio!, somarDias(ano.dataDoObjetivo, 0));
  // O Android limita cada registro do AsyncStorage a 2 MB.
  expect(JSON.stringify(estado).length).toBeLessThan(700_000);
});
