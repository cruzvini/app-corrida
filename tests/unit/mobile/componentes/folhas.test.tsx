// Folha, diálogo e seletor de data: fechar nunca muda nada (UX-06).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Dialogo, Folha, FolhaDeData, Texto } from '../../../../apps/mobile/src/componentes';

const OCULTOS = { includeHiddenElements: true };

const comArea = (elemento: ReactElement) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 47, right: 0, bottom: 34, left: 0 },
    }}
  >
    {elemento}
  </SafeAreaProvider>
);

const passar = (tempo: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(tempo);
  });

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('Folha', () => {
  const folha = (aberta: boolean, aoFechar: () => void) =>
    comArea(
      <Folha aberta={aberta} aoFechar={aoFechar} titulo="Mudar treino" apoio="Leve 5 km, hoje">
        <Texto>Fazer em outro dia</Texto>
      </Folha>,
    );

  it('mostra o título como cabeçalho e fecha ao tocar no véu', async () => {
    const aoFechar = jest.fn();
    await render(folha(true, aoFechar));
    expect(screen.getByRole('header', { name: 'Mudar treino' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('veu', OCULTOS));
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('continua na tela enquanto desce e some no fim', async () => {
    const aoFechar = jest.fn();
    await render(folha(true, aoFechar));
    await passar(500);
    await screen.rerender(folha(false, aoFechar));
    expect(screen.getByText('Fazer em outro dia')).toBeOnTheScreen();
    await passar(500);
    expect(screen.queryByText('Fazer em outro dia')).toBeNull();
  });

  it('fechada, não monta o conteúdo', async () => {
    await render(folha(false, jest.fn()));
    expect(screen.queryByText('Mudar treino')).toBeNull();
  });
});

describe('Dialogo', () => {
  it('oferece as duas saídas e não confirma sozinho', async () => {
    const cancelar = jest.fn();
    const confirmar = jest.fn();
    await render(
      comArea(
        <Dialogo
          aberto
          destrutivo
          titulo="Apagar tudo?"
          texto="Não dá para recuperar."
          cancelar={{ rotulo: 'Cancelar', aoTocar: cancelar }}
          confirmar={{ rotulo: 'Apagar tudo', aoTocar: confirmar }}
        />,
      ),
    );
    await passar(300);
    expect(screen.getByRole('header', { name: 'Apagar tudo?' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
    expect(cancelar).toHaveBeenCalledTimes(1);
    expect(confirmar).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Apagar tudo' }));
    expect(confirmar).toHaveBeenCalledTimes(1);
  });
});

describe('FolhaDeData', () => {
  const folha = (aoEscolher: (data: string) => void, aoFechar: () => void, valor = '2027-02-21') =>
    comArea(
      <FolhaDeData
        aberta
        rotulo="Data do objetivo"
        valor={valor}
        minima="2027-01-10"
        maxima="2027-12-22"
        aoEscolher={aoEscolher}
        aoFechar={aoFechar}
      />,
    );

  it('só entrega a data depois de confirmar', async () => {
    const aoEscolher = jest.fn();
    const aoFechar = jest.fn();
    await render(folha(aoEscolher, aoFechar));
    await fireEvent(screen.getByTestId('calendario'), 'valueChange', {}, new Date(2027, 2, 14, 12));
    expect(aoEscolher).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Usar esta data' }));
    expect(aoEscolher).toHaveBeenCalledWith('2027-03-14');
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('cancelar não muda a data', async () => {
    const aoEscolher = jest.fn();
    const aoFechar = jest.fn();
    await render(folha(aoEscolher, aoFechar));
    await fireEvent.press(screen.getByRole('button', { name: 'Cancelar' }));
    expect(aoFechar).toHaveBeenCalledTimes(1);
    expect(aoEscolher).not.toHaveBeenCalled();
  });
});
