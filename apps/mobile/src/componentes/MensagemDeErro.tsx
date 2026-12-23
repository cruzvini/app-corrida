// A tarja amarela: o erro, embaixo do que falhou (ADR 0264). Recebe o foco do leitor de tela quando
// o que está errado não é um campo digitado.
import type { Ref } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { espaco, medidas, raio, useTheme } from '../tema';
import type { AlvoDeFoco } from './acessibilidade';
import { Icone } from './Icone';
import { Texto } from './Texto';

type Props = { texto: string; ref?: Ref<AlvoDeFoco>; testID?: string | undefined };

export function MensagemDeErro({ texto, ref, testID }: Props) {
  const { cores } = useTheme();
  return (
    <View
      {...(ref ? { ref } : null)}
      testID={testID}
      accessible
      accessibilityLabel={texto}
      tabIndex={-1}
      style={[estilos.tarja, { backgroundColor: cores.alerta }, semContornoNaWeb]}
    >
      <Icone nome="aviso" tamanho={medidas.tarja.icone} cor="sobreAlerta" />
      <Texto estilo="apoioForte" cor="sobreAlerta" style={estilos.texto}>
        {texto}
      </Texto>
    </View>
  );
}

/**
 * No rodapé de uma folha, em cima dos botões: por que ela não fechou (P-341). Os botões não saem do lugar,
 * e quem cede é o que rola.
 */
export function ErroNoRodape(props: Pick<Props, 'texto' | 'testID'>) {
  return (
    <View style={estilos.noRodape}>
      <MensagemDeErro {...props} />
    </View>
  );
}

const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const estilos = StyleSheet.create({
  // A largura é a do texto.
  tarja: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: medidas.tarja.vao,
    marginTop: espaco[2],
    borderRadius: raio.tarja,
    paddingVertical: medidas.tarja.respiro,
    paddingLeft: medidas.tarja.recuoDoIcone,
    paddingRight: medidas.tarja.recuo,
  },
  texto: { flexShrink: 1 },
  // A tarja já traz o próprio respiro em cima.
  noRodape: { marginTop: -espaco[2], marginBottom: 2 },
});
