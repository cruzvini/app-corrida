// Contas com datas AAAA-MM-DD, em dias inteiros de UTC. Nada aqui lê o relógio nem o fuso do
// aparelho: com `new Date('2027-01-06')`, a data vira o dia anterior no Brasil.
import type { DataISO } from '@app-corrida/rules-engine';

const MS_POR_DIA = 86_400_000;

export interface PartesDaData {
  readonly ano: number;
  readonly mes: number;
  readonly dia: number;
}

export function partesDaData(data: DataISO): PartesDaData {
  const [ano = 1970, mes = 1, dia = 1] = data.slice(0, 10).split('-').map(Number);
  return { ano, mes, dia };
}

function emDias(data: DataISO): number {
  const { ano, mes, dia } = partesDaData(data);
  return Date.UTC(ano, mes - 1, dia) / MS_POR_DIA;
}

export function somarDias(data: DataISO, dias: number): DataISO {
  return new Date((emDias(data) + dias) * MS_POR_DIA).toISOString().slice(0, 10);
}

/** Positivo quando `ate` vem depois. */
export function diasEntre(de: DataISO, ate: DataISO): number {
  return emDias(ate) - emDias(de);
}

/** 0 = segunda, 6 = domingo. */
export function indiceDoDia(data: DataISO): number {
  // 1970-01-01 foi quinta-feira.
  return (((emDias(data) + 3) % 7) + 7) % 7;
}

export function segundaDe(data: DataISO): DataISO {
  return somarDias(data, -indiceDoDia(data));
}

export function domingoDe(data: DataISO): DataISO {
  return somarDias(data, 6 - indiceDoDia(data));
}

/** Do primeiro ao último, inclusive. Vazio se o último vem antes. */
export function diasDe(primeiro: DataISO, ultimo: DataISO): DataISO[] {
  const total = Math.max(0, diasEntre(primeiro, ultimo) + 1);
  return Array.from({ length: total }, (_, i) => somarDias(primeiro, i));
}

/** Semanas de segunda a domingo tocadas de um dia ao outro, contando a primeira, mesmo curta. */
export function semanasAte(inicio: DataISO, fim: DataISO): number {
  return diasEntre(segundaDe(inicio), segundaDe(fim)) / 7 + 1;
}
