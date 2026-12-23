// O botão de voltar do Android dentro de uma tela que tem passos próprios. Sem função, vale o da
// navegação: volta uma tela ou sai do app.
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { BackHandler, Platform } from 'react-native';

export function useVoltarDoAndroid(aoVoltar: (() => void) | undefined): void {
  const atual = useRef(aoVoltar);
  useEffect(() => {
    atual.current = aoVoltar;
  });
  useFocusEffect(
    useCallback(() => {
      // Na web, que só serve para validar, o botão não existe.
      if (Platform.OS === 'web') return;
      const escuta = BackHandler.addEventListener('hardwareBackPress', () => {
        atual.current?.();
        return atual.current !== undefined;
      });
      return () => escuta.remove();
    }, []),
  );
}
