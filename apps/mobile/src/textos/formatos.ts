// Números e medidas como a interface escreve (2-ux.md, "Nomes e formatos"). Número e unidade nunca
// se separam na quebra de linha: entre eles vai sempre um espaço inseparável.
import type { FaixaDePace } from '@app-corrida/rules-engine';

export const NBSP = '\u00A0';

const doisDigitos = (valor: number) => String(valor).padStart(2, '0');

/** Vírgula decimal, sem zero sobrando: 8.5 vira "8,5", e 8, "8". */
export function numero(valor: number, casas = 2): string {
  return String(Number(valor.toFixed(casas))).replace('.', ',');
}

export function distancia(km: number): string {
  return `${numero(km)}${NBSP}km`;
}

/** Com artigo: "os 10 km", "o 1 km". */
export function osKm(km: number): string {
  return `${km < 2 ? 'o' : 'os'} ${distancia(km)}`;
}

/** Repetição e trote abaixo de 1 km vão em metros: "800 m". */
export function distanciaDeRepeticao(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}${NBSP}m` : distancia(km);
}

/** Segundos por km: 341 vira "5:41". */
export function pace(segundosPorKm: number): string {
  const inteiros = Math.round(segundosPorKm);
  return `${Math.floor(inteiros / 60)}:${doisDigitos(inteiros % 60)}`;
}

/** "6:45 a 7:35/km" ou, no ritmo da meta, "5:41/km". */
export function faixaDePace({ rapido, lento }: FaixaDePace): string {
  return rapido === lento ? `${pace(rapido)}/km` : `${pace(rapido)} a ${pace(lento)}/km`;
}

/** Tempo de prova: "56:50" ou "1:45:30". */
export function tempo(segundos: number): string {
  const inteiros = Math.round(segundos);
  const horas = Math.floor(inteiros / 3600);
  const minutos = Math.floor((inteiros % 3600) / 60);
  const resto = doisDigitos(inteiros % 60);
  return horas > 0 ? `${horas}:${doisDigitos(minutos)}:${resto}` : `${minutos}:${resto}`;
}

/** Duração exata da corrida e caminhada, em minutos inteiros: 34,5 vira 35. */
export function minutosInteiros(minutos: number): number {
  return Math.floor(minutos + 0.5);
}

export function minutos(valor: number): string {
  return `${minutosInteiros(valor)}${NBSP}min`;
}

/** Trecho da corrida e caminhada: "2 min" ou "1 min 30". */
export function minutosDoTrecho(valor: number): string {
  const inteiros = Math.floor(valor);
  const segundos = Math.round((valor - inteiros) * 60);
  return `${inteiros}${NBSP}min${segundos > 0 ? `${NBSP}${segundos}` : ''}`;
}

const PASSO_DA_ESTIMATIVA_MIN = 5;

/** "cerca de 50 min", "cerca de 1 h 20 min": de 5 em 5, porque é estimativa. */
export function duracaoEstimada(minutosEstimados: number): string {
  const passos = Math.max(1, Math.floor(minutosEstimados / PASSO_DA_ESTIMATIVA_MIN + 0.5));
  const total = passos * PASSO_DA_ESTIMATIVA_MIN;
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  const partes = [horas > 0 && `${horas}${NBSP}h`, resto > 0 && `${resto}${NBSP}min`];
  return `cerca de ${partes.filter(Boolean).join(NBSP)}`;
}

/** Distância estimada da corrida e caminhada, de 0,5 em 0,5 km. */
export function distanciaEstimada(km: number): string {
  return `cerca de ${distancia(Math.max(0.5, Math.floor(km * 2 + 0.5) / 2))}`;
}

/** Quantidade com o substantivo certo: "1 corrida", "2 corridas", "0 corridas". */
export function contar(quantos: number, singular: string, plural = `${singular}s`): string {
  return `${numero(quantos)}${NBSP}${quantos === 1 ? singular : plural}`;
}

export const vezes = (quantas: number) => contar(quantas, 'vez', 'vezes');

/** "a", "a e b", "a, b e c". */
export function lista(itens: readonly string[]): string {
  if (itens.length < 2) return itens.join('');
  return `${itens.slice(0, -1).join(', ')} e ${itens.at(-1)}`;
}

export function maiuscula(texto: string): string {
  return texto.charAt(0).toLocaleUpperCase('pt-BR') + texto.slice(1);
}

export function minuscula(texto: string): string {
  return texto.charAt(0).toLocaleLowerCase('pt-BR') + texto.slice(1);
}
