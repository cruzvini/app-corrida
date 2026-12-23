// "Desfazer" com o diálogo dele. O botão fica onde a tela quiser; o diálogo vai no fim da tela.
import { useState, type ReactNode } from 'react';

import { anunciar, vibrar } from '../../componentes';
import { useAcoes } from '../../estado';
import { textoDaRecusa } from '../../textos';
import { DialogoDoApp } from './DialogoDoApp';

export function useDesfazer(aoRecusar?: (texto: string) => void): {
  readonly pedir: () => void;
  readonly dialogo: ReactNode;
} {
  const { desfazer } = useAcoes();
  const [aberto, setAberto] = useState(false);
  const confirmar = () => {
    setAberto(false);
    const resposta = desfazer();
    if (resposta.ok) {
      vibrar.sucesso();
      return;
    }
    if (resposta.erro === 'repetido') return;
    const texto = textoDaRecusa(resposta.erro);
    anunciar(texto);
    aoRecusar?.(texto);
  };
  return {
    pedir: () => setAberto(true),
    dialogo: (
      <DialogoDoApp
        qual="desfazer"
        aberto={aberto}
        aoCancelar={() => setAberto(false)}
        aoConfirmar={confirmar}
      />
    ),
  };
}
