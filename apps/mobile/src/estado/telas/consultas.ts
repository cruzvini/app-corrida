// Perguntas ao estado que mais de uma tela faz.
import {
  detalharSemana,
  diasEntre,
  longaoDaSemana,
  planoConcluido,
  semanaDoDia,
  temSemanaSemTreinos,
  volumeDaSemana,
  volumeDaSemanaDoDia,
  type Contexto,
  type DataISO,
  type Estado,
  type Plano,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import {
  ehCorrida,
  previstoDaSemana,
  type ContaDaSemana,
  type TreinosPorTempo,
} from '../../textos';

/** Do dia seguinte ao objetivo em diante: o plano só se vê, e não se muda (RN-80). */
export const planoTerminou = ({ plano }: Estado, { hoje }: Contexto): boolean =>
  plano !== null && planoConcluido(plano, hoje);

export interface TreinoDoPlano {
  readonly treino: Treino;
  readonly plano: Plano;
}

/** Procura no plano atual e nos trechos anteriores. */
export function acharTreino({ plano, anteriores }: Estado, id: string): TreinoDoPlano | null {
  for (const candidato of [...(plano ? [plano] : []), ...anteriores]) {
    for (const { treinos } of candidato.semanas) {
      const treino = treinos?.find((outro) => outro.id === id);
      if (treino) return { treino, plano: candidato };
    }
  }
  return null;
}

/** O que foi feito e o que falta na semana do calendário, com o trecho do plano anterior. */
export function contaDaSemanaDoDia(estado: Estado, data: DataISO): ContaDaSemana {
  return { ...volumeDaSemanaDoDia(estado, data), porTempo: caminhaNaSemana(estado, data) };
}

/** O que foi feito e o que falta numa semana do plano. */
export const contaDaSemana = (semana: Semana): ContaDaSemana => ({
  ...volumeDaSemana(semana),
  porTempo: semana.etapa !== null,
});

/**
 * A duração dos treinos da semana de corrida e caminhada, com o objetivo à parte; nulo na corrida
 * contínua. Semana ainda sem dias é detalhada só para saber isso: quem conhece as etapas é o motor.
 */
export function treinosPorTempo(
  { semanas, respostas, id }: Plano,
  semana: Semana,
): TreinosPorTempo | null {
  if (semana.etapa === null) return null;
  const { treinos } = semana.treinos ? semana : detalharSemana(semana, semanas, respostas, id);
  const porTempo = treinos?.find(({ tipo }) => tipo === 'corridaECaminhada');
  return {
    minutos: porTempo?.duracaoMin ?? null,
    objetivoKm: treinos?.find(({ tipo }) => tipo === 'objetivo')?.distanciaKm ?? null,
  };
}

/** "25 km, longão de 9 km", com o longão que está na semana (RN-116). O plano é o da semana. */
export const previstoEmTexto = (plano: Plano, semana: Semana): string =>
  previstoDaSemana(
    semana,
    contaDaSemana(semana),
    treinosPorTempo(plano, semana),
    longaoDaSemana(plano, semana),
  );

/** `pausaDeHoje`: quanto a parada pesou no plano (RN-40). */
export const FAIXA_DA_PAUSA = { semTreinoForte: 1, longaoMenor: 2, parada: 3 } as const;

/** A semana do dia é de corrida e caminhada. */
export function caminhaNaSemana({ plano }: Estado, data: DataISO): boolean {
  return plano !== null && (semanaDoDia(plano, data)?.etapa ?? null) !== null;
}

/** O plano está na corrida e caminhada, que não tem pace. Antes do início, vale a primeira semana. */
export function caminhaAgora(estado: Estado, hoje: DataISO): boolean {
  const { inicio } = estado.plano?.respostas ?? { inicio: hoje };
  return caminhaNaSemana(estado, hoje < inicio ? inicio : hoje);
}

/** Desde a última corrida marcada como feita ou, sem nenhuma, desde o início do plano (P-03). */
export function diasDesdeAUltimaCorrida(
  { plano, anteriores }: Estado,
  hoje: DataISO,
): number | null {
  if (!plano) return null;
  const ultima = [...anteriores, plano]
    .flatMap(({ semanas }) => semanas.flatMap(({ treinos }) => treinos ?? []))
    .filter(({ tipo, situacao, data }) => ehCorrida(tipo) && situacao === 'feito' && data <= hoje)
    .reduce((maior, { data }) => (data > maior ? data : maior), plano.respostas.inicio);
  return diasEntre(ultima, hoje);
}

/**
 * "Corri e não marquei": as semanas paradas têm treinos para marcar. Se alguma passou com o app
 * fechado, sem treinos, o caminho é informar a corrida mais longa (RN-40).
 */
export function temOQueMarcar(estado: Estado, hoje: DataISO): boolean {
  return !temSemanaSemTreinos(estado, hoje);
}

/** Corrida primeiro; não feito por último, porque deixou de valer. */
export function emOrdemDeTela(treinos: readonly Treino[]): Treino[] {
  const peso = ({ situacao, tipo }: Treino) =>
    (situacao === 'naoFeito' ? 2 : 0) + (ehCorrida(tipo) ? 0 : 1);
  return [...treinos].sort((a, b) => peso(a) - peso(b));
}
