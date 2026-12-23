// "O que muda": o antes e o depois do plano inteiro, para confirmar. Serve a "Mudar o plano" e à tela
// do tempo recente (RN-46 e RN-68).
import type { Previa } from '@app-corrida/rules-engine';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import {
  BlocoDeAviso,
  Botao,
  Margem,
  NavegacaoDoTopo,
  Rodape,
  Tela,
  Texto,
} from '../../componentes';
import { montarPrevia, useRetrato } from '../../estado';
import { ehIPhone } from '../../plataforma';
import { espaco } from '../../tema';
import { BOTOES, FALHA_AO_MONTAR, MUDAR_O_PLANO } from '../../textos';
import { LinhasDoPlano } from '../comum/LinhasDoPlano';
import { ConteudoDaPrevia } from '../folhas/ConteudoDaPrevia';

/** A falha tem título e texto; os outros avisos são uma frase. */
export type Aviso = { readonly falha: true } | { readonly falha?: false; readonly texto: string };

export function BlocoDoAviso({ aviso }: { aviso: Aviso | null }) {
  if (!aviso) return null;
  return aviso.falha ? (
    <BlocoDeAviso {...FALHA_AO_MONTAR} testID="falha-ao-montar" />
  ) : (
    <BlocoDeAviso texto={aviso.texto} testID="recado" />
  );
}

type PropsDaPrevia = {
  previa: Previa;
  aviso: Aviso | null;
  aoVoltar: () => void;
  aoConfirmar: () => void;
};

/** Para `key`: prévia de outro dia ou de outro plano é outra tela. */
export const chaveDaPrevia = ({ hoje, revisao }: Previa) => `${hoje}-${revisao}`;

export function OQueMuda({ previa, aviso, aoVoltar, aoConfirmar }: PropsDaPrevia) {
  const { estado } = useRetrato();
  // Confirmar muda o plano antes de a tela sair: o texto fica o da prévia.
  const [folha] = useState(() => montarPrevia(estado, previa));
  return (
    <Tela
      testID="tela-o-que-muda"
      topo={<NavegacaoDoTopo voltar={{ rotulo: BOTOES.voltar, aoTocar: aoVoltar }} />}
      rodape={
        <Rodape>
          <BlocoDoAviso aviso={aviso} />
          <Botao rotulo={folha.botao} testID="confirmar" aoTocar={aoConfirmar} />
          <Botao rotulo={BOTOES.cancelar} variante="secundario" aoTocar={aoVoltar} />
        </Rodape>
      }
    >
      <Margem style={estilos.titulo}>
        <Texto estilo="titulo" cabecalho>
          {MUDAR_O_PLANO.oQueMuda}
        </Texto>
        {folha.apoio && (
          <Texto estilo="apoio" cor="textoSecundario">
            {folha.apoio}
          </Texto>
        )}
        {folha.recuperacao && (
          <Texto estilo="apoio" cor="textoSecundario">
            {folha.recuperacao}
          </Texto>
        )}
      </Margem>
      <LinhasDoPlano linhas={folha.linhasDoPlano} />
      <ConteudoDaPrevia folha={folha} />
      {folha.copiaNoRelogio && ehIPhone() && (
        <Margem style={estilos.nota}>
          <Texto estilo="apoio" cor="textoSecundario">
            {folha.copiaNoRelogio}
          </Texto>
        </Margem>
      )}
    </Tela>
  );
}

const estilos = StyleSheet.create({
  titulo: { marginTop: 6, marginBottom: espaco[3], gap: 6 },
  nota: { marginTop: espaco[4] },
});
