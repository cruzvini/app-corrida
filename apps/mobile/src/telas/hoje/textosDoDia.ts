// O que cada dia da faixa mostra: a medida e os nomes curtos dos treinos (ADR 0252).
import type { Estado } from '@app-corrida/rules-engine';

import type { DiaDaFaixa } from '../../componentes';
import type { DiaDaTela } from '../../estado';
import { ehCorrida, medidaDoTreino } from '../../textos';
import { NOME_NA_FAIXA } from '../../textos/nomesCurtos';

export function textosDoDia(
  { plano, anteriores }: Estado,
  { dia, hoje, medida, treinos: ids }: DiaDaTela,
): Required<Pick<DiaDaFaixa, 'dia' | 'medida' | 'nomes'>> {
  const treinos = [...(plano ? [plano] : []), ...anteriores]
    .flatMap(({ semanas }) => semanas)
    .flatMap((semana) => semana.treinos ?? [])
    .filter(({ id }) => ids.includes(id))
    // A corrida vem primeiro: a medida em cima dos nomes é dela.
    .sort((a, b) => Number(ehCorrida(b.tipo)) - Number(ehCorrida(a.tipo)));
  const semPlano = medida === '';
  return {
    dia: hoje ? 'Hoje' : dia,
    medida: treinos[0] ? medidaDoTreino(treinos[0]) : null,
    nomes:
      treinos.length > 0
        ? treinos.map(({ tipo }) => NOME_NA_FAIXA[tipo])
        : semPlano
          ? []
          : [NOME_NA_FAIXA.descanso],
  };
}
