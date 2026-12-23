// Marcar como feito enche a linha da esquerda para a direita (ADR 0242). Serve à linha solta do Hoje
// e às raias do detalhe: quem usa entrega o desenho do que falta correr e o do que já foi feito.
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { curva, duracao } from '../../tema';
import { DRIVER_NATIVO, useMovimentoReduzido, useValorAnimado, vibrar } from '../acessibilidade';

type Props = {
  largura: number;
  altura: number;
  feito: boolean;
  /** Por baixo: a linha do que falta. Some quando a cor chega ao fim, para não tingir a borda. */
  vazio: ReactNode;
  /** Por cima: a linha feita, com a área embaixo dela. */
  cheio: ReactNode;
  /** A cor acabou de chegar à borda direita. Só é chamado depois de um toque, nunca ao abrir. */
  aoEncher?: (() => void) | undefined;
};

export function Enchimento({ largura, altura, feito, vazio, cheio, aoEncher }: Props) {
  const { percurso, opacidade } = useEnchimento(feito, aoEncher);
  const deFora = percurso.interpolate({ inputRange: [0, 1], outputRange: [-largura, 0] });
  const deDentro = percurso.interpolate({ inputRange: [0, 1], outputRange: [largura, 0] });
  const chegou = percurso.interpolate({ inputRange: [0, 0.999, 1], outputRange: [0, 0, 1] });
  const doVazio = Animated.subtract(1, Animated.multiply(chegou, opacidade));

  return (
    <View style={{ width: largura, height: altura }}>
      <Animated.View style={{ opacity: doVazio }}>{vazio}</Animated.View>
      {/* A de fora entra pela esquerda, e a de dentro anda o contrário: o desenho fica parado e a
          borda da cor corre por ele, só com transform, no driver nativo. */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          estilos.recorte,
          { opacity: opacidade, transform: [{ translateX: deFora }] },
        ]}
      >
        <Animated.View style={{ transform: [{ translateX: deDentro }] }}>{cheio}</Animated.View>
      </Animated.View>
    </View>
  );
}

/** Conduz a cor: enche ao marcar, some ao desmarcar e fica parada quando a tela abre. */
function useEnchimento(feito: boolean, aoEncher: (() => void) | undefined) {
  const reduzido = useMovimentoReduzido();
  const percurso = useValorAnimado(feito ? 1 : 0);
  const opacidade = useValorAnimado(feito ? 1 : 0);
  const anterior = useRef(feito);
  // A animação chama a versão mais nova, sem recomeçar quando a tela passa outra função.
  const aoTerminar = useRef(aoEncher);
  useEffect(() => {
    aoTerminar.current = aoEncher;
  }, [aoEncher]);

  useEffect(() => {
    if (anterior.current === feito) return;
    anterior.current = feito;

    const animacao = feito
      ? animarEntrada(percurso, opacidade, reduzido)
      : Animated.timing(opacidade, {
          toValue: 0,
          duration: duracao.trocar,
          useNativeDriver: DRIVER_NATIVO,
        });
    animacao.start(({ finished }) => {
      if (!finished) return;
      if (feito) {
        vibrar.sucesso();
        aoTerminar.current?.();
      } else {
        percurso.setValue(0);
      }
    });
    return () => animacao.stop();
    // `reduzido` só vale no começo da animação: mudar a opção no meio dela não a refaz.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feito, percurso, opacidade]);

  return { percurso, opacidade };
}

function animarEntrada(percurso: Animated.Value, opacidade: Animated.Value, reduzido: boolean) {
  if (reduzido) {
    percurso.setValue(1);
    opacidade.setValue(0);
    return Animated.timing(opacidade, {
      toValue: 1,
      duration: duracao.trocar,
      useNativeDriver: DRIVER_NATIVO,
    });
  }
  percurso.setValue(0);
  opacidade.setValue(1);
  return Animated.timing(percurso, {
    toValue: 1,
    duration: duracao.encher,
    easing: curva.encher,
    useNativeDriver: DRIVER_NATIVO,
  });
}

const estilos = StyleSheet.create({
  recorte: { overflow: 'hidden' },
});
