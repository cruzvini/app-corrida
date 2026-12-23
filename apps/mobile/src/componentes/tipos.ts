// Tipos dos dados que as telas entregam aos componentes. O motor de regras não entra aqui: quem
// monta a tela traduz o treino para estes formatos.

/** Altura da linha do treino. "Moderado" inclui limiar e ritmo do objetivo. */
export type Esforco = 'caminhada' | 'leve' | 'moderado' | 'forte';

/** Um pedaço do treino. O tamanho é a distância ou, na corrida e caminhada, o tempo. */
export type Trecho = {
  readonly esforco: Esforco;
  readonly tamanho: number;
};

/** O que a silhueta precisa saber de uma corrida. */
export type Corrida = {
  readonly trechos: readonly Trecho[];
  /** Corrida e caminhada: o tamanho está em minutos, e a silhueta tem largura fixa. */
  readonly porTempo?: boolean;
};

export type Situacao = 'previsto' | 'feito' | 'naoFeito' | 'semResposta';

/** Marca da faixa e das listas. Previsto não tem marca. */
export type SituacaoComMarca = Exclude<Situacao, 'previsto'> | 'misto';

export type Atividade =
  'musculacao' | 'natacao' | 'ciclismo' | 'funcional' | 'esporteComBola' | 'iogaOuPilates';

/** O desenho de um dia: a silhueta da corrida ou o ícone da outra atividade. */
export type FiguraDoDia =
  | { readonly tipo: 'corrida'; readonly corrida: Corrida; readonly situacao: Situacao }
  | { readonly tipo: 'atividade'; readonly atividade: Atividade };

/** Uma ação com o texto exato do botão ou do link. */
export type Acao = {
  readonly rotulo: string;
  readonly aoTocar: () => void;
  /** Texto do leitor de tela, quando o rótulo sozinho não diz o bastante. */
  readonly rotuloDeAcessibilidade?: string | undefined;
};
