// Tipos dos dados que as telas entregam aos componentes. O motor de regras não entra aqui: quem
// monta a tela traduz o treino para estes formatos.

/** Altura da linha do treino no Hoje. */
export type Esforco = 'caminhada' | 'bemLeve' | 'leve' | 'moderado' | 'forte' | 'muitoForte';

export type NumeroDaRaia = 1 | 2 | 3 | 4 | 5;

/** Um pedaço do treino, com as repetições abertas uma a uma. */
export type Trecho = {
  readonly esforco: Esforco;
  /** A distância ou, na corrida e caminhada, o tempo. */
  readonly tamanho: number;
  /**
   * A raia em que o trecho corre no detalhe; "1 a 2" corre na divisa. Nula no trote, que não tem
   * zona, e em treino de antes da entrega 002, que por isso não tem raias (RN-69).
   */
  readonly zona?: { readonly de: NumeroDaRaia; readonly ate: NumeroDaRaia } | null;
  /**
   * - `repeticao`: o que se repete. Na corrida e caminhada, é o correr e o caminhar. A mais estreita
   *   afina o traço das raias.
   * - `trote`: entre as repetições. Nas raias, é um traço fino.
   */
  readonly papel?: 'repeticao' | 'trote';
};

/** O desenho de uma corrida. */
export type Corrida = {
  readonly trechos: readonly Trecho[];
  /** Corrida e caminhada: o tamanho está em minutos. */
  readonly porTempo?: boolean;
};

/** O que se corre, em poucas letras: na faixa e à direita das linhas do Plano. */
export type MedidaCurta = { readonly numero: string; readonly unidade: string };

/** Um treino na faixa. Os nomes curtos estão em `textos/nomesCurtos`. */
export type NomeNaFaixa = {
  readonly texto: string;
  /** `puxada` fica em negrito; `apoio` é outra atividade e descanso. */
  readonly tom: 'corrida' | 'puxada' | 'apoio';
  /** Letra menor, para o nome que não cabe na coluna. */
  readonly estreito?: boolean;
};

export type Situacao = 'previsto' | 'feito' | 'naoFeito' | 'semResposta';

/** Marca da faixa e das listas. Previsto não tem marca. */
export type SituacaoComMarca = Exclude<Situacao, 'previsto'> | 'misto';

export type Atividade =
  'musculacao' | 'natacao' | 'ciclismo' | 'funcional' | 'esporteComBola' | 'iogaOuPilates';

/** O que há num dia: a corrida ou a outra atividade, que tem ícone. */
export type FiguraDoDia =
  | { readonly tipo: 'corrida'; readonly corrida: Corrida; readonly situacao: Situacao }
  | { readonly tipo: 'atividade'; readonly atividade: Atividade };

/** Uma coluna da faixa de sete dias. */
export type DiaDaFaixa = {
  /** Data em AAAA-MM-DD, ou outro valor único. */
  readonly chave: string;
  /** "Qua". Em hoje, "Hoje". */
  readonly dia: string;
  readonly numero: number;
  readonly hoje?: boolean;
  /** O que se corre no dia. Nula em outra atividade, no descanso e antes do início. */
  readonly medida?: MedidaCurta | null;
  /** Um ou dois, com a corrida primeiro. Vazio antes do início do plano. */
  readonly nomes: readonly NomeNaFaixa[];
  readonly marca?: SituacaoComMarca | undefined;
  /** "Hoje, terça, 22 de dezembro. Leve, 5 quilômetros. Previsto." */
  readonly rotuloDeAcessibilidade: string;
  /** Sem função, o dia não é tocável (descanso). */
  readonly aoTocar?: (() => void) | undefined;
};

/** Uma ação com o texto exato do botão ou do link. */
export type Acao = {
  readonly rotulo: string;
  readonly aoTocar: () => void;
  /** Texto do leitor de tela, quando o rótulo sozinho não diz o bastante. */
  readonly rotuloDeAcessibilidade?: string | undefined;
};
