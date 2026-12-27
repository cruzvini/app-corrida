// A sequência de marcar (ADR 0242): o estado muda no toque, e a tela só diz "Feito" quando a linha
// acaba de encher. Todo o resto troca na hora.
import { useCallback, useState } from 'react';

import type { Situacao } from '../tipos';

export function useSituacaoMostrada(id: string, situacao: Situacao) {
  const [tela, setTela] = useState({ id, mostrada: situacao, animar: false });
  // Outro treino não herda a sequência do anterior.
  if (tela.id !== id || (situacao !== 'feito' && tela.mostrada !== situacao)) {
    setTela({ id, mostrada: situacao, animar: false });
  }
  const aoEncher = useCallback(() => setTela({ id, mostrada: 'feito', animar: true }), [id]);
  return { mostrada: tela.mostrada, animar: tela.animar, aoEncher };
}
