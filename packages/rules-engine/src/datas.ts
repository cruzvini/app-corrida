// Datas como texto AAAA-MM-DD, com aritmética em dias inteiros de UTC. Nenhuma função lê o relógio
// nem o fuso do aparelho, então horário de verão não muda conta nenhuma.
import type { DataISO } from './tipos';

const MS_POR_DIA = 86_400_000;
const FORMATO = /^[1-9]\d{3}-\d{2}-\d{2}$/;

function paraDias(data: DataISO): number {
  const ano = Number(data.slice(0, 4));
  return Date.UTC(ano, Number(data.slice(5, 7)) - 1, Number(data.slice(8, 10))) / MS_POR_DIA;
}

function deDias(dias: number): DataISO {
  const data = new Date(dias * MS_POR_DIA);
  const mes = data.getUTCMonth() + 1;
  const dia = data.getUTCDate();
  return `${data.getUTCFullYear()}-${mes < 10 ? '0' : ''}${mes}-${dia < 10 ? '0' : ''}${dia}`;
}

/** Aceita só data que existe: 2027-02-30 não passa. */
export function dataValida(valor: unknown): valor is DataISO {
  return typeof valor === 'string' && FORMATO.test(valor) && deDias(paraDias(valor)) === valor;
}

export function somarDias(data: DataISO, dias: number): DataISO {
  return deDias(paraDias(data) + dias);
}

/** Dias de `de` até `ate`: positivo quando `ate` vem depois. */
export function diasEntre(de: DataISO, ate: DataISO): number {
  return paraDias(ate) - paraDias(de);
}

/** 1 = segunda, 7 = domingo. */
export function diaDaSemana(data: DataISO): number {
  // 1970-01-01 foi quinta-feira.
  return ((((paraDias(data) + 3) % 7) + 7) % 7) + 1;
}

export function segundaDe(data: DataISO): DataISO {
  return somarDias(data, 1 - diaDaSemana(data));
}

export function domingoDe(data: DataISO): DataISO {
  return somarDias(data, 7 - diaDaSemana(data));
}

/** Do primeiro ao último, inclusive. */
export function diasDe(primeiro: DataISO, ultimo: DataISO): DataISO[] {
  const total = diasEntre(primeiro, ultimo) + 1;
  return Array.from({ length: Math.max(0, total) }, (_, i) => somarDias(primeiro, i));
}

export function menorData(a: DataISO, b: DataISO): DataISO {
  return a < b ? a : b;
}

export function maiorData(a: DataISO, b: DataISO): DataISO {
  return a > b ? a : b;
}
