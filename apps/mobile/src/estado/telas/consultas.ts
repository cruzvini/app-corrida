// Perguntas ao estado que mais de uma tela faz.
import {
  diasEntre,
  semanaDoDia,
  volumeDaSemanaDoDia,
  type DataISO,
  type Estado,
  type Plano,
  type Treino,
} from '@app-corrida/rules-engine';

import { ehCorrida, type ContaDaSemana } from '../../textos';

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
  const etapa = estado.plano && semanaDoDia(estado.plano, data)?.etapa;
  return { ...volumeDaSemanaDoDia(estado, data), porTempo: (etapa ?? null) !== null };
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

/** Corrida primeiro; não feito por último, porque deixou de valer. */
export function emOrdemDeTela(treinos: readonly Treino[]): Treino[] {
  const peso = ({ situacao, tipo }: Treino) =>
    (situacao === 'naoFeito' ? 2 : 0) + (ehCorrida(tipo) ? 0 : 1);
  return [...treinos].sort((a, b) => peso(a) - peso(b));
}
