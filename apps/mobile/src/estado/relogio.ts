// O relógio do aparelho, num lugar só. O motor nunca lê a hora: recebe um contexto com o dia e o
// instante, e os testes trocam o relógio por um parado.
import type { Contexto } from '@app-corrida/rules-engine';

export interface Relogio {
  agora(): Date;
}

export const relogioDoAparelho: Relogio = { agora: () => new Date() };

const dois = (valor: number) => String(Math.trunc(Math.abs(valor))).padStart(2, '0');

/**
 * O dia e a hora do aparelho. O instante guarda a hora local com o deslocamento do fuso
 * ("2026-12-22T07:42:10-03:00"): continua sendo um momento exato, e mostra a hora que a pessoa viu.
 */
export function contextoDe(data: Date): Contexto {
  const hoje = `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
  const hora = `${dois(data.getHours())}:${dois(data.getMinutes())}:${dois(data.getSeconds())}`;
  const deslocamento = -data.getTimezoneOffset();
  const fuso = `${deslocamento < 0 ? '-' : '+'}${dois(deslocamento / 60)}:${dois(deslocamento % 60)}`;
  return { hoje, agora: `${hoje}T${hora}${fuso}` };
}

/** Quanto falta para o dia virar no aparelho. Conta certo no dia em que o horário de verão muda. */
export function msAteAMeiaNoite(data: Date): number {
  const meiaNoite = new Date(data.getFullYear(), data.getMonth(), data.getDate() + 1);
  return meiaNoite.getTime() - data.getTime();
}
