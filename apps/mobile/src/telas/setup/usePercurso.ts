// "Editar": abre o passo de uma linha do resumo e volta a ele. Se a mudança pede um dado que ainda
// não existe, os passos que faltam vêm em seguida. Serve ao setup e a "Mudar o plano".
import type { DataISO, RespostasParciais } from '@app-corrida/rules-engine';
import { useState } from 'react';

import { passosQueFaltam, type Passo } from '../../estado';

interface Percurso {
  /** Como estava antes de abrir: é para onde o voltar leva. */
  readonly antes: RespostasParciais;
  readonly visitados: readonly Passo[];
  /** A edição começou por este passo, sem passar pelo resumo: voltar é sair. */
  readonly deEntrada?: boolean;
}

type Props = {
  respostas: RespostasParciais;
  hoje: DataISO;
  trocar: (respostas: RespostasParciais) => void;
  /** O passo mudou; nulo é o resumo. */
  aoMudar?: (passo: Passo | null) => void;
  /** Abre direto neste passo, e não no resumo. */
  entrada?: Passo | null;
};

export function usePercurso({ respostas, hoje, trocar, aoMudar, entrada = null }: Props) {
  const [percurso, setPercurso] = useState<Percurso | null>(
    () => entrada && { antes: respostas, visitados: [entrada], deEntrada: true },
  );
  const ir = (novo: Percurso | null) => {
    setPercurso(novo);
    aoMudar?.(novo?.visitados.at(-1) ?? null);
  };
  return {
    passo: percurso?.visitados.at(-1) ?? null,
    /** Está no passo de entrada, e nada foi salvo ainda. */
    naEntrada: percurso?.deEntrada === true && percurso.visitados.length === 1,
    /** Veio em seguida de outro passo, que passou a precisar deste. */
    emSeguida: (percurso?.visitados.length ?? 0) > 1,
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
