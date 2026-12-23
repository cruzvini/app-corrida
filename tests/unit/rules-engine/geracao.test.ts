import { describe, expect, it } from '@jest/globals';

import {
  diaDaSemana,
  diasEntre,
  fasesDoPlano,
  somarDias,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import { BASE, comDetalhe, completas, HOJE, planoDe, PLANO_A, PLANO_B } from './apoio';
import { ehCorrida } from './invariantes';

const plano = (respostas: RespostasParciais) => planoDe(completas(respostas));
const semanasDe = (respostas: RespostasParciais) => comDetalhe(plano(respostas));
const DIAS = ['', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const dia = ({ data }: Treino) => DIAS[diaDaSemana(data)];
const corridas = ({ treinos }: { treinos: Treino[] }) => treinos.filter(ehCorrida);
const tipos = (semana: { treinos: Treino[] }) =>
  corridas(semana).map((treino) => `${dia(treino)} ${treino.tipo}`);
const longoes = (semanas: readonly Semana[]) => semanas.map(({ longaoKm }) => longaoKm);
const cheia = (respostas: RespostasParciais) => semanasDe(respostas)[1]!;

describe('planos de referência de Produto', () => {
  it('Plano A: 13 semanas até 04/04/2027, das etapas ao longão de 5 km', () => {
    const { respostas, semanas } = plano(PLANO_A);
    expect(respostas.dataDoObjetivo).toBe('2027-04-04');
    expect(semanas).toHaveLength(13);
    expect(semanas.map(({ etapa }) => etapa)).toEqual([
      ...[1, 2, 3, 4, 5, 6, 7, 8, 9],
      ...[null, null, null, null],
    ]);
    expect(
      semanas.slice(9).map(({ longaoKm, leveKm, volumeKm }) => [longaoKm, leveKm, volumeKm]),
    ).toEqual([
      [4, 2.5, 9],
      [4.5, 3, 10.5],
      [5, 3.5, 12],
      [null, 2, 9],
    ]);
  });

  it('Plano B: a tabela inteira', () => {
    const semanas = semanasDe(PLANO_B);
    const linhas = semanas.map((semana) => {
      const qualidade = corridas(semana).find(
        ({ tipo }) => !['leve', 'longao', 'objetivo'].includes(tipo),
      );
      const repeticoes = qualidade?.blocos.find(({ papel }) => papel === 'repeticoes');
      return [
        semana.inicio.slice(5),
        semana.fase,
        semana.tipo,
        semana.longaoKm,
        semana.leveKm,
        semana.volumeKm,
        qualidade?.tipo ?? null,
        repeticoes ? `${repeticoes.vezes} × ${repeticoes.distanciaKm}` : null,
      ];
    });
    expect(linhas).toEqual([
      ['01-06', 'base', 'entrada', null, 5, 15, null, null],
      ['01-11', 'base', 'carga', 8, 5, 23, null, null],
      ['01-18', 'base', 'carga', 8.5, 5.5, 25, 'progressivo', null],
      ['01-25', 'base', 'carga', 9, 6, 27, 'progressivo', null],
      ['02-01', 'construcao', 'descarga', 6, 4.5, 19.5, null, null],
      ['02-08', 'construcao', 'carga', 9.5, 6, 27.5, 'limiar', '3 × 1'],
      ['02-15', 'construcao', 'carga', 10, 6.5, 29.5, 'limiar', '3 × 1'],
      ['02-22', 'especifica', 'carga', 11, 7, 32, 'intervalado', '3 × 0.8'],
      ['03-01', 'especifica', 'carga', 12, 7.5, 34.5, 'limiar', '3 × 1'],
      ['03-08', 'polimento', 'objetivo', null, 5, 25, 'ritmoDoObjetivo', '2 × 1'],
    ]);
    expect(tipos(semanas[0]!)).toEqual(['qua leve', 'sex leve', 'dom leve']);
    expect(tipos(semanas[9]!)).toEqual([
      'seg leve',
      'qua ritmoDoObjetivo',
      'sex leve',
      'dom objetivo',
    ]);
  });
});

describe('semana e ponto de partida', () => {
  it.each([0, 1, 2, 3, 4, 5, 6])(
    'RN-14 e CA-09: começando %p dias depois de segunda, o dia de início tem corrida',
    (depois) => {
      for (const corridasPorSemana of [1, 2, 3, 4, 5, 6, 7]) {
        const inicio = somarDias('2027-01-04', depois);
        const [primeira] = plano({ ...BASE, inicio, corridasPorSemana }).semanas;
        const naSemana = (primeira!.treinos ?? []).filter(ehCorrida);
        const dias = 7 - depois;
        expect(naSemana[0]!.data).toBe(inicio);
        expect(naSemana).toHaveLength(
          Math.max(1, Math.floor((corridasPorSemana * dias) / 7 + 0.5)),
        );
        expect(primeira!.tipo).toBe(depois === 0 ? 'carga' : 'entrada');
      }
    },
  );

  it('RN-14: a semana de entrada só tem leves, na distância leve inicial', () => {
    const [entrada] = semanasDe(PLANO_B);
    expect(
      corridas(entrada!).every(({ tipo, distanciaKm }) => tipo === 'leve' && distanciaKm === 5),
    ).toBe(true);
    expect(entrada!.longaoKm).toBeNull();
  });

  it('RN-14: na segunda a semana 1 já tem longão; com 1 corrida, ela fica no dia de início', () => {
    const segunda = { ...BASE, inicio: '2027-01-04' };
    expect(tipos(semanasDe(segunda)[0]!)).toEqual([
      'seg leve',
      'qua leve',
      'sex leve',
      'dom longao',
    ]);
    const uma = semanasDe({ ...segunda, corridasPorSemana: 1 })[0]!;
    expect(corridas(uma).map((t) => [dia(t), t.tipo, t.distanciaKm])).toEqual([['seg', 'leve', 8]]);
  });

  it.each([
    ['iniciante', 4, 3, 4, 9],
    ['intermediario', 8, 4, 8, 23],
    ['avancado', 12, 5, 12, 44],
    ['iniciante', 20, 3, 6, 14],
    ['intermediario', 1, 3, 3, 7],
    ['avancado', 100, 3, 18, 40],
  ] as const)(
    'RN-15: %s com %p km e %p corridas começa com longão de %p e %p km na semana',
    (nivel, corridaMaisLongaKm, corridasPorSemana, longaoKm, volumeKm) => {
      const respostas = { ...BASE, nivel, corridaMaisLongaKm, corridasPorSemana };
      const comPrazo = { ...respostas, dataDoObjetivo: '2027-12-05', distanciaKm: 21.1 };
      expect(cheia(comPrazo)).toMatchObject({ longaoKm, volumeKm });
    },
  );
});

describe('progressão, descarga, pico e polimento', () => {
  const MARATONA: RespostasParciais = { ...BASE, distanciaKm: 42.2, inicio: '2027-01-04' };

  it('RN-16: o longão sobe 10% ou 0,5 km, e a leve no máximo 0,5 km', () => {
    const cargas = plano(MARATONA).semanas.filter(({ tipo }) => tipo === 'carga');
    expect(longoes(cargas)).toEqual([
      ...[8, 8.5, 9, 9.5, 10, 11, 12, 13, 14, 15],
      ...[16.5, 18, 19.5, 21, 23, 25, 27.5, 30],
    ]);
    cargas.slice(1).forEach(({ leveKm }, i) => {
      expect(leveKm - cargas[i]!.leveKm).toBeLessThanOrEqual(0.5);
    });
  });

  it('RN-17: a cada 4 semanas o longão cai a 70% e a leve a 80%, sem qualidade', () => {
    const semanas = semanasDe(MARATONA);
    const descargas = semanas.filter(({ tipo }) => tipo === 'descarga');
    expect(descargas.map(({ numero }) => numero)).toEqual([4, 8, 12, 16, 20]);
    expect(descargas[0]).toMatchObject({ longaoKm: 6, leveKm: 4.5 });
    for (const semana of descargas) {
      expect(tipos(semana)).toEqual(['seg leve', 'qua leve', 'sex leve', 'dom longao']);
    }
  });

  it.each([17, 60])('RN-05 e RN-17: aos %p anos, a descarga vem a cada 3 semanas', (idade) => {
    const descargas = plano({ ...MARATONA, idade }).semanas.filter(
      ({ tipo }) => tipo === 'descarga',
    );
    expect(descargas.slice(0, 3).map(({ numero }) => numero)).toEqual([3, 6, 9]);
  });

  it.each([
    ['completar', 5, 'intermediario', 5],
    ['completar', 8, 'intermediario', 8],
    ['completar', 10, 'intermediario', 9.5],
    ['completar', 21.1, 'intermediario', 17],
    ['completar', 42.2, 'iniciante', 26],
    ['completar', 42.2, 'intermediario', 30],
    ['completar', 100, 'avancado', 32],
    ['melhorarTempo', 5, 'intermediario', 10],
    ['melhorarTempo', 10, 'intermediario', 15],
    ['melhorarTempo', 21.1, 'intermediario', 20.5],
    ['melhorarTempo', 42.2, 'intermediario', 30],
  ] as const)('RN-18: %s %p km, %s: pico de %p km', (objetivo, distanciaKm, nivel, pico) => {
    const respostas = {
      ...BASE,
      objetivo,
      distanciaKm,
      nivel,
      corridaMaisLongaKm: 3,
      dataDoObjetivo: '2027-12-19',
    };
    expect(Math.max(...longoes(plano(respostas).semanas).map((km) => km ?? 0))).toBe(pico);
  });

  it('RN-18: quem já corre mais que o pico mantém o que corre', () => {
    const cargas = plano({ ...BASE, distanciaKm: 5, dataDoObjetivo: '2027-03-14' }).semanas.filter(
      ({ tipo }) => tipo === 'carga',
    );
    expect(new Set(longoes(cargas))).toEqual(new Set([8]));
  });

  it('RN-19: prazo com folga repete distâncias, e o pico cai na última semana de carga', () => {
    const respostas = { ...BASE, inicio: '2027-01-04', dataDoObjetivo: '2027-03-28' };
    const cargas = plano(respostas).semanas.filter(({ tipo }) => tipo === 'carga');
    expect(longoes(cargas)).toEqual([8, 8, 8.5, 8.5, 9, 9, 9, 9.5, 9.5]);
  });

  it('RN-19: prazo curto para onde der', () => {
    const respostas = { ...MARATONA, dataDoObjetivo: '2027-02-28' };
    const cargas = plano(respostas).semanas.filter(({ tipo }) => tipo === 'carga');
    expect(longoes(cargas)).toEqual([8, 8.5, 9, 9.5]);
  });

  it.each([
    [10, '2027-06-06', [[null, 'objetivo']]],
    [
      21.1,
      '2027-08-01',
      [
        [11.5, 'polimento'],
        [null, 'objetivo'],
      ],
    ],
    [
      42.2,
      '2027-11-28',
      [
        [21, 'polimento'],
        [16.5, 'polimento'],
        [null, 'objetivo'],
      ],
    ],
    [
      42.2,
      '2027-11-24',
      [
        [22.5, 'polimento'],
        [19.5, 'polimento'],
        [15, 'polimento'],
        [null, 'objetivo'],
      ],
    ],
  ])('RN-20: %p km em %s tem este polimento', (distanciaKm, dataDoObjetivo, esperado) => {
    const { semanas } = plano({ ...BASE, distanciaKm, dataDoObjetivo });
    const polimento = semanas.filter(({ fase }) => fase === 'polimento');
    expect(polimento.map(({ longaoKm, tipo }) => [longaoKm, tipo])).toEqual(esperado);
  });

  it('RN-20 e CA-12: última semana curta, sábado livre e objetivo no domingo', () => {
    const respostas = { ...BASE, atividades: { superiores: 2, inferiores: 2, natacao: 2 } };
    const ultima = semanasDe(respostas).at(-1)!;
    expect(tipos(ultima)).toEqual(['seg leve', 'qua leve', 'sex leve', 'dom objetivo']);
    expect(ultima.treinos.some((treino) => dia(treino) === 'sáb')).toBe(false);
    const pernas = ultima.treinos.filter(({ tipo }) => tipo === 'inferiores');
    pernas.forEach(({ data }) => expect(diasEntre(data, ultima.fim)).toBeGreaterThan(3));
    expect(pernas.length).toBeGreaterThan(0);
    // 70% da leve da última carga, até 8 km.
    expect(ultima.leveKm).toBe(4);
    const longe = {
      ...BASE,
      nivel: 'avancado',
      corridaMaisLongaKm: 18,
      distanciaKm: 21.1,
    } as const;
    expect(
      semanasDe({ ...longe, dataDoObjetivo: '2027-06-06' }).at(-1)!.leveKm,
    ).toBeLessThanOrEqual(8);
  });

  it('P-09: começando na véspera do objetivo, só 2 km leves', () => {
    const sabado = { ...BASE, inicio: '2027-01-09', dataDoObjetivo: '2027-01-10' };
    const [unica, ...resto] = semanasDe({ ...sabado, atividades: { natacao: 3 } });
    expect(resto).toEqual([]);
    expect(unica!.treinos.map((t) => [dia(t), t.tipo, t.distanciaKm])).toEqual([
      ['sáb', 'leve', 2],
      ['dom', 'objetivo', 10],
    ]);
    expect(unica).toMatchObject({ tipo: 'objetivo', volumeKm: 12 });
  });

  it('P-10: objetivo na segunda tira o longão da véspera; com 1 corrida, ela vai para o sábado', () => {
    const segunda = { ...BASE, dataDoObjetivo: '2027-03-15' };
    const antes = semanasDe(segunda).at(-2)!;
    expect(tipos(antes)).toEqual(['seg leve', 'qua progressivo', 'sex leve']);
    expect(antes.longaoKm).toBeNull();
    const uma = semanasDe({ ...segunda, corridasPorSemana: 1 }).at(-2)!;
    expect(tipos(uma)).toEqual(['sáb leve']);
  });
});

describe('fases (RN-21)', () => {
  it('RN-21: base, construção, específica e polimento, na proporção da regra', () => {
    expect(fasesDoPlano(plano(PLANO_B))).toEqual([
      { fase: 'base', de: 1, ate: 4 },
      { fase: 'construcao', de: 5, ate: 7 },
      { fase: 'especifica', de: 8, ate: 9 },
      { fase: 'polimento', de: 10, ate: 10 },
    ]);
  });

  it('RN-21: a específica para em 6 semanas e a construção em 8', () => {
    const longo = plano({ ...BASE, inicio: '2027-01-04', dataDoObjetivo: '2028-01-02' });
    const tamanhos = fasesDoPlano(longo).map(({ fase, de, ate }) => [fase, ate - de + 1]);
    expect(tamanhos).toEqual([
      ['base', 37],
      ['construcao', 8],
      ['especifica', 6],
      ['polimento', 1],
    ]);
  });

  it('RN-21: com menos de 4 semanas antes do polimento, tudo é base', () => {
    const curto = plano({ ...BASE, inicio: '2027-01-04', dataDoObjetivo: '2027-01-31' });
    expect(fasesDoPlano(curto).map(({ fase }) => fase)).toEqual(['base', 'polimento']);
  });

  it('RN-21: quem começa caminhando tem base nas etapas e construção depois', () => {
    expect(fasesDoPlano(plano(PLANO_A))).toEqual([
      { fase: 'base', de: 1, ate: 9 },
      { fase: 'construcao', de: 10, ate: 12 },
      { fase: 'polimento', de: 13, ate: 13 },
    ]);
  });
});

describe('corrida e caminhada (RN-22)', () => {
  it('RN-22: minutos correndo e no total de cada etapa', () => {
    const etapas = semanasDe(PLANO_A)
      .slice(0, 9)
      .map(({ treinos }) => {
        const { blocos, duracaoMin } = treinos[0]!;
        const principal = blocos[1]!;
        return [
          principal.vezes,
          principal.duracaoMin,
          principal.recuperacao?.duracaoMin ?? 0,
          duracaoMin,
        ];
      });
    expect(etapas).toEqual([
      [8, 1, 2, 34],
      [7, 1.5, 2, 34.5],
      [6, 2, 2, 34],
      [5, 3, 2, 35],
      [4, 5, 2, 38],
      [3, 8, 2, 40],
      [2, 12, 2, 38],
      [1, 25, 0, 35],
      [1, 30, 0, 40],
    ]);
  });

  it('CA-10: as três da primeira semana cheia são 8 × (1 min + 2 min), com 5 min nas pontas', () => {
    const primeira = semanasDe({ ...PLANO_A, inicio: HOJE })[1]!;
    expect(corridas(primeira)).toHaveLength(3);
    for (const treino of corridas(primeira)) {
      expect(treino.tipo).toBe('corridaECaminhada');
      expect(
        treino.blocos.map(({ papel, vezes, duracaoMin }) => [papel, vezes, duracaoMin]),
      ).toEqual([
        ['caminhada', 1, 5],
        ['repeticoes', 8, 1],
        ['caminhada', 1, 5],
      ]);
      expect(treino.blocos[1]!.recuperacao).toMatchObject({
        tipo: 'caminhada',
        vezes: 8,
        duracaoMin: 2,
      });
      const esforcos = treino.blocos.map(({ intensidade }) => intensidade);
      expect(esforcos).toEqual(['bemLeve', 'leve', 'bemLeve']);
    }
  });

  it('RN-22: Iniciante abaixo de 3 km começa na etapa 5, e a de entrada não conta', () => {
    const iniciante = { ...BASE, nivel: 'iniciante', corridaMaisLongaKm: 2.9 } as const;
    expect(
      plano(iniciante)
        .semanas.slice(0, 7)
        .map(({ etapa, longaoKm }) => etapa ?? `${longaoKm} km`),
    ).toEqual([5, 5, 6, 7, 8, 9, '4 km']);
    expect(plano({ ...iniciante, corridaMaisLongaKm: 3 }).semanas[1]!.etapa).toBeNull();
  });

  it('RN-22: com 2 corridas, cada etapa dura 2 semanas', () => {
    const { semanas } = plano({ ...PLANO_A, corridasPorSemana: 2 });
    expect(semanas.slice(0, 5).map(({ etapa }) => etapa)).toEqual([1, 1, 2, 2, 3]);
  });

  it('RN-22: até 4 km o plano acaba na etapa 9, sem polimento, e o prazo com folga repete', () => {
    const curto = { ...PLANO_A, distanciaKm: 3 };
    const semanas = semanasDe(curto);
    expect(semanas.map(({ etapa }) => etapa)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(tipos(semanas.at(-1)!)).toEqual([
      'ter corridaECaminhada',
      'qui corridaECaminhada',
      'dom objetivo',
    ]);
    const folgado = plano({ ...curto, dataDoObjetivo: '2027-05-02' }).semanas;
    expect(folgado).toHaveLength(17);
    expect(folgado.map(({ etapa }) => etapa)).toEqual(
      [...folgado.map(({ etapa }) => etapa!)].sort((a, b) => a - b),
    );
    expect(folgado.at(-1)!.etapa).toBe(9);
  });

  it('P-11: se o objetivo chega antes do fim das etapas, o polimento volta uma etapa', () => {
    const { semanas } = plano({ ...PLANO_A, distanciaKm: 21.1, dataDoObjetivo: '2027-02-14' });
    expect(semanas.map(({ etapa, tipo }) => [etapa, tipo])).toEqual([
      [1, 'carga'],
      [2, 'carga'],
      [3, 'carga'],
      [4, 'carga'],
      [3, 'polimento'],
      [3, 'objetivo'],
    ]);
  });
});

describe('dias das corridas (RN-23)', () => {
  it.each([
    [1, ['dom leve']],
    [2, ['qua leve', 'dom longao']],
    [3, ['ter leve', 'qui leve', 'dom longao']],
    [4, ['seg leve', 'qua leve', 'sex leve', 'dom longao']],
    [5, ['seg leve', 'ter leve', 'qua leve', 'sex leve', 'dom longao']],
    [6, ['seg leve', 'ter leve', 'qua leve', 'qui leve', 'sex leve', 'dom longao']],
  ])('RN-23: %p corridas por semana', (corridasPorSemana, esperado) => {
    expect(tipos(cheia({ ...BASE, corridasPorSemana }))).toEqual(esperado);
  });

  it('RN-23: com 7, o sábado também tem leve', () => {
    const dias = tipos(cheia({ ...BASE, corridasPorSemana: 7 }));
    expect(dias).toHaveLength(7);
    expect(dias.slice(5)).toEqual(['sáb leve', 'dom longao']);
  });

  it.each([
    ['intermediario', 3, ['qui']],
    ['intermediario', 4, ['qua']],
    ['intermediario', 5, ['qua']],
    ['intermediario', 7, ['qua']],
    ['avancado', 4, ['qua']],
    ['avancado', 5, ['ter', 'sex']],
    ['avancado', 6, ['ter', 'qui']],
  ] as const)('RN-23: %s com %p corridas tem qualidade em %p', (nivel, corridasPorSemana, dias) => {
    const respostas = { ...BASE, nivel, corridasPorSemana, corridaMaisLongaKm: 12 };
    const terceira = semanasDe({
      ...respostas,
      distanciaKm: 21.1,
      dataDoObjetivo: '2027-07-04',
    })[2]!;
    const qualidade = corridas(terceira).filter(({ tipo }) => !['leve', 'longao'].includes(tipo));
    expect(qualidade.map(dia)).toEqual(dias);
  });
});

describe('qualidade por nível (RN-25)', () => {
  const qualidades = (respostas: RespostasParciais) =>
    semanasDe(respostas).map(({ fase, tipo, treinos }) => [
      fase,
      tipo,
      treinos
        .filter(ehCorrida)
        .map(({ tipo: t }) => t)
        .filter((t) => !['leve', 'longao', 'objetivo'].includes(t))
        .join(' + '),
    ]);
  const porFase = (respostas: RespostasParciais, qual: string) =>
    qualidades(respostas)
      .filter(([fase, tipo], i) => fase === qual && tipo === 'carga' && i >= 2)
      .map(([, , qualidade]) => qualidade);
  const LONGO: RespostasParciais = {
    ...BASE,
    distanciaKm: 21.1,
    corridaMaisLongaKm: 12,
    dataDoObjetivo: '2027-07-04',
  };

  it('RN-25: nunca nas 2 primeiras semanas, em descarga nem com menos de 3 corridas', () => {
    const todas = qualidades(LONGO);
    expect(todas.slice(0, 2).map(([, , q]) => q)).toEqual(['', '']);
    expect(todas.filter(([, tipo]) => tipo === 'descarga').every(([, , q]) => q === '')).toBe(true);
    expect(qualidades({ ...LONGO, corridasPorSemana: 2 }).every(([, , q]) => q === '')).toBe(true);
  });

  it('RN-25: Iniciante só tem progressivo, depois da base', () => {
    const iniciante = { ...LONGO, nivel: 'iniciante' } as const;
    expect(new Set(porFase(iniciante, 'base'))).toEqual(new Set(['']));
    expect(new Set(porFase(iniciante, 'construcao'))).toEqual(new Set(['progressivo']));
    expect(new Set(porFase(iniciante, 'especifica'))).toEqual(new Set(['progressivo']));
    expect(qualidades(iniciante).at(-2)).toEqual(['polimento', 'polimento', '']);
  });

  it('RN-25: Intermediário alterna na específica conforme o objetivo', () => {
    expect(new Set(porFase(LONGO, 'base'))).toEqual(new Set(['progressivo']));
    expect(new Set(porFase(LONGO, 'construcao'))).toEqual(new Set(['limiar']));
    expect(porFase(LONGO, 'especifica').slice(0, 3)).toEqual(['limiar', 'progressivo', 'limiar']);
    const melhorar = { ...LONGO, objetivo: 'melhorarTempo' } as const;
    expect(porFase(melhorar, 'especifica').slice(0, 3)).toEqual([
      'intervalado',
      'limiar',
      'intervalado',
    ]);
    // "Completar" não tem intervalado (ADR 0103).
    expect(qualidades(LONGO).some(([, , q]) => q!.includes('intervalado'))).toBe(false);
  });

  it('RN-25: Avançado com 5 corridas tem 2 por semana; com 60 anos, 1', () => {
    const avancado = { ...LONGO, nivel: 'avancado', corridasPorSemana: 5 } as const;
    expect(new Set(porFase(avancado, 'base'))).toEqual(new Set(['progressivo + limiar']));
    expect(new Set(porFase(avancado, 'construcao'))).toEqual(new Set(['limiar + progressivo']));
    const melhorar = { ...avancado, objetivo: 'melhorarTempo' } as const;
    expect(new Set(porFase(melhorar, 'especifica'))).toEqual(new Set(['limiar + intervalado']));
    expect(new Set(porFase({ ...avancado, idade: 60 }, 'base'))).toEqual(new Set(['progressivo']));
  });

  it('RN-25: no polimento, um limiar de 2 repetições', () => {
    const polimento = semanasDe(LONGO).find(({ tipo }) => tipo === 'polimento')!;
    const limiar = polimento.treinos.find(({ tipo }) => tipo === 'limiar')!;
    const repeticoes = limiar.blocos.find(({ papel }) => papel === 'repeticoes');
    expect(repeticoes).toMatchObject({ vezes: 2, distanciaKm: 1 });
  });

  it('RN-25: o ritmo do objetivo fica a 4 dias ou mais dele, e nunca logo depois do longão', () => {
    const sexta = { ...PLANO_B, dataDoObjetivo: '2027-03-12' };
    const ensaio = semanasDe(sexta).at(-1)!;
    // Só a segunda ficaria a 4 dias, e domingo teve longão.
    expect(tipos(ensaio)).toEqual(['seg leve', 'qua leve', 'sex objetivo']);
    const tres = semanasDe({ ...PLANO_B, corridasPorSemana: 3 }).at(-1)!;
    expect(tipos(tres)).toEqual(['ter ritmoDoObjetivo', 'qui leve', 'dom objetivo']);
  });
});

describe('sem objetivo definido (RN-29 e RN-30)', () => {
  const SEM: RespostasParciais = { ...BASE, objetivo: 'semObjetivo', inicio: '2027-01-04' };

  it('RN-29: sem data nem fase, com as próximas 4 semanas', () => {
    const { semanas, respostas } = plano(SEM);
    expect(respostas.dataDoObjetivo).toBeNull();
    expect(semanas).toHaveLength(5);
    expect(semanas.every(({ fase }) => fase === null)).toBe(true);
    expect(fasesDoPlano(plano(SEM))).toEqual([]);
  });

  it('RN-30: só a semana atual e a próxima têm treinos', () => {
    const { semanas } = plano(PLANO_B);
    expect(semanas.map(({ treinos }) => treinos !== null)).toEqual([
      true,
      true,
      ...Array.from({ length: 8 }, () => false),
    ]);
  });
});
