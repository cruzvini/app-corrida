// Pace, esforço e tempo: RN-10, RN-27, RN-28 e RN-63. Todo pace é em segundos por km.
import { arredondarA, limitar } from './numeros';
import {
  ARREDONDAMENTO_DO_PACE_S,
  EXPOENTE_DE_RIEGEL,
  FAIXAS_DE_PACE,
  FATOR_DO_ESFORCO,
  LIMITES,
  OBJETIVO_FORTE_ATE_KM,
  PACE_ESTIMADO,
} from './parametros';
import type { FaixaDePace, Intensidade, Respostas, TempoRecente } from './tipos';

/** O que o trecho pede. O do objetivo depende da meta e da distância. */
export type Esforco = Intensidade | 'objetivo';

type DadosDePace = Pick<
  Respostas,
  'objetivo' | 'nivel' | 'tempoRecente' | 'metaSegundos' | 'distanciaKm'
>;

const UMA_HORA_S = 3600;

export function paceAceito(segKm: number): boolean {
  return segKm >= LIMITES.paceSegKm.min && segKm <= LIMITES.paceSegKm.max;
}

/** Riegel: tempo que a pessoa faria hoje em outra distância. */
export function tempoPrevisto(
  { distanciaKm, segundos }: TempoRecente,
  naDistancia: number,
): number {
  return segundos * (naDistancia / distanciaKm) ** EXPOENTE_DE_RIEGEL;
}

/** Pace que a pessoa sustentaria por 60 minutos. */
export function paceDeUmaHora({ distanciaKm, segundos }: TempoRecente): number {
  return UMA_HORA_S / (distanciaKm * (UMA_HORA_S / segundos) ** (1 / EXPOENTE_DE_RIEGEL));
}

/** RN-63: correr no limite cabe até 30 km. Acima disso, e em "Completar", é moderado. */
export function intensidadeDo(
  esforco: Esforco,
  { objetivo, distanciaKm }: Pick<Respostas, 'objetivo' | 'distanciaKm'>,
): Intensidade {
  if (esforco !== 'objetivo') return esforco;
  return objetivo === 'melhorarTempo' && (distanciaKm ?? 0) <= OBJETIVO_FORTE_ATE_KM
    ? 'forte'
    : 'moderado';
}

function baseDaFaixa(
  intensidade: Intensidade,
  tempo: TempoRecente,
): { base: number; rapido: number; lento: number } {
  const base = intensidade === 'muitoForte' ? tempoPrevisto(tempo, 5) / 5 : paceDeUmaHora(tempo);
  return { base, ...FAIXAS_DE_PACE[intensidade] };
}

/**
 * Faixa de pace do trecho, ou nulo quando ele é dito em palavras: sem tempo recente ou quando o corte
 * em 2:30 ou 15:00/km não deixa uma faixa (P-08 e P-241). O objetivo usa o pace da meta; sem ela, a
 * faixa do esforço dele. Pace de um número só é sempre o da meta (RN-66).
 */
export function faixaDePace(esforco: Esforco, respostas: DadosDePace): FaixaDePace | null {
  const { tempoRecente, metaSegundos, distanciaKm } = respostas;
  if (tempoRecente === null) return null;
  if (esforco === 'objetivo' && metaSegundos !== null && distanciaKm !== null) {
    const pace = Math.round(metaSegundos / distanciaKm);
    return { rapido: pace, lento: pace };
  }
  return faixaCortada(intensidadeDo(esforco, respostas), tempoRecente);
}

function faixaCortada(intensidade: Intensidade, tempo: TempoRecente): FaixaDePace | null {
  const { base, rapido, lento } = baseDaFaixa(intensidade, tempo);
  const de = arredondarA(base * rapido, ARREDONDAMENTO_DO_PACE_S);
  const ate = arredondarA(base * lento, ARREDONDAMENTO_DO_PACE_S);
  const { min, max } = LIMITES.paceSegKm;
  const cortada = { rapido: limitar(de, min, max), lento: limitar(ate, min, max) };
  return cortada.rapido < cortada.lento ? cortada : null;
}

/** RN-66: com um tempo lento assim, nem o leve tem pace, e o app diz por quê. */
export function leveFicaSemPace(tempoRecente: TempoRecente): boolean {
  return faixaCortada('leve', tempoRecente) === null;
}

/** Pace usado só para estimar duração (RN-28): o meio da faixa ou o do nível. */
export function paceEstimado(esforco: Esforco, respostas: DadosDePace): number {
  const { nivel, tempoRecente, metaSegundos, distanciaKm } = respostas;
  const intensidade = intensidadeDo(esforco, respostas);
  if (tempoRecente === null) return PACE_ESTIMADO[nivel] * FATOR_DO_ESFORCO[intensidade];
  if (esforco === 'objetivo' && metaSegundos !== null && distanciaKm !== null) {
    return metaSegundos / distanciaKm;
  }
  const { base, rapido, lento } = baseDaFaixa(intensidade, tempoRecente);
  return (base * (rapido + lento)) / 2;
}
