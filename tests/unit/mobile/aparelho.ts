// Tela, letra do sistema e tema do aparelho simulado. O padrão do React Native no Jest é 750 de
// largura com a letra em 200%, que não é o aparelho de ninguém.
import { jest } from '@jest/globals';
import { Dimensions } from 'react-native';

type Aparelho = {
  largura?: number;
  altura?: number;
  /** 1 é a letra padrão; 2 é 200%. */
  letra?: number;
  tema?: 'claro' | 'escuro';
};

export function usarAparelho({
  largura = 390,
  altura = 844,
  letra = 1,
  tema = 'claro',
}: Aparelho = {}): void {
  const tela = { width: largura, height: altura, scale: 3, fontScale: letra };
  Dimensions.set({ window: tela, screen: tela });
  // O `import * as` do Babel é uma cópia; o app lê o módulo de verdade, com getters.
  const reactNative = jest.requireActual<object>('react-native');
  Object.defineProperty(reactNative, 'useColorScheme', {
    configurable: true,
    get: () => () => (tema === 'escuro' ? 'dark' : 'light'),
  });
}
