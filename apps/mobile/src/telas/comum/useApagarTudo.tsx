// "Apagar tudo" com o diálogo dele: no Perfil e na falha ao abrir (RN-51).
import { useState, type ReactNode } from 'react';

import { useAcoes } from '../../estado';
import { ehIPhone } from '../../plataforma';
import { DialogoDoApp } from './DialogoDoApp';

export function useApagarTudo(): { readonly pedir: () => void; readonly dialogo: ReactNode } {
  const { apagarTudo } = useAcoes();
  const [aberto, setAberto] = useState(false);
  return {
    pedir: () => setAberto(true),
    dialogo: (
      <DialogoDoApp
        qual={ehIPhone() ? 'apagarNoIPhone' : 'apagar'}
        aberto={aberto}
        aoCancelar={() => setAberto(false)}
        aoConfirmar={() => {
          setAberto(false);
          void apagarTudo();
        }}
      />
    ),
  };
}
