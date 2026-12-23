// "Apple Watch", no corpo do detalhe: para quem é, o que a cópia leva e o botão (RN-70 a RN-76). Na
// prévia web, o botão só diz o que faria no iPhone (RN-91). O app não sabe se a pessoa compartilhou ou cancelou, então a volta da folha não
// muda nada na tela.
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  anunciar,
  Aparecer,
  Botao,
  focarNoLeitor,
  MensagemDeErro,
  Texto,
  type AlvoDeFoco,
} from '../../componentes';
import { useAcoes } from '../../estado';
import { ehPreviaWeb } from '../../plataforma';
import { espaco } from '../../tema';
import { RELOGIO, type TextoDoRelogio } from '../../textos';

type Props = {
  id: string;
  relogio: TextoDoRelogio;
  /** A falha, ou a explicação da web, apareceu embaixo do botão, e pode estar atrás do rodapé. */
  aoMostrarResposta: () => void;
};

export function NoAppleWatch({
  id,
  relogio: { mudou, texto, rotuloDoBotao },
  aoMostrarResposta,
}: Props) {
  const { compartilharTreino } = useAcoes();
  const botao = useRef<AlvoDeFoco>(null);
  const [preparando, setPreparando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  const [explicou, setExplicou] = useState(false);
  useFocusEffect(
    useCallback(
      () => () => {
        setFalhou(false);
        setExplicou(false);
      },
      [],
    ),
  );

  const compartilhar = async () => {
    if (ehPreviaWeb()) {
      setExplicou(true);
      anunciar(RELOGIO.soNoIPhone);
      return;
    }
    setFalhou(false);
    setPreparando(true);
    const resposta = await compartilharTreino(id);
    setPreparando(false);
    if (resposta.ok) focarNoLeitor(botao);
    else if (resposta.erro === 'falha') {
      setFalhou(true);
      anunciar(RELOGIO.falhou);
    }
  };

  return (
    <View testID="apple-watch" style={estilos.secao}>
      <Texto estilo="secao" cabecalho>
        {RELOGIO.titulo}
      </Texto>
      <Texto estilo="apoio" cor="textoSecundario">
        {mudou && <Texto estilo="apoioForte">{`${mudou} `}</Texto>}
        {texto}
      </Texto>
      <View style={estilos.botao}>
        <Botao
          ref={botao}
          testID="compartilhar"
          rotulo={RELOGIO.botao}
          rotuloDeAcessibilidade={rotuloDoBotao}
          variante="secundario"
          icone="relogio"
          ocupado={preparando}
          aoTocar={() => void compartilhar()}
        />
        {falhou && (
          <View onLayout={aoMostrarResposta}>
            <MensagemDeErro texto={RELOGIO.falhou} testID="compartilhar-falhou" />
          </View>
        )}
        {explicou && (
          <View onLayout={aoMostrarResposta} style={estilos.explicacao}>
            <Aparecer>
              <Texto estilo="apoio" cor="textoSecundario" testID="relogio-na-web">
                {RELOGIO.soNoIPhone}
              </Texto>
            </Aparecer>
          </View>
        )}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  secao: { marginTop: espaco[6], gap: espaco[1] },
  botao: { marginTop: espaco[2] },
  explicacao: { marginTop: espaco[2] },
});
