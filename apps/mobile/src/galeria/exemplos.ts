// Dados de exemplo dos protótipos (docs/entregas/), para a galeria poder ser comparada com eles. Os
// treinos são os da tabela de exemplos de 1-produto.md da entrega 002. Não são resultado das regras
// do plano.
import type {
  DiaDaFaixa,
  Esforco,
  MedidaCurta,
  SituacaoComMarca,
  Trecho,
} from '../componentes/tipos';
import { NOME_NA_FAIXA } from '../textos/nomesCurtos';

export type Corrida = { readonly trechos: readonly Trecho[] };

const ZONA: Readonly<Record<Esforco, NonNullable<Trecho['zona']>>> = {
  caminhada: { de: 1, ate: 1 },
  bemLeve: { de: 1, ate: 2 },
  leve: { de: 2, ate: 2 },
  moderado: { de: 3, ate: 3 },
  forte: { de: 4, ate: 4 },
  muitoForte: { de: 5, ate: 5 },
};

const trecho = (esforco: Esforco, tamanho: number): Trecho => ({
  esforco,
  tamanho,
  zona: ZONA[esforco],
});
const repeticao = (esforco: Esforco, tamanho: number): Trecho => ({
  ...trecho(esforco, tamanho),
  papel: 'repeticao',
});
const trote = (tamanho: number): Trecho => ({
  esforco: 'bemLeve',
  tamanho,
  zona: null,
  papel: 'trote',
});

/** As repetições abertas uma a uma, sem trote depois da última. */
const repetir = (vezes: number, forte: Trecho, descanso: Trecho): Trecho[] =>
  Array.from({ length: vezes }, (_, i) => (i < vezes - 1 ? [forte, descanso] : [forte])).flat();

const corrida = (...trechos: Trecho[]): Corrida => ({ trechos });

/** Aquecimento de 1 km e desaquecimento de 0,5 km, como na RN-60. */
export const leve = (km: number): Corrida =>
  corrida(trecho('bemLeve', 1), trecho('leve', km - 1.5), trecho('bemLeve', 0.5));

export const leve2 = corrida(trecho('bemLeve', 0.5), trecho('leve', 1.5));

export const longaoComFinal = corrida(
  trecho('bemLeve', 1),
  trecho('leve', 6.5),
  trecho('moderado', 3),
  trecho('bemLeve', 0.5),
);

export const progressivo = corrida(
  trecho('bemLeve', 1),
  trecho('leve', 1.5),
  trecho('moderado', 2),
  trecho('forte', 1),
  trecho('bemLeve', 0.5),
);

export const limiar = corrida(
  trecho('bemLeve', 1.5),
  trecho('leve', 1.5),
  ...repetir(3, repeticao('forte', 1), trote(0.25)),
  trecho('bemLeve', 1),
);

export const intervalado = corrida(
  trecho('bemLeve', 1.5),
  trecho('leve', 1.3),
  ...repetir(3, repeticao('muitoForte', 0.8), trote(0.4)),
  trecho('bemLeve', 1),
);

export const oitoDe400 = corrida(
  trecho('bemLeve', 1.5),
  trecho('leve', 1),
  ...repetir(8, repeticao('muitoForte', 0.4), trote(0.2)),
  trecho('bemLeve', 1),
);

export const ritmo = corrida(
  trecho('bemLeve', 1.5),
  ...repetir(2, repeticao('forte', 1), trote(0.5)),
  trecho('bemLeve', 1),
);

export const objetivo = corrida(trecho('forte', 10));

/** Etapa 1: 8 vezes de 1 min correndo e 2 min caminhando, com 5 min caminhando antes e depois. */
export const caminhada: Corrida = {
  trechos: [
    trecho('caminhada', 5),
    ...Array.from({ length: 8 }, () => [repeticao('leve', 1), repeticao('caminhada', 2)]).flat(),
    trecho('caminhada', 5),
  ],
};

export const continua: Corrida = {
  trechos: [trecho('caminhada', 5), trecho('leve', 25), trecho('caminhada', 5)],
};

/** Salvo antes da entrega 002: um limiar com os esforços de então, sem zona (RN-69). */
export const antigo: Corrida = {
  trechos: [
    { esforco: 'leve', tamanho: 2.5 },
    ...repetir(3, { esforco: 'moderado', tamanho: 1 }, { esforco: 'leve', tamanho: 0.25 }),
    { esforco: 'leve', tamanho: 1 },
  ],
};

/** Os dez da tabela de Produto e os extremos. */
export const TREINOS: readonly (readonly [nome: string, corrida: Corrida])[] = [
  ['Leve 2 km', leve2],
  ['Leve 8 km', leve(8)],
  ['Longão 12 km', leve(12)],
  ['Longão 11 km, final moderado', longaoComFinal],
  ['Progressivo 6 km', progressivo],
  ['Limiar 7,5 km', limiar],
  ['Intervalado 7 km', intervalado],
  ['Ritmo do objetivo 5 km', ritmo],
  ['Objetivo 10 km', objetivo],
  ['Corrida e caminhada, etapa 1', caminhada],
  ['Corrida contínua, 25 min', continua],
  ['Longão 32 km', leve(32)],
  ['8 × 400 m', oitoDe400],
];

export const nada = () => undefined;

// Faixa ------------------------------------------------------------------------------------------

type Tipo = keyof typeof NOME_NA_FAIXA;

type Resumo = {
  readonly dia: string;
  readonly numero: number;
  readonly tipos?: readonly Tipo[];
  /** "12,5 km", "34 min". */
  readonly medida?: string;
  readonly marca?: SituacaoComMarca;
  readonly hoje?: boolean;
};

const medidaDe = (texto: string | undefined): MedidaCurta | null => {
  const [numero, unidade] = texto?.split(' ') ?? [];
  return numero && unidade ? { numero, unidade } : null;
};

const montar = (dias: readonly Resumo[]): DiaDaFaixa[] =>
  dias.map(({ dia, numero, tipos = [], medida, marca, hoje = false }) => ({
    chave: `${dia}-${numero}`,
    dia: hoje ? 'Hoje' : dia,
    numero,
    medida: medidaDe(medida),
    nomes: tipos.map((tipo) => NOME_NA_FAIXA[tipo]),
    marca,
    hoje,
    rotuloDeAcessibilidade: `${hoje ? 'Hoje, ' : ''}${dia}, ${numero}. ${tipos.join(', ')}`,
    aoTocar: tipos.length > 0 && !tipos.includes('descanso') ? nada : undefined,
  }));

/** A semana do Hoje do protótipo, com dois treinos no sábado. */
export const semana = (hoje?: SituacaoComMarca): DiaDaFaixa[] =>
  montar([
    { dia: 'Sex', numero: 25, tipos: ['longao'], medida: '12,5 km', marca: 'naoFeito' },
    { dia: 'Sáb', numero: 26, tipos: ['leve', 'superiores'], medida: '5 km', marca: 'semResposta' },
    { dia: 'Dom', numero: 27, tipos: ['descanso'] },
    {
      dia: 'Seg',
      numero: 28,
      tipos: ['progressivo'],
      medida: '6 km',
      hoje: true,
      ...(hoje ? { marca: hoje } : null),
    },
    { dia: 'Ter', numero: 29, tipos: ['descanso'] },
    { dia: 'Qua', numero: 30, tipos: ['funcional'] },
    { dia: 'Qui', numero: 31, tipos: ['corridaECaminhada'], medida: '34 min' },
  ]);

export const semanaDoDescanso = montar([
  { dia: 'Qua', numero: 24, tipos: ['intervalado'], medida: '7 km', marca: 'feito' },
  { dia: 'Qui', numero: 25, tipos: ['superiores'] },
  { dia: 'Sex', numero: 26, tipos: ['leve'], medida: '6 km', marca: 'feito' },
  { dia: 'Sáb', numero: 27, tipos: ['descanso'], hoje: true },
  { dia: 'Dom', numero: 28, tipos: ['longao'], medida: '11 km' },
  { dia: 'Seg', numero: 1, tipos: ['leve'], medida: '5 km' },
  { dia: 'Ter', numero: 2, tipos: ['inferiores'] },
]);

/** As combinações mais largas e todos os nomes e marcas, para conferir a coluna em 375 (DS-07). */
export const FAIXAS: readonly (readonly [string, DiaDaFaixa[]])[] = [
  ['Um treino por dia', semanaDoDescanso],
  ['Dois treinos', semana()],
  [
    'O mais largo',
    montar([
      { dia: 'Sex', numero: 25, tipos: ['longao'], medida: '12,5 km', marca: 'naoFeito' },
      { dia: 'Sáb', numero: 26, tipos: ['leve', 'inferiores'], medida: '5 km', marca: 'misto' },
      { dia: 'Dom', numero: 27, tipos: ['natacao'] },
      { dia: 'Seg', numero: 28, tipos: ['progressivo'], medida: '10,5 km', hoje: true },
      { dia: 'Ter', numero: 29, tipos: ['funcional'], marca: 'feito' },
      { dia: 'Qua', numero: 30, tipos: ['objetivo'], medida: '42,2 km' },
      { dia: 'Qui', numero: 31, tipos: ['corridaECaminhada'], medida: '34 min', marca: 'feito' },
    ]),
  ],
  [
    'Os outros nomes',
    montar([
      { dia: 'Sex', numero: 25, tipos: ['limiar'], medida: '7,5 km', marca: 'feito' },
      { dia: 'Sáb', numero: 26, tipos: ['ritmoDoObjetivo'], medida: '5 km' },
      { dia: 'Dom', numero: 27, tipos: ['descanso'] },
      { dia: 'Seg', numero: 28, tipos: ['funcional'], hoje: true, marca: 'feito' },
      { dia: 'Ter', numero: 29, tipos: ['ciclismo', 'iogaOuPilates'] },
      { dia: 'Qua', numero: 30, tipos: ['esporteComBola'] },
      { dia: 'Qui', numero: 31, tipos: ['descanso'] },
    ]),
  ],
  [
    'Antes do início',
    montar([
      { dia: 'Sex', numero: 25 },
      { dia: 'Sáb', numero: 26 },
      { dia: 'Dom', numero: 27 },
      { dia: 'Seg', numero: 28, tipos: ['descanso'], hoje: true },
      { dia: 'Ter', numero: 29, tipos: ['descanso'] },
      { dia: 'Qua', numero: 30, tipos: ['descanso'] },
      { dia: 'Qui', numero: 31, tipos: ['leve'], medida: '2 km' },
    ]),
  ],
];

// Plano --------------------------------------------------------------------------------------------

export const volume = {
  previsto: [15, 23, 25, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
  feito: [15, 23, 19.5, 27, 19.5, 27.5, 29.5, 7],
  concluido: [15, 23, 19.5, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
};

export const volumeDe = (semanas: number) =>
  Array.from({ length: semanas }, (_, i) => (i % 4 === 3 ? 0.75 : 1) * (12 + i * 0.6));
