// Arredondamentos das regras. Somas de blocos usam metros inteiros, para a conta fechar.
import { PASSO_KM } from './parametros';

/** Folga contra o erro de ponto flutuante: 0,7 × 5 dá 3,4999999999999996. */
const FOLGA = 1e-9;

/** Ao inteiro mais próximo, meio para cima. */
export function arredondar(valor: number): number {
  return Math.floor(valor + 0.5 + FOLGA);
}

export function paraBaixo(valor: number): number {
  return Math.floor(valor + FOLGA);
}

export function arredondarA(valor: number, passo: number): number {
  return arredondar(valor / passo) * passo;
}

/** Ao passo de 0,5 km mais próximo: cálculo da corrida leve e do pico. */
export function kmMaisProximo(km: number): number {
  return arredondarA(km, PASSO_KM);
}

/** Ao passo de 0,5 km de baixo: toda redução e todo limite. */
export function kmParaBaixo(km: number): number {
  return paraBaixo(km / PASSO_KM) * PASSO_KM;
}

export function limitar(valor: number, min: number, max: number): number {
  return Math.min(Math.max(valor, min), max);
}

export function metros(km: number): number {
  return Math.round(km * 1000);
}

export function km(metros: number): number {
  return metros / 1000;
}

/** Soma de distâncias sem sobra de ponto flutuante. */
export function somarKm(distancias: Iterable<number | null>): number {
  let total = 0;
  for (const distancia of distancias) total += metros(distancia ?? 0);
  return km(total);
}
