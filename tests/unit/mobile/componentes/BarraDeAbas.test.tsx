// Barra de abas do Live Run (ADRs 0238 e 0244): três abas, a aba atual e o protocolo de toque igual
// ao da barra padrão do Expo Router.
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BarraDeAbas } from '../../../../apps/mobile/src/componentes';
import { cores } from '../../../../apps/mobile/src/tema';
import { usarAparelho } from '../aparelho';

type Props = ComponentProps<typeof BarraDeAbas>;

const ROTAS = ['plano', 'index', 'perfil'];
const INDICE_DO_HOJE = 1;

/** Os ícones ficam fora do leitor de tela. */
const OCULTOS = { includeHiddenElements: true };

const emit = jest.fn<(evento: object) => { defaultPrevented: boolean }>();
const navigateToTab = jest.fn();

async function renderizarBarra(indiceSelecionado = INDICE_DO_HOJE) {
  const props = {
    state: {
      index: indiceSelecionado,
      routes: ROTAS.map((nome) => ({ key: `${nome}-chave`, name: nome })),
    },
    emitter: { emit },
    navigateToTab,
    diaDoMes: 22,
  } as unknown as Props;

  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 47, right: 0, bottom: 34, left: 0 },
      }}
    >
      <BarraDeAbas {...props} />
    </SafeAreaProvider>,
  );
}

beforeEach(() => {
  usarAparelho();
  emit.mockReset();
  emit.mockImplementation(() => ({ defaultPrevented: false }));
  navigateToTab.mockReset();
});

describe('BarraDeAbas', () => {
  it('mostra Plano, Hoje e Perfil, nesta ordem, com o dia no rótulo do Hoje', async () => {
    await renderizarBarra();

    const rotulos = screen.getAllByRole('tab').map((aba) => aba.props.accessibilityLabel);
    expect(rotulos).toEqual(['Plano', 'Hoje, dia 22', 'Perfil']);
    expect(screen.getByText('22')).toBeOnTheScreen();
  });

  it('marca como atual só a aba aberta, com o ícone cheio', async () => {
    await renderizarBarra(0);

    expect(screen.getByRole('tab', { name: 'Plano' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Hoje, dia 22' })).not.toBeSelected();
    expect(screen.getByTestId('icone-planoAtual', OCULTOS)).toBeOnTheScreen();
    expect(screen.getByTestId('icone-perfil', OCULTOS)).toBeOnTheScreen();
  });

  it('a aba atual é neutra, e não vermelha (DS-02)', async () => {
    await renderizarBarra();
    expect(screen.getByText('22')).toHaveStyle({ color: cores.claro.sobreAtual });
    expect(screen.getByText('Hoje')).toHaveStyle({ color: cores.claro.atual });
    expect(screen.getByText('Plano')).toHaveStyle({ color: cores.claro.textoSecundario });
  });

  it('avisa o tabPress e navega ao tocar numa aba fechada', async () => {
    await renderizarBarra();

    await fireEvent.press(screen.getByRole('tab', { name: 'Perfil' }));

    expect(emit).toHaveBeenCalledWith({
      type: 'tabPress',
      target: 'perfil-chave',
      canPreventDefault: true,
    });
    expect(navigateToTab).toHaveBeenCalledWith('perfil-chave');
  });

  it('não navega ao tocar na aba que já está aberta', async () => {
    await renderizarBarra();

    await fireEvent.press(screen.getByRole('tab', { name: 'Hoje, dia 22' }));

    expect(emit).toHaveBeenCalledTimes(1);
    expect(navigateToTab).not.toHaveBeenCalled();
  });

  it('não navega se alguém cancelou o tabPress', async () => {
    emit.mockImplementation(() => ({ defaultPrevented: true }));
    await renderizarBarra();

    await fireEvent.press(screen.getByRole('tab', { name: 'Plano' }));

    expect(navigateToTab).not.toHaveBeenCalled();
  });

  it('ignora rota que não é aba', async () => {
    ROTAS.push('outra');
    await renderizarBarra();
    ROTAS.pop();

    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });
});
