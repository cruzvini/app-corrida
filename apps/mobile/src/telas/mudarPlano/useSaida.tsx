import { usePreventRemove } from 'expo-router';
import { useEffect, useState } from 'react';

import { DialogoDoApp } from '../comum/DialogoDoApp';

/**
 * Sair pelo voltar da tela, pelo gesto do iPhone ou pelo botão do Android: primeiro volta um passo;
 * depois, se algo mudou, pergunta antes de descartar. `mudou` pode contar o que ainda está pela metade: quem
 * decide é `temOQueDescartar`.
 */
export function useSaida({
  temPassos,
  mudou,
  temOQueDescartar,
  voltarUmPasso,
  sair,
}: {
  temPassos: boolean;
  mudou: boolean;
  temOQueDescartar: () => boolean;
  voltarUmPasso: () => void;
  sair: () => void;
}) {
  const [aberto, setAberto] = useState(false);
  /** O que fazer depois que a tela deixar de segurar a saída. */
  const [depois, setDepois] = useState<{ readonly ir: () => void } | null>(null);
  usePreventRemove(depois === null && (temPassos || mudou), () => {
    if (temPassos) voltarUmPasso();
    else if (temOQueDescartar()) setAberto(true);
    else setDepois({ ir: sair });
  });
  useEffect(() => depois?.ir(), [depois]);
  return {
    perguntar: () => {
      if (temPassos) voltarUmPasso();
      else if (!mudou) sair();
      else if (temOQueDescartar()) setAberto(true);
      else setDepois({ ir: sair });
    },
    liberar: (ir: () => void) => setDepois({ ir }),
    dialogo: (
      <DialogoDoApp
        qual="descartar"
        aberto={aberto}
        aoCancelar={() => setAberto(false)}
        aoConfirmar={() => {
          setAberto(false);
          setDepois({ ir: sair });
        }}
      />
    ),
  };
}
