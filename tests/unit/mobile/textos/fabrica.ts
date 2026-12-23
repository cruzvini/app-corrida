// Dados de exemplo para os textos: treinos e semanas soltos, sem passar pelo motor.
import type { Bloco, Recuperacao, ResumoDoTreino, Semana, Treino } from '@app-corrida/rules-engine';

export const NB = '\u00A0';

/** Escreve o esperado com espaço comum e compara sem se importar com o espaço inseparável. */
export const comum = (texto: string | null | undefined) => (texto ?? '').replaceAll(NB, ' ');

export const bloco = (mudancas: Partial<Bloco>): Bloco => ({
  papel: 'corrida',
  vezes: 1,
  distanciaKm: null,
  duracaoMin: null,
  intensidade: 'leve',
  zona: null,
  pace: null,
  recuperacao: null,
  ...mudancas,
});

export const trote = (distanciaKm: number, vezes: number): Recuperacao => ({
  tipo: 'trote',
  vezes,
  distanciaKm,
  duracaoMin: null,
  intensidade: 'leve',
  zona: null,
  pace: null,
});

export const treino = (mudancas: Partial<Treino> = {}): Treino => ({
  id: 't1',
  tipo: 'leve',
  data: '2027-01-06',
  distanciaKm: 5,
  duracaoMin: 35,
  etapa: null,
  blocos: [bloco({ distanciaKm: 5 })],
  situacao: 'previsto',
  antes: null,
  passouPara: null,
  ...mudancas,
});

export const resumo = (
  tipo: ResumoDoTreino['tipo'],
  distanciaKm: number | null = null,
  duracaoMin: number | null = null,
): ResumoDoTreino => ({ id: tipo, tipo, distanciaKm, duracaoMin });

export const semana = (mudancas: Partial<Semana> = {}): Semana => ({
  numero: 3,
  inicio: '2027-01-18',
  fim: '2027-01-24',
  tipo: 'carga',
  fase: 'base',
  etapa: null,
  longaoKm: 8.5,
  leveKm: 5.5,
  corridas: 4,
  volumeKm: 25,
  treinos: null,
  replanejada: false,
  maisLeve: false,
  retomada: false,
  limiteRecusadoKm: null,
  ...mudancas,
});
