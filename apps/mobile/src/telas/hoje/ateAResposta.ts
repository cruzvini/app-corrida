// Aonde o Hoje rola para quem respondeu ver a resposta (RN-120 e 3-design.md da 006, seção 1). Todas as
// posições são na mesma régua: a da janela.
import { espaco } from '../../tema/medidas';

/** Do alto ao fim de um elemento. */
export type Trecho = { readonly de: number; readonly ate: number };

/** O respiro entre a resposta e a borda da parte visível: o mesmo entre a data e o nome. */
const RESPIRO = espaco[2];

/** As medidas podem passar da conta por uma fração de ponto. */
const ARREDONDAMENTO = 0.5;

type DoFeito = {
  /** A parte da tela que rola, entre a área segura e a barra de abas. */
  readonly visivel: Trecho;
  /** Onde está o começo do que rola: acima da parte visível, se a tela já rolou. */
  readonly inicio: number;
  /** A primeira linha do nome do treino. */
  readonly nome: Trecho;
  readonly situacao: Trecho;
};

/** "Marcar como feito": nulo se a situação está inteira à vista, e a tela não se mexe. */
export function destinoDoFeito({ visivel, inicio, nome, situacao }: DoFeito): number | null {
  const aVista =
    situacao.de >= visivel.de - ARREDONDAMENTO && situacao.ate <= visivel.ate + ARREDONDAMENTO;
  return aVista ? null : Math.max(0, nome.de - inicio - RESPIRO);
}

type DoNaoFeito = Omit<DoFeito, 'nome'> & {
  /** O aviso com "Desfazer", que nunca sai da vista. */
  readonly confirmacao: Trecho | null;
};

/** "Não vou fazer": o alto da tela e, só se a situação não couber, o que falta para ela aparecer. */
export function destinoDoNaoFeito({ visivel, inicio, situacao, confirmacao }: DoNaoFeito): number {
  const falta = situacao.ate - inicio + RESPIRO - (visivel.ate - visivel.de);
  const limite = confirmacao ? confirmacao.de - inicio - RESPIRO : falta;
  return Math.max(0, Math.min(falta, limite));
}
