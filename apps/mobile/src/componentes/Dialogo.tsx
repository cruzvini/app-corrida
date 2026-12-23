// Diálogo de confirmação: desfazer, apagar e descartar (2-ux.md).
import { useEffect, useRef } from 'react';
import { Animated, Modal, StyleSheet, View } from 'react-native';

import { duracao, espaco, margemDaTela, medidas, raio, useTheme } from '../tema';
import { focarNoLeitor, type AlvoDeFoco } from './acessibilidade';
import { Botao, ParDeAcoes } from './Botao';
import { useAbertura } from './Folha';
import { ContextoDaSuperficie } from './superficie';
import { Texto } from './Texto';
import { TituloComFoco } from './TituloComFoco';
import type { Acao } from './tipos';

type Props = {
  aberto: boolean;
  titulo: string;
  texto: string;
  /** O que não muda nada: "Cancelar", "Continuar mudando". O voltar do Android faz o mesmo. */
  cancelar: Acao;
  confirmar: Acao;
  /** "Apagar tudo": o botão perde a cor principal, e o texto fica na cor de link. */
  destrutivo?: boolean;
  testID?: string;
};

export function Dialogo({
  aberto,
  titulo,
  texto,
  cancelar,
  confirmar,
  destrutivo = false,
  testID,
}: Props) {
  const { cores } = useTheme();
  const { montada, abertura } = useAbertura(aberto, duracao.trocar);
  const refDoTitulo = useRef<AlvoDeFoco>(null);
  useEffect(() => {
    if (!aberto) return;
    const espera = setTimeout(() => focarNoLeitor(refDoTitulo), duracao.trocar);
    return () => clearTimeout(espera);
  }, [aberto]);

  if (!montada) return null;

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={cancelar.aoTocar}
    >
      <Animated.View
        testID={testID}
        style={[estilos.veu, { backgroundColor: cores.veu, opacity: abertura }]}
      >
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={[estilos.dialogo, { backgroundColor: cores.folha }]}
        >
          <TituloComFoco ref={refDoTitulo}>{titulo}</TituloComFoco>
          <Texto>{texto}</Texto>
          <View style={estilos.acoes}>
            <ContextoDaSuperficie value="folha">
              <ParDeAcoes
                iguais
                secundariaAntes
                principal={
                  <Botao
                    {...confirmar}
                    variante={destrutivo ? 'secundario' : 'principal'}
                    destrutivo={destrutivo}
                    esticado
                    testID="dialogo-confirmar"
                  />
                }
                secundaria={
                  <Botao {...cancelar} esticado variante="secundario" testID="dialogo-cancelar" />
                }
              />
            </ContextoDaSuperficie>
          </View>
        </View>
      </Animated.View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  veu: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: margemDaTela },
  dialogo: {
    width: '100%',
    maxWidth: medidas.dialogo.larguraMaxima,
    borderRadius: raio.folha,
    padding: medidas.dialogo.recuo,
    gap: espaco[2],
  },
  acoes: { marginTop: espaco[3] },
});
