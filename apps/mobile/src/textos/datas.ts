// Datas como a interface escreve (2-ux.md, "Nomes e formatos").
//
// - Data: "terça, 22 dez". O ano só aparece quando não é o de hoje.
// - Dia em frase: "hoje", "ontem", "amanhã"; até 6 dias de distância, só "quarta".
import { diaDaSemana, diasEntre, type DataISO, type Instante } from '@app-corrida/rules-engine';

import { partesDaData } from './calendario';
import { NBSP } from './formatos';

export const DIAS_DA_SEMANA = [
  'segunda',
  'terça',
  'quarta',
  'quinta',
  'sexta',
  'sábado',
  'domingo',
] as const;
export const DIAS_CURTOS = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'] as const;
export const MESES_CURTOS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

export function nomeDoDia(data: DataISO): string {
  return DIAS_DA_SEMANA[diaDaSemana(data) - 1]!;
}

/** "qua". Na coluna do dia, com maiúscula: `maiuscula(diaCurto(data))`. */
export function diaCurto(data: DataISO): string {
  return DIAS_CURTOS[diaDaSemana(data) - 1]!;
}

export function numeroDoDia(data: DataISO): number {
  return partesDaData(data).dia;
}

/** "14 mar" ou, fora do ano de hoje, "14 mar 2027". */
export function dataCurta(data: DataISO, hoje: DataISO): string {
  const { ano, mes, dia } = partesDaData(data);
  const diaEMes = `${dia}${NBSP}${MESES_CURTOS[mes - 1]}`;
  return ano === partesDaData(hoje).ano ? diaEMes : `${diaEMes}${NBSP}${ano}`;
}

/** "terça, 22 dez". */
export function dataCompleta(data: DataISO, hoje: DataISO): string {
  return `${nomeDoDia(data)}, ${dataCurta(data, hoje)}`;
}

/** "ter, 22 dez", para espaço curto. */
export function dataComDiaCurto(data: DataISO, hoje: DataISO): string {
  return `${diaCurto(data)}, ${dataCurta(data, hoje)}`;
}

const PROXIMOS: Readonly<Record<number, string>> = { [-1]: 'ontem', 0: 'hoje', 1: 'amanhã' };
const DIAS_SO_COM_O_NOME = 6;

/** `{dia}`: "hoje", "quarta" ou "quarta, 6 jan". */
export function diaEmFrase(data: DataISO, hoje: DataISO): string {
  return PROXIMOS[diasEntre(hoje, data)] ?? diaDeOrigem(data, hoje);
}

/**
 * De onde um treino veio: "quarta" ou, a mais de 6 dias, "quarta, 6 jan". Nunca "amanhã": um treino
 * adiantado de amanhã para hoje "veio de quarta" (P-80).
 */
export function diaDeOrigem(data: DataISO, hoje: DataISO): string {
  return Math.abs(diasEntre(hoje, data)) <= DIAS_SO_COM_O_NOME
    ? nomeDoDia(data)
    : dataCompleta(data, hoje);
}

/** `{na sexta}`: "hoje", "na sexta", "no domingo", "na quarta, 6 jan". */
export function noDia(data: DataISO, hoje: DataISO): string {
  const dia = diaEmFrase(data, hoje);
  if (PROXIMOS[diasEntre(hoje, data)]) return dia;
  // Sábado e domingo são masculinos.
  return `${diaDaSemana(data) >= 6 ? 'no' : 'na'} ${dia}`;
}

/** Hoje e amanhã com a data junto: "hoje, 22 dez". Os outros dias, "quarta, 6 jan". */
export function diaComData(data: DataISO, hoje: DataISO): string {
  const distancia = diasEntre(hoje, data);
  const nome = distancia === 0 || distancia === 1 ? PROXIMOS[distancia] : nomeDoDia(data);
  return `${nome}, ${dataCurta(data, hoje)}`;
}

/** Semana: "18 a 24 jan", "28 dez a 3 jan". Sem ano, porque o número da semana já situa. */
export function intervalo(inicio: DataISO, fim: DataISO): string {
  const de = partesDaData(inicio);
  const ate = partesDaData(fim);
  const mes = (parte: typeof de) => MESES_CURTOS[parte.mes - 1];
  const final = `${ate.dia}${NBSP}${mes(ate)}`;
  if (inicio === fim) return final;
  return de.mes === ate.mes && de.ano === ate.ano
    ? `${de.dia}${NBSP}a${NBSP}${final}`
    : `${de.dia}${NBSP}${mes(de)} a ${final}`;
}

/**
 * Quando algo aconteceu: "hoje às 7:42", "ontem às 7:42" ou "segunda, 4 jan às 7:42". O instante
 * é gravado com a hora do aparelho e o deslocamento do fuso, então a hora se lê do próprio texto.
 */
export function quando(instante: Instante, hoje: DataISO): string {
  const data = instante.slice(0, 10);
  const distancia = diasEntre(hoje, data);
  const dia = distancia === 0 || distancia === -1 ? PROXIMOS[distancia]! : dataCompleta(data, hoje);
  const [hora = '0', minuto = '00'] = instante.slice(11, 16).split(':');
  return `${dia} às${NBSP}${Number(hora)}:${minuto}`;
}
