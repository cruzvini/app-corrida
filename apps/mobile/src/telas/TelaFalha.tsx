// Não deu para ler o que está no aparelho. Tela cheia, sem abas: não há plano para mostrar.
import { useState } from 'react';
import { View } from 'react-native';

import { Botao, Margem, MensagemDeErro, Tela, Texto } from '../componentes';
import { useAcoes, useRetrato } from '../estado';
import { espaco } from '../tema';
import { BOTOES, FALHA_AO_ABRIR, NAO_SALVOU } from '../textos';
import { useApagarTudo } from './comum/useApagarTudo';

export function TelaFalha() {
  const { erro } = useRetrato();
  const { abrir } = useAcoes();
  const { pedir, dialogo } = useApagarTudo();
  const [tentando, setTentando] = useState(false);
  return (
    <>
      <Tela testID="tela-falha">
        <Margem style={{ marginTop: 92, gap: espaco[3] }}>
          <Texto estilo="titulo" cabecalho>
            {FALHA_AO_ABRIR.titulo}
          </Texto>
          <Texto>{FALHA_AO_ABRIR.texto}</Texto>
          {erro && <MensagemDeErro texto={NAO_SALVOU} testID="nao-salvou" />}
          <View style={{ gap: espaco[2], marginTop: espaco[3] }}>
            <Botao
              rotulo={BOTOES.tentarDeNovo}
              ocupado={tentando}
              aoTocar={() => {
                setTentando(true);
                void abrir().finally(() => setTentando(false));
              }}
            />
            <Botao rotulo={BOTOES.apagarTudo} variante="secundario" destrutivo aoTocar={pedir} />
          </View>
        </Margem>
      </Tela>
      {dialogo}
    </>
  );
}
