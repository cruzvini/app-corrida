// O erro de uma resposta, embaixo do que falta corrigir. Recebe o foco do leitor de tela quando o
// que está errado não é um campo digitado.
import type { Ref } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { espaco, medidas } from '../tema';
import type { AlvoDeFoco } from './acessibilidade';
import { Icone } from './Icone';
import { Texto } from './Texto';

type Props = { texto: string; ref?: Ref<AlvoDeFoco>; testID?: string | undefined };

export function MensagemDeErro({ texto, ref, testID }: Props) {
  return (
    <View
      {...(ref ? { ref } : null)}
      testID={testID}
      accessible
      accessibilityLabel={texto}
      tabIndex={-1}
      style={[estilos.erro, semContornoNaWeb]}
    >
      <Icone nome="aviso" tamanho={medidas.campo.iconeDoErro} cor="risco" />
      <Texto estilo="apoio" cor="risco" style={estilos.texto}>
        {texto}
      </Texto>
    </View>
  );
}

const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const estilos = StyleSheet.create({
  erro: { flexDirection: 'row', gap: 6, marginTop: espaco[2], alignItems: 'flex-start' },
  texto: { flexShrink: 1 },
});
