// O topo das telas com treino: área segura, barra de status e o que aparece ao puxar (DS-06).
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { DataESemana, Tela, Texto, Topo } from '../../../../apps/mobile/src/componentes';
import { cores } from '../../../../apps/mobile/src/tema';
import { usarAparelho } from '../aparelho';

jest.mock('expo-router', () => ({ useIsFocused: jest.fn() }));
jest.mock('expo-status-bar', () => ({ StatusBar: jest.fn() }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}));

const emFoco = (foco: boolean) => jest.mocked(useIsFocused).mockReturnValue(foco);
const barra = jest.mocked(StatusBar);
const estiloDaBarra = () => barra.mock.lastCall?.[0].style;

beforeEach(() => {
  emFoco(true);
  barra.mockClear();
  barra.mockReturnValue(null as never);
});

describe.each(['claro', 'escuro'] as const)('tema %s', (tema) => {
  beforeEach(() => usarAparelho({ tema }));

  it('com topo, a área segura e o que fica acima da tela têm a cor dele, e a barra é clara', async () => {
    await render(
      <Tela comTopo topo={<Texto>Hoje</Texto>}>
        <Topo>
          <DataESemana data="Segunda, 28 dez" semana="Semana 10 de 12" />
        </Topo>
      </Tela>,
    );
    const { topo, sobreTopo, sobreTopoSecundario } = cores[tema];
    expect(screen.getByTestId('area-segura')).toHaveStyle({
      backgroundColor: topo,
      paddingTop: 47,
    });
    expect(screen.getByTestId('topo-acima-da-tela')).toHaveStyle({
      backgroundColor: topo,
      top: -1000,
    });
    expect(screen.getByText('Hoje')).toHaveStyle({ color: sobreTopo });
    expect(screen.getByText('Semana 10 de 12')).toHaveStyle({ color: sobreTopoSecundario });
    expect(estiloDaBarra()).toBe('light');
  });

  it('sem topo, a tela é só o chão, e a barra de status é a do sistema', async () => {
    await render(
      <Tela>
        <Texto>Perfil</Texto>
      </Tela>,
    );
    expect(screen.getByTestId('area-segura')).toHaveStyle({ backgroundColor: cores[tema].fundo });
    expect(screen.queryByTestId('topo-acima-da-tela')).toBeNull();
    expect(estiloDaBarra()).toBeUndefined();
  });
});

it('fora de foco, a tela solta a barra: a aba do Hoje continua montada embaixo do Perfil', async () => {
  emFoco(false);
  await render(
    <Tela comTopo>
      <Texto>Hoje</Texto>
    </Tela>,
  );
  expect(estiloDaBarra()).toBeUndefined();
});
