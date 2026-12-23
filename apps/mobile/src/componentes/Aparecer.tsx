// Campos que entram no lugar em 220 ms: dentro da opção marcada e na oferta do tempo recente.
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

import { curva, duracao, espaco } from '../tema';
import { DRIVER_NATIVO, useMovimentoReduzido, useValorAnimado } from './acessibilidade';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle> };

export function Aparecer({ children, style }: Props) {
  const reduzido = useMovimentoReduzido();
  const percurso = useValorAnimado(0);
  const reduzidoAgora = useRef(reduzido);
  useEffect(() => {
    reduzidoAgora.current = reduzido;
  }, [reduzido]);

  useEffect(() => {
    const abertura = Animated.timing(percurso, {
      toValue: 1,
      duration: reduzidoAgora.current ? duracao.trocar : duracao.abrir,
      easing: curva.descer,
      useNativeDriver: DRIVER_NATIVO,
    });
    abertura.start();
    return () => abertura.stop();
  }, [percurso]);

  const descida = percurso.interpolate({
    inputRange: [0, 1],
    outputRange: [reduzido ? 0 : -espaco[2], 0],
  });
  return (
    <Animated.View style={[style, { opacity: percurso, transform: [{ translateY: descida }] }]}>
      {children}
    </Animated.View>
  );
}
