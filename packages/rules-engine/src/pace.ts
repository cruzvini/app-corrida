// Pace e tempo: RN-10, RN-27 e RN-28. Todo pace é em segundos por km.
import { arredondarA, limitar } from './numeros';
import {
  ARREDONDAMENTO_DO_PACE_S,
  EXPOENTE_DE_RIEGEL,
  FAIXAS_DE_PACE,
  FATOR_DO_ESFORCO,
  LIMITES,
  PACE_ESTIMADO,
} from './parametros';
import type { FaixaDePace, Intensidade, Respostas, TempoRecente } from './tipos';

/** O que o trecho pede. Vira a intensidade em palavras e, com tempo recente, a faixa de pace. */
export type Esforco = 'leve' | 'moderado' | 'limiar' | 'intervalado' | 'forte' | 'objetivo';

type DadosDePace = Pick<Respostas, 'nivel' | 'tempoRecente' | 'metaSegundos' | 'distanciaKm'>;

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

export function intensidadeDo(esforco: Esforco): Intensidade {
  if (esforco === 'leve') return 'leve';
  return esforco === 'intervalado' || esforco === 'forte' ? 'forte' : 'moderado';
}

function baseDaFaixa(
  esforco: Exclude<Esforco, 'objetivo'>,
  tempo: TempoRecente,
): { base: number; rapido: number; lento: number } {
  if (esforco === 'intervalado') {
    return { base: tempoPrevisto(tempo, 5) / 5, ...FAIXAS_DE_PACE.intervalado };
  }
  // O trecho forte do progressivo usa a faixa do limiar.
  const multiplicador = FAIXAS_DE_PACE[esforco === 'forte' ? 'limiar' : esforco];
  return { base: paceDeUmaHora(tempo), ...multiplicador };
}

/**
 * Faixa de pace do trecho, ou nulo quando ele é dito em palavras: sem tempo recente, sem meta ou
 * com a faixa inteira fora do que o app aceita (P-08).
 */
export function faixaDePace(esforco: Esforco, respostas: DadosDePace): FaixaDePace | null {
  const { tempoRecente, metaSegundos, distanciaKm } = respostas;
  if (tempoRecente === null) return null;
  if (esforco === 'objetivo') {
    if (metaSegundos === null || distanciaKm === null) return null;
    const pace = Math.round(metaSegundos / distanciaKm);
    return { rapido: pace, lento: pace };
  }
  const { base, rapido, lento } = baseDaFaixa(esforco, tempoRecente);
  const de = arredondarA(base * rapido, ARREDONDAMENTO_DO_PACE_S);
  const ate = arredondarA(base * lento, ARREDONDAMENTO_DO_PACE_S);
  const { min, max } = LIMITES.paceSegKm;
  if (de > max || ate < min) return null;
  return { rapido: limitar(de, min, max), lento: limitar(ate, min, max) };
}

const FATOR: Readonly<Record<Esforco, number>> = {
  leve: FATOR_DO_ESFORCO.leve,
  moderado: FATOR_DO_ESFORCO.moderado,
  objetivo: FATOR_DO_ESFORCO.moderado,
  limiar: FATOR_DO_ESFORCO.limiar,
  intervalado: FATOR_DO_ESFORCO.forte,
  forte: FATOR_DO_ESFORCO.forte,
};

/** Pace usado só para estimar duração (RN-28): o meio da faixa ou o do nível. */
export function paceEstimado(esforco: Esforco, respostas: DadosDePace): number {
  const { nivel, tempoRecente, metaSegundos, distanciaKm } = respostas;
  if (tempoRecente === null) return PACE_ESTIMADO[nivel] * FATOR[esforco];
  if (esforco === 'objetivo') {
    if (distanciaKm === null) return paceEstimado('moderado', respostas);
    return (metaSegundos ?? tempoPrevisto(tempoRecente, distanciaKm)) / distanciaKm;
  }
  const { base, rapido, lento } = baseDaFaixa(esforco, tempoRecente);
  return (base * (rapido + lento)) / 2;
}
