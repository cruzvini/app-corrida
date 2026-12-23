// As respostas em edição, que somem ao sair, e a confirmação da prévia.
import type { Previa } from '@app-corrida/rules-engine';
import { useEffect, useState } from 'react';

import { anunciar, vibrar } from '../../componentes';
import { montarConfirmacao, useAcoes, useRetrato, type Edicao } from '../../estado';
import { NAO_SALVOU, O_DIA_VIROU, textoDaRecusa } from '../../textos';
import type { Aviso } from './avisos';

/** Nula só no primeiro desenho de quem chegou direto pelo endereço, na web. */
export function useEdicaoEmCurso(): Edicao | null {
  const { edicao } = useRetrato();
  const { comecarEdicao, descartarEdicao } = useAcoes();
  // Confirmar encerra a edição antes de a tela sair: até lá, ela continua desenhada.
  const [ultima, setUltima] = useState(edicao);
  if (edicao && edicao !== ultima) setUltima(edicao);
  const falta = ultima === null;
  useEffect(() => {
    if (falta) comecarEdicao();
  }, [falta, comecarEdicao]);
  useEffect(() => descartarEdicao, [descartarEdicao]);
  return ultima;
}

type Ligacoes = {
  /** O dia virou ou o plano mudou: a conta se refaz e aparece de novo. */
  refazer: () => void | Promise<void>;
  avisar: (aviso: Aviso) => void;
  /** A mudança valeu e está salva. */
  sair: () => void;
};

/** Só sai da prévia se salvou: senão, o plano é o de antes, e a prévia diz. */
export function useConfirmarPrevia({ refazer, avisar, sair }: Ligacoes) {
  const { aplicarESalvar, lerRetrato } = useAcoes();
  const [salvando, setSalvando] = useState(false);
  const confirmar = async (previa: Previa): Promise<void> => {
    if (salvando) return;
    setSalvando(true);
    const resposta = await aplicarESalvar(previa);
    setSalvando(false);
    if (resposta.ok) {
      vibrar.sucesso();
      const agora = lerRetrato();
      const confirmacao = montarConfirmacao(agora.estado, agora.contexto, resposta.valor);
      if (confirmacao) anunciar(confirmacao.texto);
      sair();
    } else if (resposta.erro === 'gravacao') {
      anunciar(NAO_SALVOU);
      avisar({ tipo: 'naoSalvou' });
    } else if (resposta.erro === 'previaVencida') {
      await refazer();
      avisar({ tipo: 'recado', texto: O_DIA_VIROU });
    } else if (resposta.erro !== 'repetido') {
      avisar({ tipo: 'recado', texto: textoDaRecusa(resposta.erro) });
    }
  };
  return { salvando, confirmar };
}
