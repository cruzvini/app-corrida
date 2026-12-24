// Dados de exemplo dos protótipos (docs/entregas/), para a galeria poder ser comparada com eles. Os
// treinos são os da tabela de exemplos de 1-produto.md da entrega 002. Não são resultado das regras
// do plano.
import type {
  Atividade,
  DestaqueDoDia,
  DiaDaFaixa,
  Esforco,
  Marca,
  MedidaCurta,
  NomeNaFaixa,
  SegundoTreino,
  SemanaDaFaixa,
  Trecho,
} from '../componentes/tipos';
import { APP_FECHADO_NA_FAIXA, NOME_NA_FAIXA, SEM_PLANO_NA_FAIXA } from '../textos/nomesCurtos';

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

type Tipo = Exclude<keyof typeof NOME_NA_FAIXA, 'descanso'>;

/** "leve 7 naoFeito": o tipo, a medida em km ou min e a situação de cada treino do dia. */
type TreinoDoExemplo = readonly [tipo: Tipo, medida?: string | null, marca?: Marca];
type SemTreino = 'descanso' | 'semPlano' | 'appFechado' | 'semDetalhe';
/** O primeiro é o principal (RN-95). */
type DiaDoExemplo = readonly TreinoDoExemplo[] | SemTreino;

const ATIVIDADE: Readonly<Partial<Record<Tipo, Atividade>>> = {
  superiores: 'musculacao',
  inferiores: 'musculacao',
  natacao: 'natacao',
  ciclismo: 'ciclismo',
  funcional: 'funcional',
  esporteComBola: 'esporteComBola',
  iogaOuPilates: 'iogaOuPilates',
};

const NOME_SEM_TREINO: Readonly<Record<SemTreino, NomeNaFaixa | null>> = {
  descanso: NOME_NA_FAIXA.descanso,
  semPlano: SEM_PLANO_NA_FAIXA,
  appFechado: APP_FECHADO_NA_FAIXA,
  semDetalhe: null,
};

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;
const MESES = 'jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
const DIA_MS = 86_400_000;
const somar = (data: string, dias: number) =>
  new Date(Date.parse(data) + dias * DIA_MS).toISOString().slice(0, 10);
const partes = (data: string) => {
  const dia = new Date(data);
  return {
    semana: DIAS[dia.getUTCDay()]!,
    numero: dia.getUTCDate(),
    mes: MESES[dia.getUTCMonth()]!,
  };
};

const medidaDe = (texto: string | null | undefined): MedidaCurta | null => {
  const [numero, unidade = 'km'] = texto?.split(' ') ?? [];
  return numero ? { numero, unidade } : null;
};

const destaqueDe = ([tipo, texto, marca]: TreinoDoExemplo): DestaqueDoDia | null => {
  const atividade = ATIVIDADE[tipo];
  const medida = medidaDe(texto);
  return marca ? { marca } : atividade ? { atividade } : medida && { medida };
};

const segundoDe = ([tipo, , marca]: TreinoDoExemplo): SegundoTreino => ({
  desenho: ATIVIDADE[tipo] ?? 'corrida',
  marca,
});

function umDia(data: string, dia: DiaDoExemplo, hoje: boolean): DiaDaFaixa {
  const { semana, numero } = partes(data);
  const treinos = typeof dia === 'string' ? [] : dia;
  const [primeiro, segundo] = treinos;
  return {
    chave: data,
    dia: hoje ? 'Hoje' : semana,
    numero,
    hoje,
    destaque: primeiro && destaqueDe(primeiro),
    nome: typeof dia === 'string' ? NOME_SEM_TREINO[dia] : primeiro && NOME_NA_FAIXA[primeiro[0]],
    segundo: segundo && segundoDe(segundo),
    rotuloDeAcessibilidade: `${hoje ? 'Hoje, ' : ''}${semana}, ${numero}. ${
      typeof dia === 'string' ? dia : dia.map(([tipo]) => tipo).join(', ')
    }`,
    aoTocar: primeiro && nada,
  };
}

/** Sete dias a partir de `desde`. Hoje é o do meio, a não ser que se diga outro. */
const seteDias = (desde: string, dias: readonly DiaDoExemplo[], hoje: number | null = 3) =>
  dias.map((dia, i) => umDia(somar(desde, i), dia, i === hoje));

const PRIMEIRA_SEGUNDA = '2027-01-04';
/** O que muda de uma peça para outra: a resposta de hoje e se o dia só tem musculação. */
type Hoje = { readonly marca?: Marca | undefined; readonly soMusculacao?: boolean };

const comDias = ({
  marca,
  soMusculacao = false,
}: Hoje): Record<number, readonly DiaDoExemplo[]> => ({
  0: [
    [['leve', '5', 'feito']],
    'descanso',
    [['intervalado', '4,5', 'feito']],
    [['superiores', null, 'feito']],
    'semPlano',
    'semPlano',
    'semPlano',
  ],
  // Tudo respondido, um ou dois treinos por dia.
  7: [
    [
      ['leve', '7', 'naoFeito'],
      ['superiores', null, 'feito'],
    ],
    [['superiores', null, 'feito']],
    [['intervalado', '7', 'feito']],
    [['inferiores', null, 'naoFeito']],
    [
      ['leve', '7', 'semResposta'],
      ['superiores', null, 'naoFeito'],
    ],
    'descanso',
    [['longao', '12,5', 'feito']],
  ],
  8: [
    soMusculacao
      ? [['superiores', null, marca]]
      : [
          ['leve', '7,5', marca],
          ['superiores', null, marca === 'feito' ? marca : undefined],
        ],
    [['inferiores']],
    'descanso',
    [['limiar', '7,5']],
    'descanso',
    [['leve', '6']],
    [['longao', '9,5']],
  ],
});
const SO_UMA_SEMANA_ANTES = 'Os treinos de cada dia aparecem uma semana antes.';

/** As paradas do protótipo da 003, numa tira de verdade: 14 semanas, com hoje na nona. */
export const SEMANAS = 14;
export const POSICAO_DE_HOJE = 8 * 7;
export const TITULO_DA_ABERTURA = '26 fev a 4 mar';

export function semanaDoExemplo(posicao: number, hoje: Hoje = {}): SemanaDaFaixa {
  const desde = somar(PRIMEIRA_SEGUNDA, posicao * 7);
  const [de, ate] = [partes(desde), partes(somar(desde, 6))];
  const quando = `${de.numero}${de.mes === ate.mes ? '' : ` ${de.mes}`} a ${ate.numero} ${ate.mes}`;
  const passada = posicao < 8;
  const detalhada = comDias(hoje)[posicao];
  const doObjetivo = posicao === SEMANAS - 1;
  return {
    titulo: posicao === 0 ? `Plano anterior, ${quando}` : `Semana ${posicao + 1}, ${quando}`,
    rotuloDeAcessibilidade: `Semana ${posicao + 1}, ${quando}`,
    dias: seteDias(
      desde,
      detalhada ?? Array.from({ length: 7 }, () => 'descanso' as const),
      posicao === 8 ? 0 : null,
    ),
    semDias: detalhada
      ? null
      : passada
        ? { nota: 'O app ficou fechado nesta semana, e ela não tem treinos.' }
        : {
            volume: doObjetivo ? '25 km, contando o objetivo' : '29 km, longão de 10 km',
            objetivo: doObjetivo ? 'Objetivo: 10 km, domingo, 11 abr' : null,
            nota: SO_UMA_SEMANA_ANTES,
          },
  };
}

/** Hoje com três dias de cada lado, das mesmas semanas. */
export const diasDaAbertura = (hoje?: Hoje): readonly DiaDaFaixa[] =>
  [7, 8].flatMap((posicao) => semanaDoExemplo(posicao, hoje).dias).slice(4, 11);

const SEGUNDA_DO_PROTOTIPO = '2026-12-21';

/** As semanas do protótipo da 004: as combinações mais largas, todos os nomes, desenhos e sinais, para conferir a coluna (DS-51). */
export const FAIXAS: readonly (readonly [string, readonly DiaDaFaixa[]])[] = [
  ['Ao abrir', diasDaAbertura()],
  ['Só musculação, feita', diasDaAbertura({ marca: 'feito', soMusculacao: true })],
  ['Tudo respondido', semanaDoExemplo(7).dias],
  [
    'Semana comum',
    seteDias(SEGUNDA_DO_PROTOTIPO, [
      [
        ['leve', '7', 'naoFeito'],
        ['superiores', null, 'feito'],
      ],
      [['intervalado', '7', 'feito']],
      [
        ['leve', '5,5', 'semResposta'],
        ['natacao', null, 'naoFeito'],
      ],
      [
        ['limiar', '7,5'],
        ['superiores', null, 'feito'],
      ],
      [['inferiores']],
      'descanso',
      [['longao', '12,5']],
    ]),
  ],
  [
    'Mais cheia',
    seteDias(SEGUNDA_DO_PROTOTIPO, [
      [['longao', '12,5', 'naoFeito']],
      [
        ['leve', '10,5', 'semResposta'],
        ['inferiores', null, 'feito'],
      ],
      [
        ['progressivo', '10,5', 'feito'],
        ['superiores', null, 'naoFeito'],
      ],
      [
        ['longao', '32,5'],
        ['superiores', null, 'naoFeito'],
      ],
      [['superiores', null, 'naoFeito']],
      [['objetivo', '42,2']],
      [['corridaECaminhada', '34 min'], ['inferiores']],
    ]),
  ],
  [
    'Casos raros',
    seteDias(SEGUNDA_DO_PROTOTIPO, [
      [
        ['superiores', null, 'feito'],
        ['natacao', null, 'semResposta'],
      ],
      [['ciclismo', null, 'semResposta']],
      [
        ['intervalado', '5', 'feito'],
        ['leve', '7', 'naoFeito'],
      ],
      [['limiar', '7,5', 'feito'], ['superiores']],
      // O longão que veio para o dia de um leve não feito (CA-119).
      [
        ['longao', '12,5'],
        ['leve', '5', 'naoFeito'],
      ],
      [['superiores'], ['natacao']],
      [['ritmoDoObjetivo', '22,5'], ['iogaOuPilates']],
    ]),
  ],
  [
    'Dezenas com decimal',
    seteDias(
      SEGUNDA_DO_PROTOTIPO,
      [
        [['longao', '32,5'], ['superiores']],
        [['longao', '28,5'], ['superiores']],
        [['longao', '30,5'], ['superiores']],
        [['longao', '26,5'], ['superiores']],
        [['longao', '24,5'], ['superiores']],
        [['objetivo', '42,2']],
        [['longao', '32,5'], ['superiores']],
      ],
      null,
    ),
  ],
  [
    'Iguais em seguida',
    seteDias(
      SEGUNDA_DO_PROTOTIPO,
      [
        [['corridaECaminhada', '40 min']],
        [['corridaECaminhada', '40 min']],
        'descanso',
        'descanso',
        'descanso',
        [['funcional']],
        [['natacao']],
      ],
      4,
    ),
  ],
  [
    'Antes do plano',
    seteDias(SEGUNDA_DO_PROTOTIPO, [
      'semPlano',
      'semPlano',
      'semPlano',
      [['leve', '5']],
      'descanso',
      [['leve', '6,5']],
      [['longao', '8']],
    ]),
  ],
  [
    'App fechado',
    seteDias(
      '2026-12-14',
      [
        [['leve', '7', 'feito']],
        [['intervalado', '7', 'semResposta']],
        'appFechado',
        'appFechado',
        'appFechado',
        'appFechado',
        'appFechado',
      ],
      null,
    ),
  ],
  [
    'Fim ainda sem detalhe',
    seteDias(
      '2026-12-28',
      [
        [['leve', '7']],
        'descanso',
        [['limiar', '7,5']],
        'descanso',
        'semDetalhe',
        'semDetalhe',
        'semDetalhe',
      ],
      null,
    ),
  ],
  [
    'Os outros nomes e ícones',
    seteDias('2027-02-22', [
      [['natacao'], ['ciclismo']],
      [['ciclismo'], ['funcional']],
      [['funcional'], ['esporteComBola']],
      [['esporteComBola'], ['iogaOuPilates']],
      [['iogaOuPilates'], ['superiores']],
      [['ritmoDoObjetivo', '5'], ['natacao']],
      [['progressivo', '6']],
    ]),
  ],
  ['Hoje não feito', diasDaAbertura({ marca: 'naoFeito', soMusculacao: true })],
];

// Plano --------------------------------------------------------------------------------------------

export const volume = {
  previsto: [15, 23, 25, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
  feito: [15, 23, 19.5, 27, 19.5, 27.5, 29.5, 7],
  concluido: [15, 23, 19.5, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
};

export const volumeDe = (semanas: number) =>
  Array.from({ length: semanas }, (_, i) => (i % 4 === 3 ? 0.75 : 1) * (12 + i * 0.6));
