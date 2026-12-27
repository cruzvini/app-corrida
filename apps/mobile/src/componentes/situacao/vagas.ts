// Em que linha do Hoje a situação do treino cabe (ADR 0274). O nome nunca encolhe nem muda de linha:
// quem procura outro lugar é ela.
import { situacaoDoTreino } from '../../tema/medidas';

/** As linhas em que ela pode entrar, na ordem de preferência. */
export type NomeDaVaga =
  /** Ao lado do nome ou, se ele quebra, da última linha dele. */
  | 'nome'
  /** Ao lado do número ou de "Hoje não tem corrida." */
  | 'medida'
  /** No espaço que a duração estimada deixou, quando ele fica embaixo do número. */
  | 'duracao';

/** O que está escrito na linha, em pontos, a partir da margem esquerda. */
export type Linha = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly comSeta?: boolean;
};

export type Linhas = Readonly<Partial<Record<NomeDaVaga, Linha>>>;

/** As larguras medidas podem passar da conta por uma fração de ponto. */
const ARREDONDAMENTO = 0.5;

/**
 * O primeiro lugar livre. `propria` é uma linha só dela, embaixo de tudo; nulo, enquanto o nome não
 * foi medido.
 */
export function escolherVaga(
  { nome, medida, duracao }: Linhas,
  largura: number,
  daSituacao: number,
): NomeDaVaga | 'propria' | null {
  if (!nome) return null;
  const { depoisDaSeta, depoisDoTexto } = situacaoDoTreino;
  const cabe = ({ x, width, comSeta }: Linha) =>
    x + width + (comSeta ? depoisDaSeta : depoisDoTexto) + daSituacao <= largura + ARREDONDAMENTO;

  if (cabe(nome)) return 'nome';
  if (medida && cabe(medida)) return 'medida';
  // Na mesma linha do número, a duração não é outro lugar. Embaixo, a linha inteira está vazia.
  if (medida && duracao && duracao.y >= medida.y + medida.height) return 'duracao';
  return 'propria';
}
