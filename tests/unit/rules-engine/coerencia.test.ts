// RN-31: cada item quebra a proposta, venha ela de que provedor for.
import { describe, expect, it } from '@jest/globals';

import {
  detalharSemana,
  estruturarPlano,
  montarPlano,
  somarDias,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import { incoerencias, mexeNoPassado } from '../../../packages/rules-engine/src/coerencia';
import { BASE, completas, em, HOJE, planoDe } from './apoio';

const RESPOSTAS: RespostasParciais = {
  ...BASE,
  inicio: '2027-01-04',
  atividades: { inferiores: 1, natacao: 1 },
};

type Mexer = (semanas: { [C in keyof Semana]: Semana[C] }[]) => void;

/** Os itens que a proposta mexida quebra, e o que o motor responde a ela. */
function quebrar(mexer: Mexer, parciais = RESPOSTAS) {
  const respostas = completas(parciais);
  const semanas = structuredClone(planoDe(respostas).semanas) as Semana[];
  mexer(semanas);
  const resultado = montarPlano(respostas, { versao: 1, semanas }, em(HOJE));
  const plano = { ...planoDe(respostas), semanas };
  return {
    itens: [...new Set(incoerencias(plano).map(({ item }) => item))],
    erro: resultado.ok ? null : resultado.erro,
  };
}

const treino = (semanas: readonly Semana[], serve: (t: Treino) => boolean) => {
  for (const semana of semanas) {
    const indice = semana.treinos?.findIndex(serve) ?? -1;
    if (indice >= 0) return { lista: semana.treinos as Treino[], indice };
  }
  throw new Error('treino não encontrado');
};
const trocar = (
  semanas: readonly Semana[],
  serve: (t: Treino) => boolean,
  mudanca: Partial<Treino>,
) => {
  const { lista, indice } = treino(semanas, serve);
  lista[indice] = { ...lista[indice]!, ...mudanca };
};
const doTipo = (tipo: string) => (t: Treino) => t.tipo === tipo;

describe('erros de coerência (RN-31)', () => {
  it('a proposta sem defeito passa', () => {
    expect(quebrar(() => undefined)).toEqual({ itens: [], erro: null });
  });

  it.each<[string, number, Mexer]>([
    ['1: uma corrida a menos', 1, (s) => void (s[1]!.treinos as Treino[]).shift()],
    [
      '1: uma atividade a menos',
      1,
      (s) => {
        const { lista, indice } = treino(s, doTipo('natacao'));
        lista.splice(indice, 1);
      },
    ],
    [
      '2: semana sem corrida',
      2,
      (s) => (s[1] = { ...s[1]!, treinos: s[1]!.treinos!.filter(doTipo('natacao')) }),
    ],
    ['2: treino antes do início', 2, (s) => trocar(s, doTipo('leve'), { data: '2027-01-03' })],
    ['2: treino fora da semana dele', 2, (s) => trocar(s, doTipo('leve'), { data: '2027-01-13' })],
    ['2: semanas fora de ordem', 2, (s) => (s[2] = { ...s[2]!, inicio: '2027-01-19' })],
    ['2: plano que não chega ao objetivo', 2, (s) => void s.pop()],
    ['2: semana sem nenhuma corrida prevista', 2, (s) => (s[3] = { ...s[3]!, corridas: 0 })],
    ['3: duas corridas no dia', 3, (s) => trocar(s, doTipo('longao'), { data: '2027-01-08' })],
    [
      '3: a mesma atividade repetida no dia',
      3,
      (s) => {
        const { lista, indice } = treino(s, doTipo('natacao'));
        lista.push({ ...lista[indice]!, id: 'outra' });
      },
    ],
    [
      '4: puxados em dias seguidos',
      4,
      (s) => {
        const sabado = { data: '2027-01-09', tipo: 'progressivo' as const };
        trocar(s, (t) => t.tipo === 'leve' && t.data === '2027-01-08', sabado);
      },
    ],
    [
      '4: perna na véspera do longão',
      4,
      (s) => trocar(s, doTipo('inferiores'), { data: '2027-01-09' }),
    ],
    ['5: longão acima do passo', 5, (s) => (s[1] = { ...s[1]!, longaoKm: 9.5 })],
    [
      '5: leve maior que o longão da semana',
      5,
      (s) => {
        const { lista, indice } = treino(s, doTipo('leve'));
        const { blocos } = lista[indice]!;
        const maior = [{ ...blocos[0]!, distanciaKm: 9 }];
        lista[indice] = { ...lista[indice]!, distanciaKm: 9, blocos: maior };
      },
    ],
    ['6: corrida sem bloco', 6, (s) => trocar(s, doTipo('leve'), { blocos: [] })],
    ['6: soma dos blocos errada', 6, (s) => trocar(s, doTipo('leve'), { distanciaKm: 4 })],
    [
      '6: bloco sem distância nem duração',
      6,
      (s) => {
        const { lista, indice } = treino(s, doTipo('leve'));
        const { blocos } = lista[indice]!;
        lista[indice] = { ...lista[indice]!, blocos: [{ ...blocos[0]!, distanciaKm: null }] };
      },
    ],
    [
      '6: pace acima de 15:00/km',
      6,
      (s) => {
        const { lista, indice } = treino(s, doTipo('leve'));
        const { blocos } = lista[indice]!;
        const pace = { rapido: 890, lento: 960 };
        lista[indice] = { ...lista[indice]!, blocos: [{ ...blocos[0]!, pace }] };
      },
    ],
    [
      '6: leve com um bloco só (RN-62)',
      6,
      (s) => {
        const { lista, indice } = treino(s, doTipo('leve'));
        const { blocos, distanciaKm } = lista[indice]!;
        lista[indice] = { ...lista[indice]!, blocos: [{ ...blocos[1]!, distanciaKm }] };
      },
    ],
    ['6: atividade com distância', 6, (s) => trocar(s, doTipo('natacao'), { distanciaKm: 2 })],
  ])('RN-31.%s', (_, item, mexer) => {
    const { itens, erro } = quebrar(mexer);
    expect(itens).toContain(item);
    expect(erro).toBe('incoerente');
  });

  it('RN-31.2: a semana do objetivo precisa do treino dele no dia', () => {
    const curto = { ...BASE, dataDoObjetivo: '2027-01-17' };
    const semObjetivo: Mexer = (s) => trocar(s, doTipo('objetivo'), { tipo: 'leve' });
    // Fora do objetivo, um bloco só também é erro.
    expect(quebrar(semObjetivo, curto)).toEqual({ itens: [2, 6], erro: 'incoerente' });
    const outroDia: Mexer = (s) => trocar(s, doTipo('objetivo'), { data: '2027-01-14' });
    expect(quebrar(outroDia, curto).itens).toContain(2);
  });

  it('RN-31.6: treino de antes da entrega 002 não é erro, e proposta nova sem zona é', () => {
    const respostas = completas(RESPOSTAS);
    const plano = planoDe(respostas);
    const semanas = structuredClone(plano.semanas) as Semana[];
    const { lista, indice } = treino(semanas, doTipo('leve'));
    const { blocos, distanciaKm } = lista[indice]!;
    const antigo = { ...blocos[1]!, distanciaKm, zona: null };
    lista[indice] = { ...lista[indice]!, blocos: [antigo] };
    expect(incoerencias({ ...plano, semanas })).toEqual([]);
    expect(montarPlano(respostas, { versao: 1, semanas }, em(HOJE))).toEqual({
      ok: false,
      erro: 'incoerente',
    });
  });

  it('RN-31.6: na corrida e caminhada, a soma é dos minutos', () => {
    const caminhada = { ...RESPOSTAS, nivel: 'naoPraticante' } as const;
    const errar: Mexer = (s) => trocar(s, doTipo('corridaECaminhada'), { duracaoMin: 30 });
    expect(quebrar(errar, caminhada)).toEqual({ itens: [6], erro: 'incoerente' });
  });

  it('RN-31.4: com o aviso RK-6, a perna na véspera do longão passa', () => {
    const pernas = { ...RESPOSTAS, corridasPorSemana: 3, atividades: { inferiores: 7 } };
    expect(quebrar(() => undefined, pernas)).toEqual({ itens: [], erro: null });
  });

  it('RN-31.7: dia passado e treino feito não mudam; o pendente que virou "não fiz", sim', () => {
    const { semanas } = planoDe(completas(RESPOSTAS));
    const antes = semanas[0]!.treinos as Treino[];
    const hoje = '2027-01-08';
    const mudar = (i: number, mudanca: Partial<Treino>) =>
      antes.map((t, n) => (n === i ? { ...t, ...mudanca } : t));
    const futuro = antes.findIndex(({ data }) => data > hoje);
    expect(mexeNoPassado(antes, mudar(futuro, { data: hoje }), null, hoje)).toBe(false);
    expect(mexeNoPassado(antes, mudar(0, { distanciaKm: 1 }), null, hoje)).toBe(true);
    expect(mexeNoPassado(antes, mudar(0, { situacao: 'naoFeito' }), antes[0]!.id, hoje)).toBe(
      false,
    );
    expect(mexeNoPassado(antes, antes.slice(1), null, hoje)).toBe(true);
    const novo = { ...antes[0]!, id: 'novo' };
    expect(mexeNoPassado(antes, [...antes, novo], null, hoje)).toBe(true);
    const feito = mudar(futuro, { situacao: 'feito' });
    expect(mexeNoPassado(feito, mudar(futuro, { data: hoje }), null, hoje)).toBe(true);
  });
});

describe('montar o plano a partir de uma proposta (ADR 0022)', () => {
  const respostas = completas(RESPOSTAS);
  const semanas = estruturarPlano(respostas);
  const contexto = em('2027-01-04');

  it.each([null, 'texto', {}, { versao: 2, semanas: [] }, { versao: 1, semanas: [{}] }])(
    'proposta fora do formato: %p',
    (proposta) => {
      expect(montarPlano(respostas, proposta, contexto)).toEqual({ ok: false, erro: 'formato' });
    },
  );

  it.each([
    ['vazia', []],
    ['sem os treinos da primeira semana', semanas],
  ])('proposta %s é incoerente', (_, lista) => {
    const resultado = montarPlano(respostas, { versao: 1, semanas: lista }, contexto);
    expect(resultado).toEqual({ ok: false, erro: 'incoerente' });
  });

  it('o provedor não diz o que a pessoa fez: marca, nota e id são refeitos', () => {
    const [primeira] = semanas;
    const detalhada = detalharSemana(primeira!, semanas, respostas, 'provedor');
    const treinos = detalhada.treinos!.map((t) => ({ ...t, situacao: 'feito', passouPara: HOJE }));
    const lista = [{ ...detalhada, treinos, maisLeve: true }, ...semanas.slice(1)];
    const resultado = montarPlano(respostas, { versao: 1, semanas: lista }, contexto);
    const plano = resultado.ok ? resultado.valor : null;
    expect(plano!.semanas[0]!.maisLeve).toBe(false);
    expect(plano!.semanas[0]!.treinos!.every((t) => t.situacao === 'previsto')).toBe(true);
    expect(plano!.semanas[0]!.treinos![0]!.id).toBe('p0-1-1');
    expect(plano!.criadoEm).toBe(contexto.agora);
    expect(somarDias(plano!.respostas.inicio, 0)).toBe('2027-01-04');
  });
});
