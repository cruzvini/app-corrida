import { describe, expect, it } from '@jest/globals';

import {
  acabaModerado,
  type Bloco,
  type RespostasParciais,
  type Treino,
} from '@app-corrida/rules-engine';

import { montarCaminhada, montarCorrida } from '../../../packages/rules-engine/src/blocos';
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

/** Os minutos e segundos de um pace, para a tabela ficar legível. */
const seg = (min: number, s: number) => min * 60 + s;
const PACE = {
  bemLeve: [seg(7, 20), seg(8, 10)],
  leve: [seg(6, 45), seg(7, 35)],
  moderado: [seg(6, 10), seg(6, 40)],
  forte: [seg(5, 50), seg(6, 10)],
  muitoForte: [seg(5, 25), seg(5, 40)],
};

describe('blocos (RN-26, RN-60 e RN-61)', () => {
  it.each([
    [2, '0.5 bemLeve | 1.5 leve'],
    [2.5, '0.5 bemLeve | 2 leve'],
    [3, '0.5 bemLeve | 2 leve | 0.5 bemLeve'],
    [4.5, '0.5 bemLeve | 3.5 leve | 0.5 bemLeve'],
    [5, '1 bemLeve | 3.5 leve | 0.5 bemLeve'],
    [8, '1 bemLeve | 6.5 leve | 0.5 bemLeve'],
    [32, '1 bemLeve | 30.5 leve | 0.5 bemLeve'],
  ])('RN-60, CA-50: leve e longão de %p km', (km, esperado) => {
    expect(blocosDe('leve', km)).toBe(`leve: ${esperado}`);
    expect(blocosDe('longao', km)).toBe(`longao: ${esperado}`);
  });

  it('RN-26: em "Melhorar o tempo", o longão das semanas ímpares da específica acaba moderado', () => {
    const longoes = comDetalhe(planoDe(completas(PLANO_B)))
      .filter(({ fase }) => fase === 'especifica')
      .map(({ treinos }) => desenho(treinos.find(({ tipo }) => tipo === 'longao')!.blocos));
    expect(longoes).toEqual([
      '1 bemLeve | 6.5 leve | 3 moderado | 0.5 bemLeve',
      '1 bemLeve | 10.5 leve | 0.5 bemLeve',
    ]);
    const iniciante = comDetalhe(planoDe(completas({ ...PLANO_B, nivel: 'iniciante' })));
    expect(iniciante.flatMap(({ treinos }) => treinos).some(acabaModerado)).toBe(false);
  });

  it.each([
    ['intermediario', 8, '1 bemLeve | 2.5 leve | 2.5 moderado | 1.5 forte | 0.5 bemLeve'],
    ['intermediario', 5.5, '1 bemLeve | 1.5 leve | 1.5 moderado | 1 forte | 0.5 bemLeve'],
    ['intermediario', 2, '0.5 bemLeve | 0.5 leve | 0.5 moderado | 0.5 forte'],
    ['iniciante', 5, '1 bemLeve | 1.5 leve | 2 moderado | 0.5 bemLeve'],
    ['naoPraticante', 2.5, '0.5 bemLeve | 1 leve | 1 moderado'],
  ] as const)('RN-61: progressivo, %s, %p km', (nivel, km, esperado) => {
    expect(blocosDe('progressivo', km, 30, { ...BASE, nivel })).toBe(`progressivo: ${esperado}`);
  });

  it('RN-61: a parte leve do progressivo nunca some', () => {
    for (const nivel of ['iniciante', 'avancado'] as const) {
      for (let km = 2; km <= 32; km += 0.5) {
        const respostas = completas({ ...BASE, nivel });
        const { blocos } = montarCorrida(
          { tipo: 'progressivo', distanciaKm: km, volumeKm: 30 },
          respostas,
        );
        const leve = blocos.find(({ intensidade }) => intensidade === 'leve');
        expect(leve?.distanciaKm ?? 0).toBeGreaterThanOrEqual(0.5);
      }
    }
  });

  it.each([
    [5, 20, '1.75 bemLeve | 2 × 1 (1 × 0.25) | 1 bemLeve'],
    [6, 27.5, '1.5 bemLeve | 3 × 1 (2 × 0.25) | 1 bemLeve'],
    [7.5, 32, '1.5 bemLeve | 1.5 leve | 3 × 1 (2 × 0.25) | 1 bemLeve'],
    [8, 42, '1.5 bemLeve | 1 leve | 2 × 2 (1 × 0.5) | 1 bemLeve'],
    [9, 52, '1.5 bemLeve | 2 leve | 2 × 2 (1 × 0.5) | 1 bemLeve'],
    [11, 70, '1.5 bemLeve | 1.5 leve | 3 × 2 (2 × 0.5) | 1 bemLeve'],
    [15, 200, '1.5 bemLeve | 3 leve | 4 × 2 (3 × 0.5) | 1 bemLeve'],
  ])('RN-61: limiar de %p km numa semana de %p km', (km, volume, esperado) => {
    expect(blocosDe('limiar', km, volume)).toBe(`limiar: ${esperado}`);
  });

  it.each([
    [5, 20, '1.8 bemLeve | 4 × 0.4 (3 × 0.2) | 1 bemLeve'],
    [6, 40, '1.6 bemLeve | 6 × 0.4 (5 × 0.2) | 1 bemLeve'],
    [7, 32, '1.5 bemLeve | 1.3 leve | 3 × 0.8 (2 × 0.4) | 1 bemLeve'],
    [9, 60, '1.5 bemLeve | 0.9 leve | 5 × 0.8 (4 × 0.4) | 1 bemLeve'],
    [11, 70, '1.5 bemLeve | 6 × 1 (5 × 0.5) | 1 bemLeve'],
  ])('RN-61: intervalado de %p km numa semana de %p km', (km, volume, esperado) => {
    expect(blocosDe('intervalado', km, volume)).toBe(`intervalado: ${esperado}`);
  });

  it('RN-61: ritmo do objetivo com 2, 1 ou nenhuma repetição', () => {
    expect(blocosDe('ritmoDoObjetivo', 5)).toBe(
      'ritmoDoObjetivo: 1.5 bemLeve | 2 × 1 (1 × 0.5) | 1 bemLeve',
    );
    expect(blocosDe('ritmoDoObjetivo', 4, 30, PLANO_B)).toBe(
      'ritmoDoObjetivo: 1.5 bemLeve | 0.5 leve | 1 forte | 1 bemLeve',
    );
    expect(blocosDe('ritmoDoObjetivo', 3)).toBe('leve: 0.5 bemLeve | 2 leve | 0.5 bemLeve');
  });

  it('RN-62: o objetivo é um bloco só, com a distância da prova', () => {
    expect(blocosDe('objetivo', 10, 30, PLANO_B)).toBe('objetivo: 10 forte');
  });

  it('RN-26: limiar ou intervalado com menos de 5 km vira progressivo', () => {
    expect(blocosDe('limiar', 4.5)).toMatch(/^progressivo/);
    expect(blocosDe('intervalado', 4.5)).toMatch(/^progressivo/);
  });
});

describe('esforço, zona e pace (RN-63)', () => {
  const blocosDoPlano = (respostas: RespostasParciais, tipo: string) =>
    comDetalhe(planoDe(completas(respostas)))
      .flatMap((s) => s.treinos)
      .find((treino) => treino.tipo === tipo)!.blocos;
  const paces = (respostas: RespostasParciais, tipo: string) =>
    blocosDoPlano(respostas, tipo).map(({ pace }) => pace && [pace.rapido, pace.lento]);

  it('CA-06: 5 km em 28:00 dá pace em todo bloco, e o trote é bem leve', () => {
    expect(paces(PLANO_B, 'leve')).toEqual([PACE.bemLeve, PACE.leve, PACE.bemLeve]);
    expect(paces(PLANO_B, 'limiar')).toEqual([PACE.bemLeve, PACE.forte, PACE.bemLeve]);
    const treinos = comDetalhe(planoDe(completas(PLANO_B))).flatMap((s) => s.treinos);
    const blocos = treinos.filter(ehCorrida).flatMap((t) => t.blocos);
    expect(blocos.filter((b) => !b.pace)).toEqual([]);
    for (const { recuperacao } of blocos) {
      if (!recuperacao) continue;
      expect(recuperacao).toMatchObject({ intensidade: 'bemLeve', zona: null });
      expect([recuperacao.pace!.rapido, recuperacao.pace!.lento]).toEqual(PACE.bemLeve);
    }
  });

  it('RN-63: progressivo, intervalado e ritmo da meta', () => {
    expect(paces(PLANO_B, 'progressivo').slice(1, -1)).toEqual([
      PACE.leve,
      PACE.moderado,
      PACE.forte,
    ]);
    expect(paces(PLANO_B, 'intervalado')).toContainEqual(PACE.muitoForte);
    expect(paces(PLANO_B, 'ritmoDoObjetivo')[1]).toEqual([seg(5, 41), seg(5, 41)]);
    expect(paces(PLANO_B, 'objetivo')).toEqual([[seg(5, 41), seg(5, 41)]]);
  });

  it('CA-07 e CA-52: sem tempo recente, esforço e zona, sem pace', () => {
    for (const respostas of [BASE, { ...PLANO_B, tempoRecente: undefined }]) {
      const treinos = comDetalhe(planoDe(completas(respostas as RespostasParciais)))
        .flatMap((s) => s.treinos)
        .filter(ehCorrida);
      const blocos = treinos.flatMap((treino) => treino.blocos);
      expect(blocos.every(({ pace, recuperacao }) => !pace && !recuperacao?.pace)).toBe(true);
      expect(blocos.every(({ zona }) => zona !== null)).toBe(true);
    }
    const esforcos = (tipo: Parameters<typeof montarCorrida>[0]['tipo'], respostas = AVANCADO) =>
      montarCorrida({ tipo, distanciaKm: 9, volumeKm: 30 }, completas(respostas)).blocos.map(
        ({ intensidade, zona }) => `${intensidade} ${zona!.de} a ${zona!.ate}`,
      );
    const [bemLeve, leve] = ['bemLeve 1 a 2', 'leve 2 a 2'];
    expect(esforcos('limiar')).toEqual([bemLeve, leve, 'forte 4 a 4', bemLeve]);
    expect(esforcos('intervalado')).toEqual([bemLeve, leve, 'muitoForte 5 a 5', bemLeve]);
    expect(esforcos('progressivo')).toEqual([
      bemLeve,
      leve,
      'moderado 3 a 3',
      'forte 4 a 4',
      bemLeve,
    ]);
  });

  it.each([
    ['completar', 10, 'moderado'],
    ['melhorarTempo', 10, 'forte'],
    ['melhorarTempo', 30, 'forte'],
    ['melhorarTempo', 42.2, 'moderado'],
  ] as const)('RN-63: o objetivo de %s, %p km, é %s', (objetivo, distanciaKm, esperado) => {
    const respostas = completas({
      ...BASE,
      objetivo,
      distanciaKm,
      dataDoObjetivo: '2027-06-06',
    });
    const [bloco] = montarCorrida(
      { tipo: 'objetivo', distanciaKm, volumeKm: 30 },
      respostas,
    ).blocos;
    expect(bloco!.intensidade).toBe(esperado);
    const ritmo = montarCorrida(
      { tipo: 'ritmoDoObjetivo', distanciaKm: 5, volumeKm: 30 },
      respostas,
    );
    expect(ritmo.blocos[1]!.intensidade).toBe(esperado);
  });

  it('RN-63: corrida e caminhada, zona 2 correndo e 1 caminhando, sem pace', () => {
    const { blocos, duracaoMin } = montarCaminhada(1);
    expect(duracaoMin).toBe(34);
    expect(blocos).toMatchObject([
      { papel: 'caminhada', duracaoMin: 5, zona: { de: 1, ate: 1 }, pace: null },
      {
        vezes: 8,
        duracaoMin: 1,
        intensidade: 'leve',
        zona: { de: 2, ate: 2 },
        pace: null,
        recuperacao: { vezes: 8, duracaoMin: 2, zona: { de: 1, ate: 1 }, pace: null },
      },
      { papel: 'caminhada', duracaoMin: 5, zona: { de: 1, ate: 1 }, pace: null },
    ]);
  });

  it('P-08: faixa inteira acima de 15:00/km vira esforço em palavras', () => {
    const devagar = { ...PLANO_B, tempoRecente: { distanciaKm: 5, segundos: 70 * 60 } };
    expect(paces(devagar, 'leve')).toEqual([null, null, null]);
    const quase = { ...PLANO_B, tempoRecente: { distanciaKm: 5, segundos: 62 * 60 } };
    // O bem leve já passou do limite, e o leve ainda não.
    expect(paces(quase, 'leve')).toEqual([null, [expect.any(Number), 900], null]);
  });

  it('RN-66: com tempo recente e sem meta possível, o objetivo usa a faixa do esforço', () => {
    const semMeta = {
      ...PLANO_B,
      distanciaKm: 42.2,
      dataDoObjetivo: '2027-01-24',
      tempoRecente: { distanciaKm: 1.5, segundos: 1330 },
    };
    expect(completas(semMeta).metaSegundos).toBeNull();
    // Acima de 30 km, moderado; e, com esse tempo, a faixa inteira passa de 15:00/km.
    expect(blocosDoPlano(semMeta, 'objetivo')).toMatchObject([
      { intensidade: 'moderado', pace: null },
    ]);
  });
});

describe('estimativas (RN-28 e RN-63)', () => {
  const minutos = (tipo: Parameters<typeof montarCorrida>[0]['tipo'], km: number, r = BASE) =>
    montarCorrida({ tipo, distanciaKm: km, volumeKm: 30 }, completas(r)).duracaoMin;

  it('RN-28: a duração sai do pace do nível, ou do meio da faixa com tempo recente', () => {
    // 3,5 km leves e 1,5 bem leve, 8% mais lento.
    expect(minutos('leve', 5, { ...BASE, nivel: 'iniciante' })).toBe(Math.round(8 * 5.12));
    expect(minutos('leve', 5)).toBe(Math.round(7 * 5.12));
    expect(minutos('leve', 8, AVANCADO)).toBe(Math.round(6.25 * 8.12));
    expect(minutos('progressivo', 8)).toBe(
      Math.round((1.5 * 1.08 + 2.5 + 2.5 * 0.92 + 1.5 * 0.87) * 7),
    );
    // O dia do objetivo dura a meta.
    expect(minutos('objetivo', 10, PLANO_B)).toBe(57);
  });
});
