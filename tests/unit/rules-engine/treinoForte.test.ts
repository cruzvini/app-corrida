// RN-65: treino forte só da 3ª semana em diante e, depois de um objetivo longo, só 2 semanas depois de
// os longões voltarem (P-140 da entrega 001).
import { describe, expect, it } from '@jest/globals';

import type { RespostasParciais } from '@app-corrida/rules-engine';

import { BASE, comDetalhe, completas, planoDe } from './apoio';
import { ehCorrida } from './invariantes';

const FORTES = ['progressivo', 'limiar', 'intervalado', 'ritmoDoObjetivo'];

/** Os treinos fortes de cada semana. */
const fortesPorSemana = (respostas: RespostasParciais) =>
  comDetalhe(planoDe(completas(respostas))).map(({ treinos }) =>
    treinos.filter(({ tipo }) => FORTES.includes(tipo)).map(({ tipo }) => tipo),
  );

/** Domingo, 05/04/2027 na segunda: o plano novo começa no dia seguinte ao objetivo. */
const depoisDe = (distanciaKm: number): RespostasParciais => ({
  ...BASE,
  nivel: 'avancado',
  corridaMaisLongaKm: 18,
  corridasPorSemana: 5,
  distanciaKm: 42.2,
  inicio: '2027-04-05',
  dataDoObjetivo: '2027-10-10',
  historico: {
    maiorCorridaKm: 18,
    maiorNaVoltaKm: 18,
    etapa: null,
    objetivo: { data: '2027-04-04', distanciaKm },
  },
});

describe('treino forte (RN-65)', () => {
  it('CA-58: no primeiro plano, duas semanas sem treino forte, e toda corrida com blocos', () => {
    for (const nivel of ['iniciante', 'intermediario', 'avancado'] as const) {
      const semanas = comDetalhe(planoDe(completas({ ...BASE, nivel, distanciaKm: 21.1 })));
      const duas = semanas.slice(0, 2).flatMap(({ treinos }) => treinos.filter(ehCorrida));
      expect(duas.filter(({ tipo }) => FORTES.includes(tipo))).toEqual([]);
      expect(duas.filter(({ blocos }) => blocos.length < 2)).toEqual([]);
    }
  });

  it('CA-59: depois de 42,2 km, as semanas 4 e 5 têm longão e nenhum treino forte', () => {
    const semanas = comDetalhe(planoDe(completas(depoisDe(42.2))));
    expect(semanas.slice(0, 3).map(({ tipo }) => tipo)).toEqual(Array(3).fill('recuperacao'));
    expect(semanas.slice(3, 5).every(({ longaoKm }) => longaoKm !== null)).toBe(true);
    const fortes = fortesPorSemana(depoisDe(42.2));
    expect(fortes.slice(0, 5).flat()).toEqual([]);
    expect(fortes[5]).toEqual(['progressivo', 'limiar']);
  });

  it('RN-65: até 10 km, as duas semanas continuam contando do começo do plano', () => {
    const fortes = fortesPorSemana(depoisDe(10));
    expect(fortes[0]).toEqual([]);
    expect(fortes[1]).toEqual([]);
    expect(fortes[2]).not.toEqual([]);
    // Um passo acima do limite já muda.
    expect(fortesPorSemana(depoisDe(10.1)).slice(0, 4).flat()).toEqual([]);
  });

  it('RN-65: sem objetivo, o rodízio começa na primeira semana que aceita treino forte', () => {
    const respostas = { ...depoisDe(21.1), objetivo: 'semObjetivo' } as const;
    // 2 de recuperação, 2 de adaptação. A 5ª abre o rodízio, com dois por semana.
    const fortes = fortesPorSemana(respostas);
    expect(fortes.slice(0, 5)).toEqual([[], [], [], [], ['progressivo', 'limiar']]);
  });
});
