// Marcar e desmarcar, com o que acontece em volta: vibração, leitor de tela e o motivo quando não
// vale. Quem usa mostra o recado.
import { useCallback, useState } from 'react';

import { anunciar, vibrar } from '../../componentes';
import { useAcoes, type Resposta } from '../../estado';
import { ANUNCIOS, FEITO_E_DESFEITA, NOME_DA_SITUACAO, textoDaRecusa } from '../../textos';

export function useMarcar() {
  const acoes = useAcoes();
  const [recado, setRecado] = useState<string | null>(null);

  const responder = useCallback(<T>(resposta: Resposta<T>, dizer: (valor: T) => string) => {
    if (resposta.ok) {
      const texto = dizer(resposta.valor);
      anunciar(texto);
      setRecado(texto === FEITO_E_DESFEITA ? texto : null);
    } else if (resposta.erro !== 'repetido') {
      const texto = textoDaRecusa(resposta.erro);
      anunciar(texto);
      setRecado(texto);
    }
  }, []);

  return {
    /** "Feito. A mudança que ele tinha causado foi desfeita." ou por que não deu. */
    recado,
    dizer: setRecado,
    marcar: (id: string) => {
      vibrar.leve();
      responder(acoes.marcarFeito(id), ({ desfez }) =>
        desfez ? FEITO_E_DESFEITA : ANUNCIOS.feito,
      );
    },
    desmarcar: (id: string) => responder(acoes.desmarcar(id), () => ANUNCIOS.desmarcado),
    marcarNaoFeito: (id: string) => responder(acoes.marcarNaoFeito(id), () => ANUNCIOS.naoFeito),
    voltarParaOPlano: (id: string) =>
      responder(acoes.voltarParaOPlano(id), () => NOME_DA_SITUACAO.previsto),
  };
}
