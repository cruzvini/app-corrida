// O resumo: tudo o que foi respondido, os pontos de atenção e "Montar meu plano" (RN-12 e RN-13).
import { useEffect, useState } from 'react';

import {
  anunciar,
  BlocoDeAviso,
  Botao,
  Margem,
  NavegacaoDoTopo,
  Rodape,
  Tela,
  Texto,
} from '../../componentes';
import type { Passo, Resumo } from '../../estado';
import { BOTOES, FALHA_AO_MONTAR, RESUMO } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { LinhasDoResumo } from './LinhasDoResumo';

/** Antes disto, a troca de texto do botão só piscaria. */
const DEMORA_MS = 400;

export function useDemora(acontecendo: boolean): boolean {
  const [demorou, setDemorou] = useState(false);
  useEffect(() => {
    if (!acontecendo) return;
    const espera = setTimeout(() => setDemorou(true), DEMORA_MS);
    return () => {
      clearTimeout(espera);
      setDemorou(false);
    };
  }, [acontecendo]);
  return demorou;
}

type Props = {
  resumo: Resumo;
  montando: boolean;
  falhou: boolean;
  aoVoltar: () => void;
  aoEditar: (passo: Passo) => void;
  aoMontar: () => void;
};

export function ResumoDoSetup({ resumo, montando, falhou, aoVoltar, aoEditar, aoMontar }: Props) {
  const demorou = useDemora(montando);
  useEffect(() => {
    if (falhou) anunciar(FALHA_AO_MONTAR.titulo);
  }, [falhou]);
  return (
    <Tela
      testID="passo-resumo"
      topo={
        <>
          <NavegacaoDoTopo voltar={{ rotulo: BOTOES.voltar, aoTocar: aoVoltar }} />
          <AvisoDeErro />
        </>
      }
      rodape={
        <Rodape>
          {falhou && <BlocoDeAviso risco {...FALHA_AO_MONTAR} testID="falha-ao-montar" />}
          <Texto estilo="legenda" cor="textoSecundario">
            {RESUMO.aviso}
          </Texto>
          <Botao
            testID="montar"
            rotulo={demorou ? RESUMO.montando : falhou ? FALHA_AO_MONTAR.botao : RESUMO.montar}
            ocupado={montando}
            aoTocar={aoMontar}
          />
        </Rodape>
      }
    >
      <Margem style={{ paddingVertical: 14 }}>
        <Texto estilo="titulo" cabecalho>
          {RESUMO.titulo}
        </Texto>
      </Margem>
      <LinhasDoResumo resumo={resumo} aoEditar={aoEditar} />
    </Tela>
  );
}
