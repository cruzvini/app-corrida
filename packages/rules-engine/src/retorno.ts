// O caminho de volta de uma mudança (RN-47, ADR 0245): guarda o trecho do plano que ela tocou e o
// devolve sem perder as marcações feitas depois.
import { iguais, treinosDoPlano } from './treinos';
import type { DataISO, Estado, Mudanca, Plano, PontoDeRetorno, Treino } from './tipos';

/** Semanas do começo que ficaram iguais. */
function semanasIguais(antes: Plano, depois: Plano): number {
  const diferente = antes.semanas.findIndex((semana, i) => !iguais(semana, depois.semanas[i]));
  return diferente < 0 ? antes.semanas.length : diferente;
}

/**
 * Guarda o plano de antes, menos as semanas que não mudaram: elas continuam no plano ou, num plano
 * novo, no trecho anterior. `noMaximo` guarda também as iguais a partir dali.
 */
export function pontoDeRetorno(
  mudancaId: string,
  { plano, emCurso }: Pick<Estado, 'plano' | 'emCurso'>,
  onde: Plano | null,
  noMaximo = Infinity,
): PontoDeRetorno {
  const antes = plano!;
  const iguaisNoComeco = onde?.id === antes.id ? semanasIguais(antes, onde) : 0;
  const semanasIntactas = Math.max(0, Math.min(iguaisNoComeco, noMaximo));
  return {
    mudancaId,
    semanasIntactas,
    plano: { ...antes, semanas: antes.semanas.slice(semanasIntactas) },
    emCurso,
  };
}

/** O plano de antes, com `escolher` decidindo entre o treino guardado e o de agora. */
export function restaurar(
  { plano, anteriores }: Estado,
  { plano: guardado, semanasIntactas }: PontoDeRetorno,
  escolher: (guardado: Treino, atual: Treino) => Treino,
): Plano {
  const origem =
    plano?.id === guardado.id ? plano : anteriores.find(({ id }) => id === guardado.id);
  const atuais = new Map(
    (origem ? treinosDoPlano(origem) : []).map((treino) => [treino.id, treino]),
  );
  return {
    ...guardado,
    semanas: [
      ...(origem?.semanas.slice(0, semanasIntactas) ?? []),
      ...guardado.semanas.map((semana) => ({
        ...semana,
        treinos:
          semana.treinos?.map((treino) => {
            const atual = atuais.get(treino.id);
            return atual ? escolher(treino, atual) : treino;
          }) ?? null,
      })),
    ],
  };
}

/** Desfazer mantém a marcação dos treinos que a mudança não tocou, e o passado fica como está. */
export function mantendoMarcacoes(
  mudanca: Mudanca,
  hoje: DataISO,
): (g: Treino, a: Treino) => Treino {
  const mexidos = new Set([...mudanca.treinos, mudanca.naoFeito]);
  return (guardado, atual) => {
    if (mexidos.has(guardado.id)) return guardado;
    return atual.data < hoje ? atual : { ...guardado, situacao: atual.situacao };
  };
}
