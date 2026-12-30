// Espaços, raios e medidas dos componentes do Live Run, em pt (3-design.md das entregas 001 e 002).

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
  /** Tarja de erro. */
  tarja: 8,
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
  vaoLargo: espaco[2],
  /** Ícone do botão de largura toda e do compacto. */
  icone: 20,
  iconeCompacto: 14,
  /** Entre dois botões vizinhos. */
  entre: 10,
} as const;

export const opcao = {
  circulo: 26,
  bordaDoCirculo: 2,
  icone: 15,
  respiro: 14,
  respiroCompacto: espaco[3],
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
  /** Com foco ou com erro. */
  fioForte: 3,
  largura: 132,
  larguraDoTempo: 170,
  vao: 6,
} as const;

/** O comentário do treino. */
export const campoDeTexto = {
  linhas: 3,
  maximoDeLinhas: 6,
  /**
   * Do alto da tela ao teclado, abaixo disto o campo fica nas três linhas: com seis, o título, o
   * aviso do limite e os botões não caberiam juntos.
   */
  espacoParaCrescer: 460,
  respiro: 10,
  recuo: espaco[3],
} as const;

/** Os grupos musculares. */
export const gradeDeMarcar = {
  vao: 7,
  recuo: 14,
  respiro: 6,
  icone: 16,
  entreTextoEIcone: espaco[2],
} as const;

/** O erro em cima de amarelo (ADR 0264). */
export const tarja = {
  icone: 18,
  vao: 6,
  respiro: 5,
  recuoDoIcone: espaco[2],
  recuo: 10,
} as const;

export const contador = {
  altura: 56,
  numero: 36,
  icone: 18,
} as const;

/** O bloco escuro do alto das telas (ADR 0251). */
export const topo = {
  /** Embaixo do botão, no Plano, que não termina na linha do treino. */
  respiroNoPlano: 18,
} as const;

export const progresso = {
  altura: 6,
  raio: 3,
} as const;

export const aviso = {
  respiro: 14,
  recuo: espaco[4],
  icone: 20,
  /** A faixa amarela do título, no risco. */
  respiroDaFaixa: 10,
  vaoDaFaixa: espaco[2],
} as const;

export const lista = {
  altura: 58,
  /** Linha de opção, com nome e apoio. */
  alturaDaOpcao: 68,
  /** Coluna do dia da semana. Cresce com a letra do sistema até 1,5 vez. */
  coluna: 38,
  aumentoDaColuna: 1.5,
  /** Ícone da outra atividade, no lugar da medida. */
  icone: 22,
  vao: espaco[3],
  /** Marca de situação ao lado da palavra. */
  marca: 16,
  /** A do feito da outra atividade, ao lado de "Desmarcar". */
  marcaComAcao: 18,
  /** Linha com botões, antes e depois da resposta: nada se move. */
  alturaComAcoes: 52,
  seta: 18,
  setaDeAbrir: 20,
} as const;

/** As linhas e o rodapé de "Mudar o plano". */
export const mudanca = {
  respiro: 10,
  respiroDoAssunto: 14,
  abaixoDoEfeito: 2,
} as const;

export const faixa = {
  margem: espaco[3],
  /** Seta de 44 mais perto da borda que o texto, para o ícone alinhar com ele. */
  margemDasSetas: espaco[2],
  seta: 20,
  /** Nome da semana e "Voltar a hoje", um embaixo do outro. */
  linhasDoCabecalho: 38,
  respiro: 7,
  /** Da data e do nome. */
  alturaDaLinha: 17,
  /** Entre a data e o destaque ou, na semana sem os dias, o texto. */
  abaixoDaData: espaco[1],
  alturaDoDestaque: 30,
  /** O sinal e o ícone da atividade, no lugar da distância. */
  sinal: 28,
  icone: 30,
  /** Centrados pela conta, ficam mais altos que os números ao lado. */
  descidaDoDesenho: 1,
  acimaDoNome: 1,
  acimaDoSegundo: 3,
  /** O segundo treino, e o sinal dele. */
  iconeDoSegundo: 18,
  marca: 16,
  entreIconeEMarca: 3,
  /** Na semana sem os dias. */
  alturaDoTexto: 69,
  bordaDeHoje: 1.5,
  /** Da última linha à barra de abas, quando a faixa encosta nela. */
  acimaDaBarra: 10,
  /** Coluna quando a letra do sistema passa de 130%: cresce com ela, e nunca é menor que isto. */
  colunaGrande: 100,
  colunaPorEscala: 56,
} as const;

export const folha = {
  alcaLargura: 36,
  alcaAltura: 5,
  topo: espaco[2],
  respiroInferior: 16,
  /** Parte da altura da tela que a folha pode ocupar. */
  alturaMaxima: 0.9,
  /** Com o teclado aberto, até a área segura de cima. */
  acimaComTeclado: espaco[2],
  /** Dos botões ao teclado. */
  acimaDoTeclado: espaco[3],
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

/** A linha do treino solta, do Hoje, e o chão (ADR 0242). */
export const linhaDoTreino = {
  alturaNoHoje: 76,
  /** Treino antigo, sem zona, que não tem raias (RN-69). */
  alturaNoDetalhe: 98,
  /** Da medida ao desenho. */
  acimaDaLinha: 5,
  chaoDoDescanso: 8,
  /** Do último texto ao chão, no descanso. */
  acimaDoChao: 22,
  /** Antes do desenho da outra atividade (ADR 0265). */
  acimaDaAtividade: 14,
  /** Do fim do topo ao texto do chão, depois da resposta. */
  acimaDoTexto: 18,
} as const;

/** Uma raia para cada zona, no detalhe (ADR 0253). */
export const raias = {
  quantas: 5,
  altura: 28,
  fio: 1,
  numero: 12,
  vao: 8,
  /** Onde a linha começa, com e sem os nomes das raias. */
  inicioDaLinha: 126,
  inicioSemNomes: 48,
  margemDireita: 22,
  acimaDaLegenda: espaco[2],
  abaixoDaLegenda: espaco[1],
} as const;

/** O nome da outra atividade, no alto do Hoje e do detalhe. */
export const nomeDaAtividade = {
  acima: 14,
  /** Entre duas palavras: o espaço da letra de 56. */
  entrePalavras: 13,
  seta: 22,
  vaoDaSeta: 10,
} as const;

/** O sinal e a palavra no alto do treino (ADR 0274). */
export const situacaoDoTreino = {
  sinal: 22,
  /** Do centro do sinal à linha de base da palavra: metade da letra maiúscula. */
  centroDoSinal: 9,
  vao: espaco[1],
  /** Do que está escrito na linha até ela. Depois de um nome, precisa ser mais que um espaço da letra. */
  depoisDaSeta: espaco[2],
  depoisDoNome: espaco[3],
  /** Do número com unidade, ou de "Hoje não tem corrida." (ADR 0278). */
  depoisDaMedida: espaco[2],
  /** "Sem resposta", com um ponto de sobra para a diferença entre aparelhos. */
  maisLarga: 153,
} as const;

/** Linhas de bloco, no Hoje e no detalhe. */
export const bloco = {
  respiroNoHoje: 4,
  respiroNoDetalhe: 6,
  vao: espaco[2],
} as const;
