// As partes de uma data AAAA-MM-DD, lidas do próprio texto: com `new Date('2027-01-06')`, ela vira o
// dia anterior no Brasil. As contas entre datas são do motor.
import { diasEntre, segundaDe, type DataISO } from '@app-corrida/rules-engine';

export interface PartesDaData {
  readonly ano: number;
  readonly mes: number;
  readonly dia: number;
}

export function partesDaData(data: DataISO): PartesDaData {
  const [ano = 1970, mes = 1, dia = 1] = data.slice(0, 10).split('-').map(Number);
  return { ano, mes, dia };
}

/** Semanas de segunda a domingo tocadas de um dia ao outro, contando a primeira, mesmo curta. */
export function semanasAte(inicio: DataISO, fim: DataISO): number {
  return diasEntre(segundaDe(inicio), segundaDe(fim)) / 7 + 1;
}
