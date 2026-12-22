// Marcar como feito: a linha enche, a cor desce e os blocos dão lugar a "Feito" (ADR 0242).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, Animated } from 'react-native';

import {
  Botao,
  LinhaComFeito,
  LinhaDoTreino,
  Silhueta,
  type Trecho,
} from '../../../../../apps/mobile/src/componentes';
import { duracao } from '../../../../../apps/mobile/src/tema';

const LEVE: readonly Trecho[] = [{ esforco: 'leve', tamanho: 7 }];
/** O desenho fica fora do leitor de tela. */
const OCULTOS = { includeHiddenElements: true };

/**
 * No Jest, o React Native termina toda animação na hora. Aqui cada uma fica parada até o teste
 * mandar terminar, para dar para olhar o meio dela.
 */
type Animacao = { duracao: number | undefined; terminar: () => Promise<void> };
let animacoes: Animacao[] = [];

beforeEach(() => {
  animacoes = [];
  jest.spyOn(Animated, 'timing').mockImplementation(((
    valor: Animated.Value,
    { toValue, duration }: { toValue: number; duration?: number },
  ) => ({
    start: (aoTerminar?: (resultado: { finished: boolean }) => void) => {
      animacoes.push({
        duracao: duration,
        terminar: () =>
          act(async () => {
            valor.setValue(toValue);
            aoTerminar?.({ finished: true });
          }),
      });
    },
    stop: () => undefined,
    reset: () => undefined,
  })) as unknown as typeof Animated.timing);
});

afterEach(() => {
  jest.restoreAllMocks();
});

function Treino({ comecaFeito = false }: { comecaFeito?: boolean }) {
  const [feito, setFeito] = useState(comecaFeito);
  return (
    <LinhaComFeito
      trechos={LEVE}
      situacao={feito ? 'feito' : 'previsto'}
      feito={{
        texto: 'Na semana: 1 de 4 corridas, 7 de 32 km.',
        acao: { rotulo: 'Desmarcar', aoTocar: () => setFeito(false) },
      }}
    >
      <Botao rotulo="Marcar como feito" aoTocar={() => setFeito(true)} />
    </LinhaComFeito>
  );
}

describe('LinhaComFeito', () => {
  it('troca os botões por "Feito" só depois que a linha enche', async () => {
    await render(<Treino />);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));

    // O estado já mudou; a aparência espera a linha.
    expect(screen.getByTestId('linha-do-treino-feito', OCULTOS)).toBeOnTheScreen();
    expect(screen.queryByText('Feito')).toBeNull();
    expect(animacoes.map(({ duracao: tempo }) => tempo)).toEqual([duracao.encher]);

    await animacoes[0]?.terminar();
    expect(screen.getByText('Feito')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Marcar como feito' })).toBeNull();
  });

  it('desmarcar volta na hora, sem percurso', async () => {
    await render(<Treino comecaFeito />);
    await fireEvent.press(screen.getByRole('button', { name: 'Desmarcar' }));
    expect(screen.queryByText('Feito')).toBeNull();
    expect(screen.getByRole('button', { name: 'Marcar como feito' })).toBeOnTheScreen();
  });

  it('marcar, desmarcar e marcar de novo termina em "Feito"', async () => {
    await render(<Treino />);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
    await animacoes.at(-1)?.terminar();
    await fireEvent.press(screen.getByRole('button', { name: 'Desmarcar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
    expect(screen.queryByText('Feito')).toBeNull();
    await animacoes.at(-1)?.terminar();
    expect(screen.getByText('Feito')).toBeOnTheScreen();
  });

  it('treino que já estava feito abre parado, com "Feito" na tela', async () => {
    await render(<Treino comecaFeito />);
    expect(screen.getByText('Feito')).toBeOnTheScreen();
  });
});

describe('LinhaDoTreino', () => {
  it('não avisa que encheu quando a tela abre com o treino feito', async () => {
    const aoEncher = jest.fn();
    await render(<LinhaDoTreino trechos={LEVE} situacao="feito" aoEncher={aoEncher} />);
    expect(animacoes).toHaveLength(0);
    expect(aoEncher).not.toHaveBeenCalled();
  });

  it('com movimento reduzido, troca em 120 ms', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const aoEncher = jest.fn();
    await render(<LinhaDoTreino trechos={LEVE} situacao="previsto" aoEncher={aoEncher} />);
    await act(async () => undefined);
    await screen.rerender(<LinhaDoTreino trechos={LEVE} situacao="feito" aoEncher={aoEncher} />);
    expect(animacoes.at(-1)?.duracao).toBe(duracao.trocar);
    await animacoes.at(-1)?.terminar();
    expect(aoEncher).toHaveBeenCalledTimes(1);
  });

  it('fica fora do leitor de tela: o texto diz o mesmo', async () => {
    await render(<LinhaDoTreino trechos={LEVE} situacao="previsto" />);
    expect(screen.queryByTestId('linha-do-treino-previsto')).toBeNull();
    expect(screen.getByTestId('linha-do-treino-previsto', OCULTOS)).toBeOnTheScreen();
  });

  it('sem trechos, desenha o chão', async () => {
    await render(<LinhaDoTreino trechos={[]} situacao="previsto" />);
    expect(screen.getByTestId('linha-do-treino-previsto', OCULTOS)).toHaveStyle({ height: 8 });
  });
});

describe('Silhueta', () => {
  it('a corrida e caminhada tem largura fixa, porque é medida em tempo', async () => {
    const trechos: Trecho[] = [{ esforco: 'leve', tamanho: 34 }];
    const escala = { altura: 24, porKm: 4 };
    await render(
      <>
        <Silhueta corrida={{ trechos, porTempo: true }} situacao="feito" escala={escala} />
        <Silhueta corrida={{ trechos }} situacao="naoFeito" escala={escala} />
      </>,
    );
    const largura = (situacao: string) =>
      screen.getByTestId(`silhueta-${situacao}`, OCULTOS).children[0];
    expect(largura('feito')).toHaveProp('width', 38);
    expect(largura('naoFeito')).toHaveProp('width', 138);
  });
});
