import { describe, expect, it } from '@jest/globals';

import {
  diaDaSemana,
  type AtividadesPorSemana,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import { BASE, comDetalhe, completas, planoDe } from './apoio';

/** Meia maratona longa: a semana 3 é de carga e com qualidade. */
const LONGA: RespostasParciais = {
  ...BASE,
  distanciaKm: 21.1,
  dataDoObjetivo: '2027-07-04',
};
const DIAS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];

function semana(respostas: RespostasParciais, numero = 3) {
  const plano = planoDe(completas(respostas));
  return { plano, semana: comDetalhe(plano)[numero - 1]! };
}

function agenda({ treinos }: Semana & { treinos: Treino[] }): string[] {
  return DIAS.map((nome, i) => {
    const noDia = treinos.filter(({ data }) => diaDaSemana(data) === i + 1);
    return `${nome}: ${noDia.map(({ tipo }) => tipo).join(' + ') || 'livre'}`;
  });
}

const com = (atividades: AtividadesPorSemana, corridasPorSemana = 4) =>
  semana({ ...LONGA, atividades, corridasPorSemana });

describe('outras atividades na semana (RN-24)', () => {
  it('RN-24: o exemplo de Produto, dia por dia', () => {
    expect(agenda(com({ superiores: 2, inferiores: 1 }).semana)).toEqual([
      'seg: leve + superiores',
      'ter: superiores',
      'qua: progressivo',
      'qui: inferiores',
      'sex: leve',
      'sáb: livre',
      'dom: longao',
    ]);
  });

  it('CA-11: inferiores fora da véspera da qualidade e do longão, com 1 dia livre', () => {
    const { semana: carga } = com({ inferiores: 1 });
    const dia = diaDaSemana(carga.treinos.find(({ tipo }) => tipo === 'inferiores')!.data);
    expect([2, 6]).not.toContain(dia);
    expect(agenda(carga).filter((linha) => linha.endsWith('livre')).length).toBeGreaterThan(0);
  });

  it('RN-24.2: duas de perna em dias diferentes, quando dá', () => {
    const { semana: carga } = com({ inferiores: 1, ciclismo: 1 });
    const pernas = carga.treinos.filter(({ tipo }) => ['inferiores', 'ciclismo'].includes(tipo));
    expect(new Set(pernas.map(({ data }) => data)).size).toBe(2);
  });

  it('RN-24.4: o dia livre é o sábado; com 7 corridas ou mais de 12 no total, não há', () => {
    expect(agenda(com({ natacao: 5, superiores: 3 }).semana)[5]).toBe('sáb: livre');
    expect(agenda(com({ natacao: 5, superiores: 4 }).semana).join()).not.toContain('livre');
    expect(agenda(com({}, 7).semana).join()).not.toContain('livre');
    expect(agenda(com({ natacao: 7 }, 3).semana).join()).not.toContain('livre');
  });

  it('RN-24.5: perna demais faz a qualidade virar leve, e não a véspera', () => {
    // Fora da véspera da qualidade (ter) e do longão (sáb) sobram 5 dias para 6 vezes.
    const { semana: carga, plano } = com({ inferiores: 6 }, 6);
    expect(agenda(carga)[2]).toBe('qua: leve + inferiores');
    expect(plano.riscos.map(({ codigo }) => codigo)).not.toContain('RK-6');
  });

  it('RN-24.5: sem saída, vale o plano com o aviso RK-6', () => {
    const { semana: carga, plano } = com({ inferiores: 7 }, 3);
    expect(agenda(carga)[5]).toBe('sáb: inferiores');
    expect(plano.riscos.map(({ codigo }) => codigo)).toContain('RK-6');
  });

  it('RN-14: na semana de entrada, na proporção dos dias', () => {
    const { semana: entrada } = semana({ ...LONGA, atividades: { natacao: 4, superiores: 1 } }, 1);
    // Quarta a domingo: 4 × 5/7 = 3 e 1 × 5/7 = 1.
    const vezes = (tipo: string) => entrada.treinos.filter((treino) => treino.tipo === tipo).length;
    expect([vezes('natacao'), vezes('superiores')]).toEqual([3, 1]);
  });

  it('RN-14: na entrada de um dia só, o que não cabe fica de fora', () => {
    const domingo = { ...LONGA, inicio: '2027-01-10', corridasPorSemana: 1 };
    const { semana: entrada } = semana({ ...domingo, atividades: { natacao: 7, ciclismo: 6 } }, 1);
    expect(entrada.treinos).toHaveLength(2);
    expect(entrada.treinos[0]!.tipo).toBe('leve');
  });
});
