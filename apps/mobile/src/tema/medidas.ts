// Espaços, raios e medidas dos componentes do Live Run, em pt (3-design.md da entrega 001).

export const espaco = {
  /** Dentro do item. */
  1: 4,
  2: 8,
  /** Entre itens. */
  3: 12,
  4: 16,
  /** Margem da tela. */
  5: 20,
  /** Antes de seção. */
  6: 28,
  /** Antes de bloco novo. */
  7: 40,
} as const;

/** Margem lateral das telas. O que vai de borda a borda ignora esta margem. */
export const margemDaTela = espaco[5];

export const raio = {
  /** Atalho, contador, coluna de hoje e botão compacto. */
  controle: 12,
  botao: 14,
  bloco: 16,
  /** Cantos de cima da folha e diálogo. */
  folha: 24,
} as const;

/** Alvo de toque mínimo (2-ux.md, Acessibilidade). */
export const alvoDeToque = 44;

export const botao = {
  altura: 52,
  alturaCompacta: alvoDeToque,
  recuo: 18,
  recuoCompacto: espaco[4],
  /** Compacto com ícone, ou dentro de um aviso. */
  recuoJusto: 14,
  /** Entre o ícone e o texto. */
  vao: 6,
  /** Entre dois botões vizinhos. */
  entre: 10,
} as const;

export const opcao = {
  circulo: 26,
  bordaDoCirculo: 2,
  icone: 15,
  respiro: 14,
} as const;

export const atalho = {
  altura: 48,
  /** Corridas por semana e botões de data. */
  alturaGrande: 60,
  vao: 7,
  /** Telas com menos de 390 de largura, para sete botões terem 44. */
  vaoEstreito: 6,
  margemEstreita: espaco[3],
  recuo: espaco[2],
  recuoComApoio: espaco[3],
} as const;

/** Largura a partir da qual a fila de sete botões usa a margem normal. */
export const LARGURA_NORMAL = 390;

export const campo = {
  fio: 2,
  largura: 132,
  larguraDoTempo: 170,
  vao: 6,
  iconeDoErro: 18,
} as const;

export const contador = {
  altura: 56,
  numero: 36,
  icone: 18,
} as const;

export const progresso = {
  altura: 6,
  raio: 3,
} as const;

export const aviso = {
  respiro: 14,
  recuo: espaco[4],
  icone: 20,
} as const;

export const lista = {
  altura: 58,
  /** Linha de opção, com nome e apoio. */
  alturaDaOpcao: 68,
  /** Coluna do dia da semana. Cresce com a letra do sistema até 1,5 vez. */
  coluna: 38,
  aumentoDaColuna: 1.5,
  /** Ícone da outra atividade, no lugar da silhueta. */
  icone: 22,
  vao: espaco[3],
  /** Marca de situação ao lado da palavra. */
  marca: 16,
  seta: 18,
  setaDeAbrir: 20,
} as const;

export const faixa = {
  margem: espaco[3],
  alturaDoDia: 112,
  alturaDaFigura: 24,
  icone: 20,
  marca: 18,
  /** Coluna quando a letra do sistema passa de 130%. */
  colunaGrande: 90,
} as const;

export const folha = {
  alcaLargura: 36,
  alcaAltura: 5,
  topo: espaco[2],
  respiroInferior: 16,
  /** Parte da altura da tela que a folha pode ocupar. */
  alturaMaxima: 0.9,
} as const;

export const dialogo = {
  recuo: 24,
  larguraMaxima: 360,
} as const;

export const barraDeAbas = {
  /** Sem a área segura de baixo. */
  altura: 50,
  topo: espaco[2],
  recuo: 24,
  icone: 27,
  circulo: 30,
  bordaDoCirculo: 2,
  vao: 3,
  /** Respiro quando o aparelho não tem área segura embaixo. */
  respiroMinimo: espaco[2],
} as const;

export const navegacao = {
  altura: 48,
  alturaDaMarca: 56,
  icone: 20,
} as const;

/** A linha do treino, a silhueta e o gráfico de volume (ADR 0242). */
export const linhaDoTreino = {
  alturaNoHoje: 98,
  alturaNoDetalhe: 132,
  chaoDoDescanso: 8,
  /** Do último texto ao chão, quando não há linha: descanso e outra atividade. */
  acimaDoChao: 22,
} as const;

export const silhueta = {
  naFaixa: { altura: 24, porKm: 4, larguraMaxima: 46 },
  noPlano: { altura: 28, porKm: 11, larguraMaxima: 124 },
  /** Uma só, ao lado do próximo treino. */
  noProximo: { altura: 32, porKm: 7 },
  noAntesEDepois: { altura: 26, porKm: 11, larguraMaxima: 124 },
} as const;
