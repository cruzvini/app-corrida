// "Editar": abre o passo de uma linha do resumo e volta a ele. Se a mudança pede um dado que ainda
// não existe, os passos que faltam vêm em seguida. Só no setup: "Mudar o plano" não pergunta em
// sequência (ADR 0261).
import type { DataISO, RespostasParciais } from '@app-corrida/rules-engine';
import { useState } from 'react';

import { passosQueFaltam, type Passo } from '../../estado';

interface Percurso {
  /** Como estava antes de abrir: é para onde o voltar leva. */
  readonly antes: RespostasParciais;
  readonly visitados: readonly Passo[];
}

type Props = {
  respostas: RespostasParciais;
  hoje: DataISO;
  trocar: (respostas: RespostasParciais) => void;
  /** O passo mudou; nulo é o resumo. */
  aoMudar?: (passo: Passo | null) => void;
};

export function usePercurso({ respostas, hoje, trocar, aoMudar }: Props) {
  const [percurso, setPercurso] = useState<Percurso | null>(null);
  const ir = (novo: Percurso | null) => {
    setPercurso(novo);
    aoMudar?.(novo?.visitados.at(-1) ?? null);
  };
  return {
    passo: percurso?.visitados.at(-1) ?? null,
    editar: (passo: Passo) => ir({ antes: respostas, visitados: [passo] }),
    /** "Salvar". */
    seguir: () => {
      if (!percurso) return;
      const { antes, visitados } = percurso;
      const proximo = passosQueFaltam(antes, respostas, hoje).find(
        (passo) => !visitados.includes(passo),
      );
      ir(proximo ? { ...percurso, visitados: [...visitados, proximo] } : null);
    },
    /** Sai sem salvar: do primeiro passo, as respostas voltam ao que eram. */
    voltar: () => {
      if (!percurso) return;
      const visitados = percurso.visitados.slice(0, -1);
      if (visitados.length === 0) trocar(percurso.antes);
      ir(visitados.length > 0 ? { ...percurso, visitados } : null);
    },
  };
}
