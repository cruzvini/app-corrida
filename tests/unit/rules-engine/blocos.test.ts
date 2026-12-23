import { describe, expect, it } from '@jest/globals';

import type { Bloco, RespostasParciais, Treino } from '@app-corrida/rules-engine';

import { montarCorrida } from '../../../packages/rules-engine/src/blocos';
import { BASE, comDetalhe, completas, planoDe, PLANO_B } from './apoio';
import { ehCorrida, problemasDoTreino } from './invariantes';

const AVANCADO: RespostasParciais = { ...BASE, nivel: 'avancado', corridaMaisLongaKm: 12 };

/** "1,5 leve · 3 × 1 (0,25) · 1 leve" */
function desenho(blocos: readonly Bloco[]): string {
  return blocos
    .map(({ vezes, distanciaKm, intensidade, recuperacao }) =>
      vezes > 1 || recuperacao
        ? `${vezes} × ${distanciaKm} (${recuperacao?.vezes ?? 0} × ${recuperacao?.distanciaKm ?? 0})`
        : `${distanciaKm} ${intensidade}`,
    )
    .join(' | ');
}

function blocosDe(
  tipo: Parameters<typeof montarCorrida>[0]['tipo'],
  distanciaKm: number,
  volumeKm = 30,
  respostas = BASE,
) {
  const corrida = montarCorrida({ tipo, distanciaKm, volumeKm }, completas(respostas));
  expect(problemasDoTreino({ ...corrida } as Treino)).toEqual([]);
  return `${corrida.tipo}: ${desenho(corrida.blocos)}`;
}

describe('blocos (RN-26)', () => {
  it('RN-26: leve e longão são um bloco só', () => {
    expect(blocosDe('leve', 5)).toBe('leve: 5 leve');
    expect(blocosDe('longao', 12)).toBe('longao: 12 leve');
  });

  it('RN-26: em "Melhorar o tempo", o longão das semanas ímpares da específica acaba moderado', () => {
    const longoes = comDetalhe(planoDe(completas(PLANO_B)))
      .filter(({ fase }) => fase === 'especifica')
      .map(({ treinos }) => desenho(treinos.find(({ tipo }) => tipo === 'longao')!.blocos));
    expect(longoes).toEqual(['8 leve | 3 moderado', '12 leve']);
    const iniciante = comDetalhe(planoDe(completas({ ...PLANO_B, nivel: 'iniciante' })));
    const blocos = iniciante.flatMap(({ treinos }) =>
      treinos.filter(({ tipo }) => tipo === 'longao').map((treino) => treino.blocos.length),
    );
    expect(new Set(blocos)).toEqual(new Set([1]));
  });

  it.each([
    ['intermediario', 8, 'progressivo: 4 leve | 2.5 moderado | 1.5 forte'],
    ['intermediario', 5.5, 'progressivo: 3 leve | 1.5 moderado | 1 forte'],
    ['iniciante', 5, 'progressivo: 3 leve | 2 moderado'],
    ['naoPraticante', 2.5, 'progressivo: 1.5 leve | 1 moderado'],
  ] as const)('RN-26: progressivo, %s, %p km', (nivel, km, esperado) => {
    expect(blocosDe('progressivo', km, 30, { ...BASE, nivel })).toBe(esperado);
  });

  it.each([
    [5, 20, 'limiar: 1.75 leve | 2 × 1 (1 × 0.25) | 1 leve'],
    [6, 27.5, 'limiar: 1.5 leve | 3 × 1 (2 × 0.25) | 1 leve'],
    [8, 42, 'limiar: 2.5 leve | 2 × 2 (1 × 0.5) | 1 leve'],
    [9, 52, 'limiar: 3.5 leve | 2 × 2 (1 × 0.5) | 1 leve'],
    [11, 70, 'limiar: 3 leve | 3 × 2 (2 × 0.5) | 1 leve'],
    [15, 200, 'limiar: 4.5 leve | 4 × 2 (3 × 0.5) | 1 leve'],
  ])('RN-26: limiar de %p km numa semana de %p km', (km, volume, esperado) => {
    expect(blocosDe('limiar', km, volume)).toBe(esperado);
  });

  it.each([
    [5, 20, 'intervalado: 1.8 leve | 4 × 0.4 (3 × 0.2) | 1 leve'],
    [6, 40, 'intervalado: 1.6 leve | 6 × 0.4 (5 × 0.2) | 1 leve'],
    [7, 32, 'intervalado: 2.8 leve | 3 × 0.8 (2 × 0.4) | 1 leve'],
    [9, 60, 'intervalado: 2.4 leve | 5 × 0.8 (4 × 0.4) | 1 leve'],
    [11, 70, 'intervalado: 1.5 leve | 6 × 1 (5 × 0.5) | 1 leve'],
  ])('RN-26: intervalado de %p km numa semana de %p km', (km, volume, esperado) => {
    expect(blocosDe('intervalado', km, volume)).toBe(esperado);
  });

  it('RN-26: ritmo do objetivo com 2, 1 ou nenhuma repetição', () => {
    expect(blocosDe('ritmoDoObjetivo', 5)).toBe(
      'ritmoDoObjetivo: 1.5 leve | 2 × 1 (1 × 0.5) | 1 leve',
    );
    expect(blocosDe('ritmoDoObjetivo', 4)).toBe('ritmoDoObjetivo: 2 leve | 1 moderado | 1 leve');
    expect(blocosDe('ritmoDoObjetivo', 3)).toBe('leve: 3 leve');
  });

  it('RN-26: limiar ou intervalado com menos de 5 km vira progressivo', () => {
    expect(blocosDe('limiar', 4.5)).toMatch(/^progressivo/);
    expect(blocosDe('intervalado', 4.5)).toMatch(/^progressivo/);
  });
});

describe('pace e intensidade (RN-27)', () => {
  const paces = (respostas: RespostasParciais, tipo: string) => {
    const treinos = comDetalhe(planoDe(completas(respostas))).flatMap((s) => s.treinos);
    return treinos
      .find((treino) => treino.tipo === tipo)!
      .blocos.map(({ pace }) => pace && [pace.rapido, pace.lento]);
  };
  const seg = (min: number, s: number) => min * 60 + s;

  it('CA-06: 5 km em 28:00 dá leve de 6:45 a 7:35 e limiar de 5:50 a 6:10 em todo bloco', () => {
    expect(paces(PLANO_B, 'leve')).toEqual([[seg(6, 45), seg(7, 35)]]);
    expect(paces(PLANO_B, 'limiar')).toEqual([
      [seg(6, 45), seg(7, 35)],
      [seg(5, 50), seg(6, 10)],
      [seg(6, 45), seg(7, 35)],
    ]);
    const treinos = comDetalhe(planoDe(completas(PLANO_B))).flatMap((s) => s.treinos);
    const semPace = treinos.filter(ehCorrida).flatMap((t) => t.blocos.filter((b) => !b.pace));
    expect(semPace).toEqual([]);
  });

  it('RN-27: progressivo, intervalado e ritmo da meta', () => {
    expect(paces(PLANO_B, 'progressivo')).toEqual([
      [seg(6, 45), seg(7, 35)],
      [seg(6, 10), seg(6, 40)],
      [seg(5, 50), seg(6, 10)],
    ]);
    expect(paces(PLANO_B, 'intervalado')[1]).toEqual([seg(5, 25), seg(5, 40)]);
    expect(paces(PLANO_B, 'ritmoDoObjetivo')[1]).toEqual([seg(5, 41), seg(5, 41)]);
    expect(paces(PLANO_B, 'objetivo')).toEqual([[seg(5, 41), seg(5, 41)]]);
  });

  it('CA-07: sem tempo recente, só intensidade em palavras', () => {
    for (const respostas of [BASE, { ...PLANO_B, tempoRecente: undefined }]) {
      const treinos = comDetalhe(planoDe(completas(respostas as RespostasParciais)))
        .flatMap((s) => s.treinos)
        .filter(ehCorrida);
      const blocos = treinos.flatMap((treino) => treino.blocos);
      expect(blocos.every(({ pace, recuperacao }) => !pace && !recuperacao?.pace)).toBe(true);
    }
    const intensidade = (tipo: Parameters<typeof montarCorrida>[0]['tipo'], km = 8) =>
      montarCorrida({ tipo, distanciaKm: km, volumeKm: 30 }, completas(AVANCADO)).blocos.map(
        (bloco) => bloco.intensidade,
      );
    expect(intensidade('limiar')).toEqual(['leve', 'moderado', 'leve']);
    expect(intensidade('intervalado')).toEqual(['leve', 'forte', 'leve']);
    expect(intensidade('progressivo')).toEqual(['leve', 'moderado', 'forte']);
    expect(intensidade('objetivo', 10)).toEqual(['moderado']);
  });

  it('P-08: faixa inteira acima de 15:00/km vira intensidade em palavras', () => {
    const devagar = { ...PLANO_B, tempoRecente: { distanciaKm: 5, segundos: 70 * 60 } };
    expect(paces(devagar, 'leve')).toEqual([null]);
    const quase = { ...PLANO_B, tempoRecente: { distanciaKm: 5, segundos: 62 * 60 } };
    expect(paces(quase, 'leve')[0]![1]).toBe(900);
  });

  it('RN-10: com tempo recente e sem meta possível, o objetivo fica sem pace', () => {
    const semMeta = {
      ...PLANO_B,
      distanciaKm: 42.2,
      dataDoObjetivo: '2027-01-24',
      tempoRecente: { distanciaKm: 1.5, segundos: 1330 },
    };
    expect(paces(semMeta, 'objetivo')).toEqual([null]);
  });
});

describe('estimativas (RN-28)', () => {
  const minutos = (tipo: Parameters<typeof montarCorrida>[0]['tipo'], km: number, r = BASE) =>
    montarCorrida({ tipo, distanciaKm: km, volumeKm: 30 }, completas(r)).duracaoMin;

  it('RN-28: a duração sai do pace do nível, ou do meio da faixa com tempo recente', () => {
    expect(minutos('leve', 5, { ...BASE, nivel: 'iniciante' })).toBe(40);
    expect(minutos('leve', 5)).toBe(35);
    expect(minutos('leve', 8, AVANCADO)).toBe(50);
    expect(minutos('leve', 5, PLANO_B)).toBe(36);
    // 4 km leves, 2,5 moderados e 1,5 forte a 7:00/km.
    expect(minutos('progressivo', 8)).toBe(Math.round((4 + 2.5 * 0.92 + 1.5 * 0.82) * 7));
    // O dia do objetivo dura a meta.
    expect(minutos('objetivo', 10, PLANO_B)).toBe(57);
  });
});
