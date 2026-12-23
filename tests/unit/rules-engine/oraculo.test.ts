// O plano do motor contra o plano calculado à parte pelo QA (oraculo.ts). Para uma varredura maior,
// fora da CI: PLANOS=100000 SEMENTE=7 npx jest tests/unit/rules-engine/oraculo
import { describe, expect, it } from '@jest/globals';

import {
  somarDias,
  type Respostas,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import { comDetalhe, completas, planoDe, sorteio } from './apoio';
import { ehCorrida, sortearRespostas } from './invariantes';
import {
  acabaModerado,
  blocosDoMotor,
  blocosEsperados,
  diasEsperados,
  estruturaEsperada,
  qualidadesEsperadas,
  tipoQueCabe,
} from './oraculo';

const numero = (nome: string, padrao: number) => Number(process.env[nome] ?? padrao);
const PLANOS = numero('PLANOS', 800);
const SEMENTE = numero('SEMENTE', 1);
const HOJE = '2026-12-22';
const LIMITE_MS = 60 * 60 * 1000;

type Detalhada = Semana & { treinos: Treino[] };

const somarKm = (treinos: readonly Treino[]) =>
  Math.round(treinos.reduce((soma, { distanciaKm }) => soma + distanciaKm! * 1000, 0)) / 1000;

const QUALIDADES = ['progressivo', 'limiar', 'intervalado', 'ritmoDoObjetivo'];

function conferir(semanas: readonly Detalhada[], respostas: Respostas): void {
  const esperadas = estruturaEsperada(respostas);
  expect(
    semanas.map(({ inicio, fim, tipo, fase, etapa, longaoKm, leveKm }) => ({
      ...{ inicio, fim, tipo, fase, etapa },
      // Na caminhada, a distância é só estimada: quem manda é a etapa.
      ...(etapa === null ? { longaoKm, leveKm } : null),
    })),
  ).toEqual(
    esperadas.map(({ inicio, fim, tipo, fase, etapa, longaoKm, leveKm }, i) => {
      const domingo = diasEsperados(esperadas[i]!, i, respostas).includes(fim);
      const temLongao = respostas.corridasPorSemana === 1 || domingo;
      return {
        ...{ inicio, fim, tipo, fase, etapa },
        ...(etapa === null ? { longaoKm: temLongao ? longaoKm : null, leveKm } : null),
      };
    }),
  );

  semanas.forEach((semana, i) => {
    const esperada = esperadas[i]!;
    const corridas = semana.treinos.filter(ehCorrida);
    expect(corridas.map(({ data }) => data)).toEqual(diasEsperados(esperada, i, respostas));

    // Uma qualidade pode virar leve para a perna não cair na véspera (RN-24.5), e nunca aparecer.
    const feitas = corridas.map(({ tipo }) => tipo).filter((tipo) => QUALIDADES.includes(tipo));
    const planejadas = qualidadesEsperadas(esperada, i, esperadas, respostas)
      .map((tipo) => tipoQueCabe(tipo, esperada.leveKm))
      .filter((tipo) => tipo !== 'leve');
    if (Object.keys(respostas.atividades).length === 0) expect(feitas).toEqual(planejadas);
    else expect(planejadas).toEqual(expect.arrayContaining(feitas));

    const volumeKm = somarKm(corridas);
    const finalModerado = acabaModerado(i, esperadas, respostas);
    for (const treino of corridas) {
      expect(blocosDoMotor(treino)).toEqual(
        blocosEsperados(treino, { semana: esperada, volumeKm, finalModerado }, respostas),
      );
    }
  });
}

/** O sorteio dos outros testes, só com o que o oráculo cobre: plano com data. */
function sortearComData(s: ReturnType<typeof sorteio>): RespostasParciais {
  for (;;) {
    const respostas = sortearRespostas(s, HOJE);
    if (respostas.objetivo !== 'semObjetivo') return respostas;
  }
}

/** Quem vem de outro plano: o que marcou, em que etapa está, pausa e objetivo recente. */
function sortearDepoisDeOutro(s: ReturnType<typeof sorteio>): RespostasParciais {
  const respostas = sortearComData(s);
  const maiorCorridaKm = s.um([0, 0.9, 2.9, 4, 5, 8, 12.5, 17, 21, 27.5, 32]);
  const pausou = s.chance(0.25);
  const daPausa = Math.floor(maiorCorridaKm * 0.7 * 2) / 2;
  const objetivo = {
    data: somarDias(respostas.inicio!, -s.inteiro(1, 24)),
    distanciaKm: s.um([1, 5, 10, 10.1, 21.1, 30, 30.1, 42.2, 100]),
  };
  const vemPreenchida = pausou ? daPausa : maiorCorridaKm;
  return {
    ...respostas,
    ...(respostas.nivel === 'naoPraticante'
      ? {}
      : { corridaMaisLongaKm: s.chance(0.7) ? vemPreenchida : s.inteiro(0, 30) }),
    historico: {
      maiorCorridaKm,
      etapa: s.um([null, 1, 3, 5, 7, 9, 10]),
      ...(pausou ? { pausa: { dias: 15, km: daPausa, voltouEtapa: false } } : {}),
      ...(s.chance(0.75) ? { objetivo } : {}),
    },
  };
}

function comparar(sortear: (s: ReturnType<typeof sorteio>) => RespostasParciais, semente: number) {
  const s = sorteio(semente);
  for (let i = 0; i < PLANOS; i++) {
    const parciais = sortear(s);
    const respostas = completas(parciais, HOJE);
    try {
      conferir(comDetalhe(planoDe(respostas)), respostas);
    } catch (erro) {
      throw new Error(`Caso ${i}: ${JSON.stringify(parciais)}\n${String(erro)}`);
    }
  }
}

describe('oráculo do QA', () => {
  it(
    `RN-14 a RN-28: ${PLANOS} planos iguais aos calculados à parte`,
    () => comparar(sortearComData, SEMENTE * 31),
    LIMITE_MS,
  );

  it(
    `RN-15, 40, 41 e 46: ${PLANOS} planos depois de outro iguais aos calculados à parte (P-70)`,
    () => comparar(sortearDepoisDeOutro, SEMENTE * 37),
    LIMITE_MS,
  );
});
