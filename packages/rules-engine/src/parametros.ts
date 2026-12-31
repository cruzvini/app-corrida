// Todos os números das regras, num lugar só (ADR 0235). Cada bloco cita a RN de onde veio, em
// docs/entregas/001-meu-plano-no-celular/1-produto.md; da RN-60 em diante, no da entrega 002. Vários
// são ponto de partida e vão mudar.
import type { GrupoMuscular, Fase, Intensidade, Nivel, TipoDeAtividade, Zona } from './tipos';

/** Tudo em passos de 0,5 km. */
export const PASSO_KM = 0.5;
/** RN-15: nenhuma corrida contínua fica abaixo disto. */
export const CORRIDA_MINIMA_KM = 2;

export const NIVEIS: readonly Nivel[] = ['naoPraticante', 'iniciante', 'intermediario', 'avancado'];

/** RN-06, na ordem da lista. */
export const ATIVIDADES: readonly TipoDeAtividade[] = [
  'superiores',
  'inferiores',
  'natacao',
  'ciclismo',
  'funcional',
  'esporteComBola',
  'iogaOuPilates',
];
/** RN-83: na ordem em que se leem. Os dez valem para superiores e inferiores. */
export const GRUPOS: readonly GrupoMuscular[] = [
  'peito',
  'costas',
  'ombros',
  'biceps',
  'triceps',
  'abdomen',
  'quadriceps',
  'posterior',
  'gluteos',
  'panturrilha',
];
export const ATIVIDADES_DE_PERNA: ReadonlySet<string> = new Set<TipoDeAtividade>([
  'inferiores',
  'ciclismo',
  'funcional',
  'esporteComBola',
]);

/** RN-04 a RN-11: o que o setup aceita. */
export const LIMITES = {
  corridaMaisLongaKm: { min: 0, max: 100 },
  idade: { min: 10, max: 100 },
  corridasPorSemana: { min: 1, max: 7 },
  vezesPorAtividade: { min: 0, max: 7 },
  somaPorSemana: 14,
  distanciaKm: { min: 1, max: 100 },
  diasAteOObjetivo: { min: 1, max: 52 * 7 },
  diasAteOInicio: 60,
  tempoRecenteKm: { min: 1.5, max: 42.2 },
  paceSegKm: { min: 150, max: 900 },
  /** RN-84: caracteres de um comentário. */
  comentario: 500,
} as const;

/** RN-05: nestas idades, ciclo curto e no máximo 1 treino de qualidade. */
export const IDADE_CUIDADO = { menosDe: 18, aPartirDe: 60 } as const;

/** RN-10: ganho por semana cheia e ganho máximo. */
export const GANHO_DA_META: Readonly<Record<Nivel, { porSemana: number; maximo: number }>> = {
  naoPraticante: { porSemana: 0.004, maximo: 0.08 },
  iniciante: { porSemana: 0.004, maximo: 0.08 },
  intermediario: { porSemana: 0.003, maximo: 0.06 },
  avancado: { porSemana: 0.002, maximo: 0.04 },
};
export const EXPOENTE_DE_RIEGEL = 1.06;
export const ARREDONDAMENTO_DA_META_S = 10;
/** Acima disto, a previsão é menos precisa. */
export const VEZES_A_DISTANCIA_DO_TEMPO = 3;

/** RN-15. */
export const LONGAO_INICIAL_KM: Readonly<Record<Nivel, { min: number; max: number }>> = {
  naoPraticante: { min: 3, max: 6 },
  iniciante: { min: 3, max: 6 },
  intermediario: { min: 3, max: 12 },
  avancado: { min: 3, max: 18 },
};
export const LEVE = {
  fracaoDoLongao: 0.65,
  maximoKm: { naoPraticante: 5, iniciante: 5, intermediario: 8, avancado: 11 },
  /** RN-16: quanto a leve sobe por semana de carga. */
  passoKm: 0.5,
} as const;

/** RN-16. */
export const PROGRESSAO_DO_LONGAO = 0.1;

/** RN-17. */
export const DESCARGA = { longao: 0.7, leve: 0.8, ciclo: 4, cicloCurto: 3 } as const;

/** RN-18. */
export const PICO = {
  completar: { ateKm: 8, fracaoAcima: 0.7 },
  melhorar: { ateKm: 10, somaKm: 5, baseKm: 15, fracaoAcima: 0.5 },
  tetoKm: 32,
  /** Duração máxima do longão, em minutos. */
  tetoMin: { objetivoAteKm: 30, ate: 150, acima: 210 },
} as const;

/** RN-20: semanas de polimento, contando a do objetivo. */
export const POLIMENTO = {
  semanas: [
    { ateKm: 10, semanas: 1 },
    { ateKm: 30, semanas: 2 },
    { ateKm: Infinity, semanas: 3 },
  ],
  /** Por quantas semanas há antes da do objetivo; a mais distante primeiro. */
  fracoes: {
    1: [{ longao: 0.7, leve: 0.8 }],
    2: [
      { longao: 0.7, leve: 0.8 },
      { longao: 0.55, leve: 0.7 },
    ],
    3: [
      { longao: 0.75, leve: 0.85 },
      { longao: 0.65, leve: 0.8 },
      { longao: 0.5, leve: 0.7 },
    ],
  },
  /** Objetivo de segunda (1) a quarta (3) soma uma semana. */
  ultimoDiaQueSoma: 3,
  semanaDoObjetivo: { leve: 0.7, maximoKm: 8 },
  diasSemPerna: 3,
  repeticoesDeLimiar: 2,
} as const;

/** RN-41: a semana que começa até tantos dias depois do objetivo é só de leves. */
export const RECUPERACAO = {
  dias: [
    { ateKm: 10, dias: 7 },
    { ateKm: 30, dias: 14 },
    { ateKm: Infinity, dias: 21 },
  ],
  leveMaximaKm: 5,
} as const;

/** RN-65 e RN-112: acima disto, os treinos fortes e as leves voltam aos poucos. */
export const OBJETIVO_LONGO_KM = 10;

/** RN-112: nas semanas logo depois da recuperação de um objetivo longo, que parte da leve volta. */
export const VOLTA_DAS_LEVES = [0, 0.5] as const;

/** RN-21. */
export const FASES = {
  especifica: { fracao: 0.25, maximo: 6 },
  construcao: { fracao: 0.35, maximo: 8 },
  minimoDeSemanas: 4,
} as const;
export const ORDEM_DAS_FASES: readonly Fase[] = ['base', 'construcao', 'especifica', 'polimento'];

/** RN-22. Minutos correndo e caminhando em cada repetição. */
export interface Etapa {
  readonly vezes: number;
  readonly correMin: number;
  readonly caminhaMin: number;
}
export const ETAPAS: readonly Etapa[] = [
  { vezes: 8, correMin: 1, caminhaMin: 2 },
  { vezes: 7, correMin: 1.5, caminhaMin: 2 },
  { vezes: 6, correMin: 2, caminhaMin: 2 },
  { vezes: 5, correMin: 3, caminhaMin: 2 },
  { vezes: 4, correMin: 5, caminhaMin: 2 },
  { vezes: 3, correMin: 8, caminhaMin: 2 },
  { vezes: 2, correMin: 12, caminhaMin: 2 },
  { vezes: 1, correMin: 25, caminhaMin: 0 },
  { vezes: 1, correMin: 30, caminhaMin: 0 },
];
export const CAMINHADA = {
  antesEDepoisMin: 5,
  etapaDoIniciante: 5,
  /** Iniciante com corrida mais longa abaixo disto começa na etapa acima. */
  inicianteAbaixoDeKm: 3,
  /** Com até tantas corridas, cada etapa dura 2 semanas. */
  corridasPorSemanaLenta: 2,
  longaoDepoisKm: 4,
  /** Objetivo até aqui acaba na última etapa. */
  objetivoSemLongaoKm: 4,
} as const;

/** RN-23. 1 = segunda, 7 = domingo. O domingo é o longão. */
export const DIAS_DE_CORRIDA: Readonly<Record<number, readonly number[]>> = {
  1: [7],
  2: [3, 7],
  3: [2, 4, 7],
  4: [1, 3, 5, 7],
  5: [1, 2, 3, 5, 7],
  6: [1, 2, 3, 4, 5, 7],
  7: [1, 2, 3, 4, 5, 6, 7],
};
/** Dias de qualidade: com 1 por semana e com 2. */
export const DIAS_DE_QUALIDADE: Readonly<
  Record<number, Readonly<Record<number, readonly number[]>>>
> = {
  1: { 3: [4], 4: [3], 5: [3], 6: [3], 7: [3] },
  2: { 5: [2, 5], 6: [2, 4], 7: [2, 4] },
};

/** RN-24. */
export const SEMANA = {
  atividadesPorDia: 2,
  /** Acima disto, não há como ter um dia livre. */
  maximoComDiaLivre: 12,
  diaLivrePreferido: 6,
} as const;

/** RN-25. */
export const QUALIDADE = {
  /** Nas primeiras semanas do plano, só leve. */
  semanasSem: 2,
  minimoDeCorridas: 3,
  duasAPartirDe: 5,
  diasAntesDoObjetivo: 4,
} as const;

/** RN-26, RN-60 e RN-61. Distâncias em metros. */
export const BLOCOS = {
  /** Leve, longão e progressivo: tirados da distância do treino. */
  rodagem: [
    { abaixoDeM: 3000, aquecimentoM: 500, desaquecimentoM: 0 },
    { abaixoDeM: 5000, aquecimentoM: 500, desaquecimentoM: 500 },
    { abaixoDeM: Infinity, aquecimentoM: 1000, desaquecimentoM: 500 },
  ],
  longaoFinalModerado: 0.25,
  progressivo: { moderado: 0.3, forte: 0.2 },
  progressivoLeve: { moderado: 0.4, forte: 0 },
  desaquecimentoM: 1000,
  aquecimentoM: 1500,
  /** O que sobra do aquecimento vira bloco leve a partir disto. */
  leveMinimoM: 500,
  minimoParaRepetirM: 5000,
  limiar: {
    repeticaoM: 1000,
    troteM: 250,
    fracaoDoVolume: 0.1,
    minimo: 2,
    maximo: 8,
    /** A partir daqui, as repetições dobram de tamanho. */
    dobraAPartirDe: 4,
  },
  intervalado: {
    fracaoDoVolume: 0.08,
    maximo: 8,
    faixas: [
      { abaixoDeM: 6500, repeticaoM: 400, minimo: 4 },
      { abaixoDeM: 9500, repeticaoM: 800, minimo: 3 },
      { abaixoDeM: Infinity, repeticaoM: 1000, minimo: 3 },
    ],
  },
  ritmoDoObjetivo: { repeticaoM: 1000, troteM: 500, duasAPartirDeM: 5000, umaAPartirDeM: 3500 },
} as const;

/** RN-63: o esforço do objetivo em "Melhorar o tempo" é forte até aqui, e moderado acima. */
export const OBJETIVO_FORTE_ATE_KM = 30;

/** RN-63. O trecho caminhado é a zona 1, e o trote não mostra zona. */
export const ZONA_DO_ESFORCO: Readonly<Record<Intensidade, Zona>> = {
  bemLeve: { de: 1, ate: 2 },
  leve: { de: 2, ate: 2 },
  moderado: { de: 3, ate: 3 },
  forte: { de: 4, ate: 4 },
  muitoForte: { de: 5, ate: 5 },
};
export const ZONA_DA_CAMINHADA: Zona = { de: 1, ate: 1 };

/** RN-63: multiplicadores do pace de 60 min, ou do previsto de 5 km no muito forte. */
export const FAIXAS_DE_PACE = {
  bemLeve: { rapido: 1.25, lento: 1.4 },
  leve: { rapido: 1.15, lento: 1.3 },
  moderado: { rapido: 1.06, lento: 1.14 },
  forte: { rapido: 1, lento: 1.05 },
  muitoForte: { rapido: 0.97, lento: 1.01 },
} as const;
export const ARREDONDAMENTO_DO_PACE_S = 5;

/** RN-28 e RN-63: segundos por km do leve, e quanto os outros são mais rápidos ou lentos. */
export const PACE_ESTIMADO: Readonly<Record<Nivel, number>> = {
  naoPraticante: 480,
  iniciante: 480,
  intermediario: 420,
  avancado: 375,
};
export const FATOR_DO_ESFORCO: Readonly<Record<Intensidade, number>> = {
  bemLeve: 1.08,
  leve: 1,
  moderado: 0.92,
  forte: 0.87,
  muitoForte: 0.82,
};
export const PACE_NA_CAMINHADA = { correndo: 510, caminhando: 660 } as const;

/** RN-29. */
export const SEM_OBJETIVO = {
  semanasDeCargaPorPasso: 2,
  vezesOInicial: 1.4,
  tetoKm: { naoPraticante: 8, iniciante: 8, intermediario: 14, avancado: 18 },
  semanasAVista: 4,
} as const;

/** RN-09. */
export const SEMANAS_MINIMAS = 4;

/** RN-32. */
export const RISCO = {
  prazo: { fracaoDoPico: 0.9 },
  distancia: { nivelBaixoKm: 25, maratonaKm: 42.2, sugerida: { nivelBaixo: 21.1, outros: 42.2 } },
  poucasCorridas: [
    { ateCorridas: 2, acimaDeKm: 10 },
    { ateCorridas: 3, acimaDeKm: 25 },
  ],
  muitasCorridas: { aPartirDe: 6, sugerida: 5 },
} as const;

/** RN-37, RN-39 e RN-40, em dias. */
export const DIA_A_DIA = {
  pendenteRecente: 7,
  janelaDaMaiorCorrida: 28,
  volta: { semQualidade: 7, longaoMenor: 14, recomecar: 28 },
  longaoDaVolta: 0.7,
  leveDaRetomadaKm: 3,
  fracaoParaPassarDeEtapa: 0.5,
} as const;

/** RN-72: quanto o alerta deixa variar em volta do pace da meta. */
export const FOLGA_DO_PACE_DA_META_S = 10;

/** RN-44 e RN-45. */
export const REPLANEJAR = { diasParaMover: 7, semanaMaisLeve: 0.7 } as const;
