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
export type Marca = Exclude<Situacao, 'previsto'>;

/**
 * `misto` não tem desenho desde o ADR 0260 e existe só enquanto `marcaDoDia` (estado) o devolver.
 * Código novo usa `Marca`.
 */
export type SituacaoComMarca = Marca | 'misto';

export type Atividade =
  'musculacao' | 'natacao' | 'ciclismo' | 'funcional' | 'esporteComBola' | 'iogaOuPilates';

/** Uma coluna da faixa do Hoje. */
export type DiaDaFaixa = {
  /** Data em AAAA-MM-DD, ou outro valor único. */
  readonly chave: string;
  /** "Qua". Em hoje, "Hoje". */
  readonly dia: string;
  readonly numero: number;
  readonly hoje?: boolean;
  /** O que se corre no dia. Nula em outra atividade, no descanso e antes do início. */
  readonly medida?: MedidaCurta | null;
  /** Num dia sem corrida, o ícone no lugar da medida. */
  readonly atividade?: Atividade | null | undefined;
  /** Um ou dois, com a corrida primeiro. "Sem plano" ocupa as duas linhas. */
  readonly nomes: readonly NomeNaFaixa[];
  /** Uma por treino, na ordem dos nomes. A do previsto é nula e guarda o lugar (ADR 0260). */
  readonly marcas?: readonly (Marca | null | undefined)[];
  /** "Hoje, terça, 22 de dezembro. Leve, 5 quilômetros. Previsto." */
  readonly rotuloDeAcessibilidade: string;
  /** Sem função, o dia não é tocável (descanso). */
  readonly aoTocar?: (() => void) | undefined;
};

/** Uma semana da faixa, de segunda a domingo. */
export type SemanaDaFaixa = {
  /** "Semana 10, 8 a 14 mar", entre as setas. */
  readonly titulo: string;
  /** O que o leitor de tela diz depois da seta: a semana, o volume e o longão. */
  readonly rotuloDeAcessibilidade: string;
  /** Sete dias. */
  readonly dias: readonly DiaDaFaixa[];
  /** Semana sem os dias: o que dizer no lugar deles. */
  readonly semDias?: {
    /** "27,5 km, longão de 9,5 km". */
    readonly volume?: string | null;
    /** "Objetivo: 10 km, domingo, 11 abr". */
    readonly objetivo?: string | null;
    /** "Os treinos de cada dia aparecem uma semana antes." */
    readonly nota: string;
  } | null;
};

/** Uma ação com o texto exato do botão ou do link. */
export type Acao = {
  readonly rotulo: string;
  readonly aoTocar: () => void;
  /** Texto do leitor de tela, quando o rótulo sozinho não diz o bastante. */
  readonly rotuloDeAcessibilidade?: string | undefined;
};
