// Depois de "Apagar tudo", quando só a cópia de um treino compartilhado não saiu (RN-76 e P-251). É
// informação: sem tom de risco, sem botão, e "Continuar" funciona.
import { useEffect, useRef } from 'react';
import { Platform, View } from 'react-native';

import { BlocoDeAviso, focarNoLeitor, Margem, Texto, type AlvoDeFoco } from '../../componentes';
import { duracao, espaco } from '../../tema';
import { RELOGIO } from '../../textos';

export function CopiaQueFicou() {
  const aviso = useRef<AlvoDeFoco>(null);
  // Espera a tela chegar: antes disso, o leitor de tela ainda está no diálogo que fechou.
  useEffect(() => {
    const espera = setTimeout(() => focarNoLeitor(aviso), duracao.encher);
    return () => clearTimeout(espera);
  }, []);
  return (
    <Margem style={{ paddingTop: espaco[4] }}>
      <View ref={aviso} accessible tabIndex={-1} style={semContornoNaWeb}>
        <BlocoDeAviso testID="copia-que-ficou">
          <Texto estilo="apoio">{RELOGIO.copiaQueFicou}</Texto>
        </BlocoDeAviso>
      </View>
    </Margem>
  );
}

// O aviso não é um controle: o contorno de foco do navegador pareceria um campo.
const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;
