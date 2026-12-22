// O que acabou de acontecer, no alto da tela: a mudança confirmada, com "Desfazer" (UX-10), ou o
// recado de uma marcação.
import { useMemo } from 'react';

import { BlocoDeAviso } from '../../componentes';
import { montarConfirmacao, useRetrato } from '../../estado';
import { BOTOES } from '../../textos';

export function useConfirmacao() {
  const { estado, contexto, confirmacao } = useRetrato();
  return useMemo(
    () => montarConfirmacao(estado, contexto, confirmacao),
    [estado, contexto, confirmacao],
  );
}

type Props = {
  confirmacao: ReturnType<typeof useConfirmacao>;
  recado: string | null;
  aoDesfazer: () => void;
};

export function AvisoNoTopo({ confirmacao, recado, aoDesfazer }: Props) {
  if (confirmacao) {
    return (
      <BlocoDeAviso
        testID="confirmacao"
        texto={confirmacao.texto}
        acoes={confirmacao.podeDesfazer ? [{ rotulo: BOTOES.desfazer, aoTocar: aoDesfazer }] : []}
      />
    );
  }
  return recado ? <BlocoDeAviso testID="recado" texto={recado} /> : null;
}
