export type PropsDoCalendario = {
  /** Data em AAAA-MM-DD. */
  valor: string;
  /** Como a data aparece escrita: "Domingo, 17 jan". Só o Android usa, no botão. */
  valorEscrito: string;
  minima?: string | undefined;
  maxima?: string | undefined;
  aoEscolher: (data: string) => void;
  /** O que esta data é, para o leitor de tela: "Data do objetivo". */
  rotulo: string;
};
