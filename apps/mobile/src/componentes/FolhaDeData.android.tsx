// O diálogo do sistema já é a folha: tem calendário, confirmar e cancelar.
import { useEffect } from 'react';

import type { PropsDaFolhaDeData } from './FolhaDeData.tipos';
import { abrirDialogoDeData } from './SeletorDeData.android';

export function FolhaDeData({
  aberta,
  aoFechar,
  aoEscolher,
  nota: _,
  ...props
}: PropsDaFolhaDeData) {
  useEffect(() => {
    if (!aberta) return;
    abrirDialogoDeData({
      ...props,
      aoEscolher: (data) => {
        aoEscolher(data);
        aoFechar();
      },
      aoFechar,
    });
    // Abre uma vez por pedido; o diálogo do sistema não acompanha mudança de props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberta]);
  return null;
}
