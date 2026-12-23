// "Apple Watch", no corpo do detalhe e só no iPhone: para quem é, o que a cópia leva e o botão
// (RN-70 a RN-76). O app não sabe se a pessoa compartilhou ou cancelou, então a volta da folha não
// muda nada na tela.
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  anunciar,
  Botao,
  focarNoLeitor,
  MensagemDeErro,
  Texto,
  type AlvoDeFoco,
} from '../../componentes';
import { useAcoes } from '../../estado';
import { espaco } from '../../tema';
import { RELOGIO, type TextoDoRelogio } from '../../textos';

type Props = {
  id: string;
  relogio: TextoDoRelogio;
  /** A mensagem apareceu embaixo do botão, e pode estar atrás do rodapé. */
  aoMostrarFalha: () => void;
};

export function NoAppleWatch({
  id,
  relogio: { mudou, texto, rotuloDoBotao },
  aoMostrarFalha,
}: Props) {
  const { compartilharTreino } = useAcoes();
  const botao = useRef<AlvoDeFoco>(null);
  const [preparando, setPreparando] = useState(false);
  const [falhou, setFalhou] = useState(false);
  useFocusEffect(useCallback(() => () => setFalhou(false), []));

  const compartilhar = async () => {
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
          <View onLayout={aoMostrarFalha}>
            <MensagemDeErro texto={RELOGIO.falhou} testID="compartilhar-falhou" />
          </View>
        )}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  secao: { marginTop: espaco[6], gap: espaco[1] },
  botao: { marginTop: espaco[2] },
});
