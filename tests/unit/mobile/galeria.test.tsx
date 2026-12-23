// Cada peça da galeria desenha nos dois temas, em tamanho normal e com letra grande. É a rede que
// avisa quando um componente quebra numa combinação que nenhum outro teste monta.
import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { pecas } from '../../../apps/mobile/src/galeria/pecas';
import { usarAparelho } from './aparelho';

// O topo pergunta se a tela está em foco, e aqui as peças ficam fora da navegação.
jest.mock('expo-router', () => ({ useIsFocused: () => true }));

afterEach(() => {
  jest.restoreAllMocks();
});

describe.each([
  ['claro', 1, 844],
  ['escuro', 1, 667],
  ['claro', 2, 667],
] as const)('tema %s, letra em %d, altura %d', (tema, fontScale, height) => {
  it.each(Object.entries(pecas))('%s', async (_nome, Peca) => {
    usarAparelho({ largura: 375, altura: height, letra: fontScale, tema });

    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 375, height },
          insets: { top: 20, right: 0, bottom: 0, left: 0 },
        }}
      >
        <Peca />
      </SafeAreaProvider>,
    );

    expect(screen.getByTestId('peca', { includeHiddenElements: true })).toBeOnTheScreen();
    await screen.unmount();
  });
});
