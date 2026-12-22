// Título de folha e de diálogo, que recebe o foco do leitor de tela quando eles abrem.
import type { Ref } from 'react';
import { Platform, View } from 'react-native';

import type { AlvoDeFoco } from './acessibilidade';
import { Texto } from './Texto';

export function TituloComFoco({ children, ref }: { children: string; ref: Ref<AlvoDeFoco> }) {
  return (
    <View ref={ref} accessible accessibilityRole="header" tabIndex={-1} style={semContornoNaWeb}>
      <Texto estilo="secao">{children}</Texto>
    </View>
  );
}

// O título não é um controle: o contorno de foco do navegador pareceria um campo.
const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;
