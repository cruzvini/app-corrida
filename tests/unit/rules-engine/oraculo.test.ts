// O plano do motor contra o plano calculado à parte pelo QA (oraculo.ts). Para uma varredura maior,
// fora da CI: PLANOS=100000 SEMENTE=7 npx jest tests/unit/rules-engine/oraculo
import { describe, expect, it } from '@jest/globals';

import type { Respostas, RespostasParciais, Semana, Treino } from '@app-corrida/rules-engine';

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

describe('oráculo do QA', () => {
  it(
    `RN-14 a RN-28: ${PLANOS} planos iguais aos calculados à parte`,
    () => {
      const s = sorteio(SEMENTE * 31);
      for (let i = 0; i < PLANOS; i++) {
        const parciais = sortearComData(s);
        const respostas = completas(parciais, HOJE);
        try {
          conferir(comDetalhe(planoDe(respostas)), respostas);
        } catch (erro) {
          throw new Error(`Caso ${i}: ${JSON.stringify(parciais)}\n${String(erro)}`);
        }
      }
    },
    LIMITE_MS,
  );
});
