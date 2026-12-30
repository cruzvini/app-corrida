// O plano do motor contra o plano calculado à parte pelo QA (oraculo.ts). Para uma varredura maior,
// fora da CI: PLANOS=100000 VIDAS=1000 SEMENTE=7 npx jest tests/unit/rules-engine/oraculo
import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  iniciarPlano,
  inicioDoPlanoNovo,
  mudarRespostas,
  respostasParaMudar,
  somarDias,
  type Estado,
  type Respostas,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import { comDetalhe, comecar, completas, em, planoDe, sorteio, viver } from './apoio';
import { ehCorrida, sortearRespostas } from './invariantes';
import {
  acabaModerado,
  blocosDoMotor,
  blocosEsperados,
  diasEsperados,
  estruturaEsperada,
  maiorMarcada,
  noPrazoDeRecuperacao,
  qualidadesEsperadas,
  tipoQueCabe,
  type Marcada,
} from './oraculo';

const numero = (nome: string, padrao: number) => Number(process.env[nome] ?? padrao);
const PLANOS = numero('PLANOS', 800);
const VIDAS = numero('VIDAS', 30);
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
  const feito = {
    data: somarDias(HOJE, -s.inteiro(1, 45)),
    distanciaKm: s.um([1, 5, 10, 10.1, 21.1, 30, 30.1, 42.2, 100]),
  };
  const objetivo =
    s.chance(0.8) && noPrazoDeRecuperacao(feito, HOJE) ? { objetivo: feito } : undefined;
  // RN-114: o app lembra do objetivo longo também depois da recuperação.
  const longo = feito.distanciaKm > 10 ? { objetivoLongo: feito } : undefined;
  const marcadas = Array.from({ length: s.inteiro(0, 6) }, () => ({
    data: somarDias(HOJE, -s.inteiro(0, 45)),
    km: s.um([0.9, 2.9, 4, 5, 8, 12.5, 17, 21, 27.5, 32]),
  }));
  const maiorCorridaKm = maiorMarcada(marcadas, HOJE);
  const pausou = s.chance(0.25);
  const daPausa = Math.floor(maiorCorridaKm * 0.7 * 2) / 2;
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
      ...(!objetivo && longo),
      ...(objetivo && { ...objetivo, maiorNaVoltaKm: maiorMarcada(marcadas, HOJE, feito) }),
    },
  };
}

/** Um plano vivido até o objetivo, com um treino perdido de vez em quando. */
function viverAteOObjetivo(s: ReturnType<typeof sorteio>): Estado {
  const respostas: RespostasParciais = {
    objetivo: 'completar',
    distanciaKm: s.um([3, 5, 10, 10.5, 21.1, 30, 42.2]),
    nivel: s.um(['naoPraticante', 'iniciante', 'intermediario', 'avancado']),
    corridaMaisLongaKm: s.um([5, 8, 12, 18]),
    idade: s.um([34, 62]),
    corridasPorSemana: s.inteiro(2, 6),
    inicio: '2027-01-04',
    dataDoObjetivo: somarDias('2027-01-04', s.inteiro(20, 200)),
  };
  const marcar = ({ tipo }: Treino) =>
    tipo === 'objetivo' || s.chance(0.85) ? 'feito' : s.um(['naoFeito', null] as const);
  const objetivo = respostas.dataDoObjetivo!;
  return viver(comecar(respostas), respostas.inicio!, somarDias(objetivo, 1), marcar);
}

/** O que a pessoa marcou até hoje, lido dos treinos e não do que o motor resume. */
function marcadasEm(estado: Estado): (Marcada & { etapa: number | null })[] {
  return [...estado.anteriores, estado.plano!]
    .flatMap(({ semanas }) => semanas.flatMap(({ treinos }) => treinos ?? []))
    .filter((t) => ehCorrida(t) && t.tipo !== 'objetivo' && t.situacao === 'feito')
    .map(({ data, distanciaKm, etapa }) => ({ data, km: distanciaKm!, etapa }));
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
    `RN-15, 40, 41, 46 e 112 a 114: ${PLANOS} planos depois de outro iguais aos calculados à parte (P-70)`,
    () => comparar(sortearDepoisDeOutro, SEMENTE * 37),
    LIMITE_MS,
  );

  it(
    `RN-15 e RN-41: ${VIDAS} pessoas fazem o objetivo e montam outro plano, logo ou dias depois (P-130)`,
    () => {
      let recuperando = 0;
      for (let i = 0; i < VIDAS; i++) {
        const s = sorteio(SEMENTE * 41_000 + i);
        let estado = viverAteOObjetivo(s);
        const { dataDoObjetivo, distanciaKm } = estado.plano!.respostas;
        const objetivo = { data: dataDoObjetivo!, distanciaKm: distanciaKm! };
        let hoje = somarDias(dataDoObjetivo!, 1);
        for (let vez = 0; vez < 4; vez++) {
          // A segunda vez em diante é "Mudar o plano" no meio da recuperação ou logo depois dela.
          const marcadas = marcadasEm(estado);
          if (marcadas.some(({ etapa }) => etapa !== null)) break;
          const parciais = respostasParaMudar(estado, hoje)!;
          const recupera = noPrazoDeRecuperacao(objetivo, hoje);
          const doOraculo = {
            maiorCorridaKm: maiorMarcada(marcadas, hoje),
            ...(recupera && { objetivo, maiorNaVoltaKm: maiorMarcada(marcadas, hoje, objetivo) }),
          };
          const { maiorCorridaKm, maiorNaVoltaKm, objetivo: doMotor } = parciais.historico!;
          const contexto = `Pessoa ${i}, ${hoje}, ${JSON.stringify(objetivo)}`;
          expect({
            contexto,
            maiorCorridaKm,
            ...(doMotor && { objetivo: doMotor }),
            ...(maiorNaVoltaKm !== undefined && { maiorNaVoltaKm }),
          }).toEqual({ contexto, ...doOraculo });

          const novas = mudarRespostas(parciais, {
            inicio: inicioDoPlanoNovo(estado, hoje),
            objetivo: 'completar',
            distanciaKm: s.um([5, 10, 21.1, 30, 42.2]),
            idade: s.um([34, 35, 62]),
          });
          const completo = completas(novas, hoje);
          const plano = planoDe(completo);
          // A volta das leves sai do calendário (RN-114), e não do que o motor lembrou.
          const longo = objetivo.distanciaKm > 10 && { objetivoLongo: objetivo };
          const historico = { ...completo.historico!, ...doOraculo, ...longo };
          try {
            conferir(comDetalhe(plano), { ...completo, historico });
          } catch (erro) {
            throw new Error(`${contexto}: ${JSON.stringify(novas)}\n${String(erro)}`);
          }
          if (plano.semanas[0]!.tipo === 'recuperacao') recuperando += 1;
          const ate = somarDias(completo.inicio, s.inteiro(1, 12));
          const novo = abrirODia(iniciarPlano(estado, plano), em(hoje));
          estado = viver(novo, completo.inicio, ate, () => (s.chance(0.85) ? 'feito' : null));
          hoje = ate;
        }
      }
      expect(recuperando).toBeGreaterThan(VIDAS);
    },
    LIMITE_MS,
  );
});
