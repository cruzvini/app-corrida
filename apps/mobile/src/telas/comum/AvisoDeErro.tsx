// "Não consegui salvar": a mudança voltou atrás, e o aviso fica no alto da tela até a próxima ação
// que der certo ou até a pessoa sair dela.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';

import { anunciar, Margem, MensagemDeErro } from '../../componentes';
import { useAcoes, useRetrato } from '../../estado';
import { espaco } from '../../tema';
import { NAO_SALVOU } from '../../textos';

export function AvisoDeErro() {
  const { erro } = useRetrato();
  const { dispensarErro } = useAcoes();
  useEffect(() => {
    if (erro) anunciar(NAO_SALVOU);
  }, [erro]);
  useFocusEffect(useCallback(() => dispensarErro, [dispensarErro]));
  if (!erro) return null;
  return (
    // A tarja já traz 8 em cima.
    <Margem style={{ paddingBottom: espaco[2] }}>
      <MensagemDeErro texto={NAO_SALVOU} testID="nao-salvou" />
    </Margem>
  );
}
