// O conteúdo de cada corrida: blocos, distância e duração (RN-22, RN-26, RN-28 e RN-60 a RN-63).
// As contas são em metros inteiros, para a soma dos blocos ser exatamente a distância do treino.
import { arredondar, arredondarA, km, limitar, metros, paraBaixo } from './numeros';
import {
  BLOCOS,
  CAMINHADA,
  ETAPAS,
  PACE_NA_CAMINHADA,
  ZONA_DA_CAMINHADA,
  ZONA_DO_ESFORCO,
} from './parametros';
import { faixaDePace, intensidadeDo, paceEstimado, type Esforco } from './pace';
import type { Bloco, Respostas, TipoDeCorrida, Treino } from './tipos';

export type Corrida = Pick<Treino, 'tipo' | 'distanciaKm' | 'duracaoMin' | 'etapa' | 'blocos'>;

export interface PedidoDeCorrida {
  readonly tipo: Exclude<TipoDeCorrida, 'corridaECaminhada'>;
  readonly distanciaKm: number;
  /** Volume da semana: dosa limiar e intervalado. */
  readonly volumeKm: number;
  readonly finalModerado?: boolean;
  /** Polimento: limiar curto, seja qual for o volume. */
  readonly polimento?: boolean;
  /** As que o treino já tem, no lugar da dose calculada. */
  readonly repeticoes?: Repeticoes;
}

interface Repeticoes {
  readonly vezes: number;
  readonly repeticaoM: number;
  readonly troteM: number;
}

type Trecho =
  | { readonly esforco: Esforco; readonly m: number; readonly papel: Bloco['papel'] }
  | (Repeticoes & { readonly esforco: Esforco });

const MEIO_KM_EM_M = 500;

function repeticoesQueCabem(distanciaM: number, repeticaoM: number, troteM: number): number {
  const livre = distanciaM - BLOCOS.desaquecimentoM - BLOCOS.aquecimentoM;
  return paraBaixo((livre + troteM) / (repeticaoM + troteM));
}

function repeticoesDeLimiar(
  distanciaM: number,
  { volumeKm, polimento }: PedidoDeCorrida,
): Repeticoes {
  const { repeticaoM, troteM, fracaoDoVolume, minimo, maximo, dobraAPartirDe } = BLOCOS.limiar;
  const vezes = polimento
    ? minimo
    : limitar(
        Math.min(
          repeticoesQueCabem(distanciaM, repeticaoM, troteM),
          arredondar(volumeKm * fracaoDoVolume),
        ),
        minimo,
        maximo,
      );
  return vezes >= dobraAPartirDe
    ? { vezes: paraBaixo(vezes / 2), repeticaoM: repeticaoM * 2, troteM: troteM * 2 }
    : { vezes, repeticaoM, troteM };
}

function repeticoesDeIntervalado(distanciaM: number, volumeKm: number): Repeticoes {
  const { faixas, fracaoDoVolume, maximo } = BLOCOS.intervalado;
  const { repeticaoM, minimo } = faixas.find(({ abaixoDeM }) => distanciaM < abaixoDeM)!;
  const troteM = repeticaoM / 2;
  const dose = arredondar((metros(volumeKm) * fracaoDoVolume) / repeticaoM);
  const vezes = Math.min(
    limitar(dose, minimo, maximo),
    repeticoesQueCabem(distanciaM, repeticaoM, troteM),
  );
  return { vezes, repeticaoM, troteM };
}

const corrido = (esforco: Esforco, m: number): Trecho => ({ esforco, m, papel: 'corrida' });

/** Põe o aquecimento e o desaquecimento em volta do que se corre. */
function entre(aquecimentoM: number, principal: Trecho[], desaquecimentoM: number): Trecho[] {
  return [
    { esforco: 'bemLeve', m: aquecimentoM, papel: 'aquecimento' },
    ...principal,
    { esforco: 'bemLeve', m: desaquecimentoM, papel: 'desaquecimento' },
  ];
}

/** RN-60: aquecimento e desaquecimento saem da distância, e `resto` diz o que fazer com a sobra. */
function rodagem(distanciaM: number, resto: (m: number) => Trecho[]): Trecho[] {
  const { aquecimentoM, desaquecimentoM } = BLOCOS.rodagem.find(
    ({ abaixoDeM }) => distanciaM < abaixoDeM,
  )!;
  const principal = resto(distanciaM - aquecimentoM - desaquecimentoM);
  return entre(aquecimentoM, principal, desaquecimentoM);
}

/** RN-61: o que passa do aquecimento vira leve, se der um bloco de verdade. */
function comRepeticoes(distanciaM: number, esforco: Esforco, repeticoes: Repeticoes): Trecho[] {
  const { vezes, repeticaoM, troteM } = repeticoes;
  const { aquecimentoM, desaquecimentoM, leveMinimoM } = BLOCOS;
  const principalM = vezes * repeticaoM + (vezes - 1) * troteM;
  const sobraM = distanciaM - principalM - desaquecimentoM - aquecimentoM;
  const comLeve = sobraM >= leveMinimoM;
  return entre(
    comLeve ? aquecimentoM : aquecimentoM + sobraM,
    [...(comLeve ? [corrido('leve', sobraM)] : []), { esforco, ...repeticoes }],
    desaquecimentoM,
  );
}

function progressivo(distanciaM: number, respostas: Respostas): Trecho[] {
  const comecando = respostas.nivel === 'naoPraticante' || respostas.nivel === 'iniciante';
  const partes = comecando ? BLOCOS.progressivoLeve : BLOCOS.progressivo;
  const moderado = arredondarA(distanciaM * partes.moderado, MEIO_KM_EM_M);
  const forte = arredondarA(distanciaM * partes.forte, MEIO_KM_EM_M);
  return rodagem(distanciaM, (m) => [
    corrido('leve', m - moderado - forte),
    corrido('moderado', moderado),
    corrido('forte', forte),
  ]);
}

/** Qualidade curta demais para repetir vira um treino mais simples (RN-26). */
function tipoQueCabe(tipo: PedidoDeCorrida['tipo'], distanciaM: number): PedidoDeCorrida['tipo'] {
  if ((tipo === 'limiar' || tipo === 'intervalado') && distanciaM < BLOCOS.minimoParaRepetirM) {
    return 'progressivo';
  }
  if (tipo === 'ritmoDoObjetivo' && distanciaM < BLOCOS.ritmoDoObjetivo.umaAPartirDeM) {
    return 'leve';
  }
  return tipo;
}

function trechosDe(
  tipo: PedidoDeCorrida['tipo'],
  distanciaM: number,
  pedido: PedidoDeCorrida,
  respostas: Respostas,
): Trecho[] {
  switch (tipo) {
    case 'progressivo':
      return progressivo(distanciaM, respostas);
    case 'limiar':
      return comRepeticoes(
        distanciaM,
        'forte',
        pedido.repeticoes ?? repeticoesDeLimiar(distanciaM, pedido),
      );
    case 'intervalado':
      return comRepeticoes(
        distanciaM,
        'muitoForte',
        pedido.repeticoes ?? repeticoesDeIntervalado(distanciaM, pedido.volumeKm),
      );
    case 'ritmoDoObjetivo': {
      const { repeticaoM, troteM, duasAPartirDeM } = BLOCOS.ritmoDoObjetivo;
      const vezes = distanciaM >= duasAPartirDeM ? 2 : 1;
      return comRepeticoes(
        distanciaM,
        'objetivo',
        pedido.repeticoes ?? { vezes, repeticaoM, troteM },
      );
    }
    case 'objetivo':
      return [corrido('objetivo', distanciaM)];
    case 'longao': {
      // O final sai da parte principal, antes do desaquecimento.
      const final = pedido.finalModerado
        ? arredondarA(distanciaM * BLOCOS.longaoFinalModerado, MEIO_KM_EM_M)
        : 0;
      return rodagem(distanciaM, (m) => [corrido('leve', m - final), corrido('moderado', final)]);
    }
    case 'leve':
      return rodagem(distanciaM, (m) => [corrido('leve', m)]);
  }
}

function blocoDe(trecho: Trecho, respostas: Respostas): Bloco {
  const intensidade = intensidadeDo(trecho.esforco, respostas);
  const comum = {
    intensidade,
    zona: ZONA_DO_ESFORCO[intensidade],
    pace: faixaDePace(trecho.esforco, respostas),
    duracaoMin: null,
  };
  if ('m' in trecho) {
    return {
      ...comum,
      papel: trecho.papel,
      vezes: 1,
      distanciaKm: km(trecho.m),
      recuperacao: null,
    };
  }
  return {
    ...comum,
    papel: 'repeticoes',
    vezes: trecho.vezes,
    distanciaKm: km(trecho.repeticaoM),
    recuperacao:
      trecho.vezes < 2
        ? null
        : {
            tipo: 'trote',
            vezes: trecho.vezes - 1,
            distanciaKm: km(trecho.troteM),
            duracaoMin: null,
            intensidade: 'bemLeve',
            // O coração não baixa a tempo entre uma repetição e outra (RN-63).
            zona: null,
            pace: faixaDePace('bemLeve', respostas),
          },
  };
}

function segundosDe(trecho: Trecho, respostas: Respostas): number {
  const pace = paceEstimado(trecho.esforco, respostas);
  if ('m' in trecho) return km(trecho.m) * pace;
  return (
    km(trecho.vezes * trecho.repeticaoM) * pace +
    km((trecho.vezes - 1) * trecho.troteM) * paceEstimado('bemLeve', respostas)
  );
}

export function montarCorrida(pedido: PedidoDeCorrida, respostas: Respostas): Corrida {
  const distanciaM = metros(pedido.distanciaKm);
  const tipo = tipoQueCabe(pedido.tipo, distanciaM);
  const trechos = trechosDe(tipo, distanciaM, pedido, respostas).filter(
    (trecho) => !('m' in trecho) || trecho.m > 0,
  );
  const segundos = trechos.reduce((soma, trecho) => soma + segundosDe(trecho, respostas), 0);
  return {
    tipo,
    distanciaKm: pedido.distanciaKm,
    duracaoMin: Math.max(1, arredondar(segundos / 60)),
    etapa: null,
    blocos: trechos.map((trecho) => blocoDe(trecho, respostas)),
  };
}

/** RN-22. `vezes` só muda na semana mais leve de quem está na etapa 1. */
export function montarCaminhada(etapa: number, vezes = ETAPAS[etapa - 1]!.vezes): Corrida {
  const { correMin, caminhaMin } = ETAPAS[etapa - 1]!;
  const caminhada: Bloco = {
    papel: 'caminhada',
    vezes: 1,
    distanciaKm: null,
    duracaoMin: CAMINHADA.antesEDepoisMin,
    intensidade: 'bemLeve',
    zona: ZONA_DA_CAMINHADA,
    pace: null,
    recuperacao: null,
  };
  const seguida = vezes === 1;
  const corrida: Bloco = {
    ...caminhada,
    papel: seguida ? 'corrida' : 'repeticoes',
    vezes,
    duracaoMin: correMin,
    intensidade: 'leve',
    zona: ZONA_DO_ESFORCO.leve,
    recuperacao: seguida
      ? null
      : {
          tipo: 'caminhada',
          vezes,
          distanciaKm: null,
          duracaoMin: caminhaMin,
          intensidade: 'bemLeve',
          zona: ZONA_DA_CAMINHADA,
          pace: null,
        },
  };
  const correndoMin = vezes * correMin;
  const caminhandoMin = 2 * CAMINHADA.antesEDepoisMin + (seguida ? 0 : vezes * caminhaMin);
  const distancia =
    (correndoMin * 60) / PACE_NA_CAMINHADA.correndo +
    (caminhandoMin * 60) / PACE_NA_CAMINHADA.caminhando;
  return {
    tipo: 'corridaECaminhada',
    distanciaKm: arredondar(distancia * 10) / 10,
    duracaoMin: correndoMin + caminhandoMin,
    etapa,
    blocos: [caminhada, corrida, caminhada],
  };
}

/**
 * O conteúdo de um treino salvo, refeito com os esforços, as zonas e os paces de agora. As repetições
 * são as dele: a dose pelo volume da semana daria outras num treino movido (P-202).
 */
export function refazerBlocos(treino: Treino, respostas: Respostas): Corrida {
  const { tipo, etapa, distanciaKm, blocos } = treino;
  const principal = blocos.find(({ papel }) => papel !== 'caminhada');
  if (etapa !== null) return montarCaminhada(etapa, principal?.vezes);
  const repetido = blocos.find(({ papel }) => papel === 'repeticoes');
  return montarCorrida(
    {
      tipo: tipo as PedidoDeCorrida['tipo'],
      distanciaKm: distanciaKm ?? 0,
      volumeKm: 0,
      finalModerado: acabaModerado(treino),
      ...(repetido && {
        repeticoes: {
          vezes: repetido.vezes,
          repeticaoM: metros(repetido.distanciaKm ?? 0),
          troteM: metros(repetido.recuperacao?.distanciaKm ?? 0),
        },
      }),
    },
    respostas,
  );
}

/** O longão com final moderado. Ter mais de um bloco não diz nada: todo longão tem (P-201). */
export function acabaModerado({ tipo, blocos }: Pick<Treino, 'tipo' | 'blocos'>): boolean {
  return tipo === 'longao' && blocos.some(({ intensidade }) => intensidade === 'moderado');
}

/** Quanto a pessoa corre sem parar na etapa, em km: base da RN-39 para quem está começando. */
export function corridaSeguidaDaEtapaKm(etapa: number): number {
  const { correMin } = ETAPAS[etapa - 1]!;
  return paraBaixo(((correMin * 60) / PACE_NA_CAMINHADA.correndo) * 10) / 10;
}

/** Soma dos blocos: distância em metros, ou duração em minutos quando o treino é por tempo. */
export function somaDosBlocos(blocos: readonly Bloco[]): { m: number; min: number } {
  let m = 0;
  let min = 0;
  for (const { vezes, distanciaKm, duracaoMin, recuperacao } of blocos) {
    m += vezes * metros(distanciaKm ?? 0);
    min += vezes * (duracaoMin ?? 0);
    if (recuperacao) {
      m += recuperacao.vezes * metros(recuperacao.distanciaKm ?? 0);
      min += recuperacao.vezes * (recuperacao.duracaoMin ?? 0);
    }
  }
  return { m, min };
}
