// Cores do Live Run nos temas claro e escuro (ADR 0243). Valores, usos e contraste em
// docs/entregas/001-meu-plano-no-celular/3-design.md.
//
// `cor` é só preenchimento, e `traco`, só linha, ícone e texto: no escuro são tons diferentes, e
// trocar um pelo outro quebra o contraste.

const claro = {
  /** Tela, barra de abas e rodapé. */
  fundo: '#FFFFFF',
  /** Botão secundário, dia de hoje e bloco de aviso. */
  superficie: '#F0F2F5',
  /** Folha e diálogo. */
  folha: '#FFFFFF',
  /** Botão secundário e bloco de aviso dentro da folha. */
  superficieNaFolha: '#F0F2F5',
  /** Alça da folha. */
  alca: '#DFE3E8',
  /** Divisória, trilho do progresso e chão do descanso. */
  linha: '#DFE3E8',
  /** Rádio livre e silhueta de não feito. */
  contorno: '#7A828E',
  texto: '#101318',
  textoSecundario: '#565D69',
  /** Preenchimento: botão principal, escolha marcada e treino feito. */
  cor: '#0047E1',
  corPressionada: '#0039B8',
  /** A linha do treino, link e aba atual. */
  traco: '#0047E1',
  sobreCor: '#FFFFFF',
  sobreCorSecundario: '#D9E4FF',
  /** Botão sobre `cor` ("Desmarcar"). */
  sobreCorBotao: 'rgba(0, 0, 0, 0.22)',
  /** Trilho do progresso sobre `cor`, no primeiro passo do setup. */
  sobreCorTrilho: 'rgba(255, 255, 255, 0.3)',
  /** Fundo da opção marcada. */
  marcada: '#EAF0FE',
  /** Risco, erro de campo e "Apagar tudo". */
  risco: '#B3261E',
  /** Atrás da folha e do diálogo. */
  veu: 'rgba(10, 12, 16, 0.5)',
} as const;

export type Cores = { readonly [K in keyof typeof claro]: string };
export type NomeDaCor = keyof Cores;

const escuro: Cores = {
  fundo: '#000000',
  superficie: '#1A1C21',
  folha: '#1A1C21',
  superficieNaFolha: '#2B2E35',
  alca: '#4A4E58',
  linha: '#30333B',
  contorno: '#7F8794',
  texto: '#F6F7F9',
  textoSecundario: '#A6ADB9',
  cor: '#1A5CFF',
  corPressionada: '#1249D6',
  traco: '#5B8DFF',
  sobreCor: '#FFFFFF',
  sobreCorSecundario: '#EEF3FF',
  sobreCorBotao: 'rgba(0, 0, 0, 0.22)',
  sobreCorTrilho: 'rgba(255, 255, 255, 0.3)',
  marcada: '#0D1B42',
  risco: '#FF8A80',
  veu: 'rgba(0, 0, 0, 0.62)',
};

export const cores: { readonly claro: Cores; readonly escuro: Cores } = { claro, escuro };
