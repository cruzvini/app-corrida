// Cores do Live Run nos temas claro e escuro (ADR 0251). Valores, usos e contraste em
// docs/entregas/002-blocos-workout-e-cores/3-design.md.
//
// O vermelho só aparece em ação, na linha do treino e no que foi feito. `cor` é preenchimento e
// linha, e nunca letra; `traco` é só link e ícone de ação. São tons diferentes, e trocar um pelo
// outro quebra o contraste.

const claro = {
  /** O chão: tela, barra de abas e rodapé. */
  fundo: '#F7F5F3',
  /** Botão secundário, linha de hoje no Plano, bloco de aviso e opção marcada. */
  superficie: '#E9E6E3',
  /** Folha e diálogo. */
  folha: '#FFFFFF',
  /** Botão secundário e bloco de aviso dentro da folha. */
  superficieNaFolha: '#EFECE9',
  /** Alça da folha. */
  alca: '#E0DCDA',
  /** Divisória e trilho do progresso. */
  linha: '#E0DCDA',
  /** Rádio livre, campo sem foco e borda do dia de hoje no escuro. */
  contorno: '#7C7779',
  texto: '#1C191A',
  textoSecundario: '#5E5859',
  /** Botão principal, linha do treino, gráfico, marca e campo de feito. */
  cor: '#E8102A',
  corPressionada: '#C40D23',
  /** Link e ícone de ação sobre o chão, a superfície e a folha. */
  traco: '#C40D23',
  sobreCor: '#FFFFFF',
  /** Risco, erro de campo e "Apagar tudo". */
  risco: '#8A4B00',
  /** Atrás da folha e do diálogo. */
  veu: 'rgba(18, 16, 17, 0.5)',
  /** O topo da tela, com o treino, e a coluna de hoje na faixa. Igual nos dois temas. */
  topo: '#2A2729',
  sobreTopo: '#FFFFFF',
  sobreTopoSecundario: '#D8D3D4',
  /** Botão, aviso e trilho do progresso no topo. */
  superficieNoTopo: '#3D393B',
  /** Raias, linha do treino não feito e chão do descanso. */
  raia: '#7C7779',
  /** O que está escolhido ou é o atual: aba, rádio, atalho e semana no gráfico. */
  atual: '#2A2729',
  sobreAtual: '#FFFFFF',
} as const;

export type Cores = { readonly [K in keyof typeof claro]: string };
export type NomeDaCor = keyof Cores;

const escuro: Cores = {
  fundo: '#121011',
  superficie: '#272426',
  folha: '#1F1C1E',
  superficieNaFolha: '#322E30',
  alca: '#4A4548',
  linha: '#322E30',
  contorno: '#857F81',
  texto: '#F7F4F3',
  textoSecundario: '#B3ADAD',
  cor: '#E8102A',
  corPressionada: '#C40D23',
  traco: '#FF6B76',
  sobreCor: '#FFFFFF',
  risco: '#FFB74D',
  veu: 'rgba(0, 0, 0, 0.62)',
  topo: '#2A2729',
  sobreTopo: '#FFFFFF',
  sobreTopoSecundario: '#D8D3D4',
  superficieNoTopo: '#3D393B',
  raia: '#7C7779',
  atual: '#F7F4F3',
  sobreAtual: '#121011',
};

export const cores: { readonly claro: Cores; readonly escuro: Cores } = { claro, escuro };
