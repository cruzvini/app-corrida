// Onde a faixa do Hoje pode parar (2-ux.md da entrega 003, "Outras semanas"). Só contas, em dias.
//
// A tira é contínua: as semanas, de segunda a domingo, uma depois da outra. Ao abrir, ela para com
// hoje no meio, que quase nunca é uma segunda-feira. Dali em diante, para sempre numa segunda.

export const DIAS_DA_SEMANA = 7;
/** Dias antes e depois de hoje, ao abrir. */
export const DE_CADA_LADO = 3;

/** `hoje` é a parada de abertura; um número é a posição da semana. */
export type Parada = 'hoje' | number;

export type Tira = {
  readonly quantas: number;
  /** Posição de hoje entre os dias das semanas: 0 é a segunda-feira da primeira. */
  readonly hoje: number;
  /** Dias que só existem para completar a abertura, fora das semanas. */
  readonly antes: number;
  readonly depois: number;
  /** Todos os dias da tira. */
  readonly dias: number;
};

export function medirTira(quantas: number, hoje: number): Tira {
  const antes = Math.max(0, DE_CADA_LADO - hoje);
  const depois = Math.max(0, hoje + DE_CADA_LADO + 1 - quantas * DIAS_DA_SEMANA);
  return { quantas, hoje, antes, depois, dias: antes + quantas * DIAS_DA_SEMANA + depois };
}

/** O primeiro dia à vista na parada, contado do começo da tira. */
export const inicioDa = ({ antes, hoje }: Tira, parada: Parada): number =>
  parada === 'hoje' ? antes + hoje - DE_CADA_LADO : antes + parada * DIAS_DA_SEMANA;

/** A semana em que o dia da tira está. Fora das semanas, a da ponta. */
export function semanaDoDia({ antes, quantas }: Tira, dia: number): number {
  const semana = Math.floor((dia - antes) / DIAS_DA_SEMANA);
  return Math.min(Math.max(semana, 0), Math.max(quantas - 1, 0));
}

/**
 * Para onde a seta leva: a semana do primeiro dia que ainda não está à vista. Nula no limite.
 */
export function vizinha(tira: Tira, parada: Parada, sentido: -1 | 1): number | null {
  const emSemanas = (inicioDa(tira, parada) - tira.antes) / DIAS_DA_SEMANA;
  const nova = sentido === 1 ? Math.floor(emSemanas) + 1 : Math.ceil(emSemanas) - 1;
  return nova >= 0 && nova < tira.quantas ? nova : null;
}

/**
 * A parada mais perto de onde o dedo largou. A de abertura só conta para quem ainda está nela: um
 * arrasto curto volta para o lugar, e quem veio de outra semana para na segunda-feira.
 */
export function maisProxima(tira: Tira, parada: Parada, dia: number): Parada {
  const daSemana = Math.round((dia - tira.antes) / DIAS_DA_SEMANA);
  const semana = Math.min(Math.max(daSemana, 0), tira.quantas - 1);
  if (parada !== 'hoje' && tira.quantas > 0) return semana;
  const ateASemana = Math.abs(dia - inicioDa(tira, semana));
  return tira.quantas === 0 || Math.abs(dia - inicioDa(tira, 'hoje')) <= ateASemana
    ? 'hoje'
    : semana;
}

/** O dia da tira está à vista na parada. */
export function aVista(tira: Tira, parada: Parada, dia: number): boolean {
  const inicio = inicioDa(tira, parada);
  return dia >= inicio && dia < inicio + DIAS_DA_SEMANA;
}

export const hojeAVista = (tira: Tira, parada: Parada): boolean =>
  aVista(tira, parada, tira.antes + tira.hoje);

/** As semanas em volta de uma, para montar só o que está à vista e o que o dedo alcança. */
export function emVolta({ quantas }: Tira, semana: number): number[] {
  // Duas para a frente: na abertura, a tela mostra o fim de uma semana e o começo da outra.
  return [semana - 1, semana, semana + 1, semana + 2].filter((i) => i >= 0 && i < quantas);
}
