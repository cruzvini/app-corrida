// Linhas e rodapé de "Mudar o plano" (ADR 0261, seção 4 do 3-design.md da entrega 003).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Keyboard } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import {
  Botao,
  LinhaComAcoes,
  LinhaDeAssunto,
  LinhaDeMudanca,
  Registro,
  RodapeDoEfeito,
} from '../../../../apps/mobile/src/componentes';
import { usarAparelho } from '../aparelho';

const OCULTOS = { includeHiddenElements: true };
const nada = () => undefined;

beforeEach(() => {
  usarAparelho();
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe('LinhaDeMudanca', () => {
  it('a linha inteira abre a resposta', async () => {
    const abrir = jest.fn();
    await render(<LinhaDeMudanca rotulo="Objetivo" valor="Completar 10 km" aoTocar={abrir} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Objetivo, Completar 10 km' }));
    expect(abrir).toHaveBeenCalledTimes(1);
  });

  it('a que mudou risca o de antes e diz os dois', async () => {
    await render(
      <LinhaDeMudanca
        rotulo="Objetivo"
        valor="10 km em menos tempo"
        antes="Completar 10 km"
        aoTocar={nada}
      />,
    );
    expect(screen.getByText('Completar 10 km')).toHaveStyle({ textDecorationLine: 'line-through' });
    expect(
      screen.getByRole('button', {
        name: 'Objetivo, vai mudar. Depois: 10 km em menos tempo. Antes: Completar 10 km',
      }),
    ).toBeOnTheScreen();
  });

  it('a que não vale agora perde a seta e o toque, e diz o motivo', async () => {
    const abrir = jest.fn();
    await render(
      <LinhaDeMudanca
        valor="Deixar a semana mais leve"
        nota="Confirme ou descarte antes o que você mudou."
        inativa
        aoTocar={abrir}
      />,
    );
    const linha = screen.getByRole('button', { name: /Confirme ou descarte antes/ });
    expect(linha).toBeDisabled();
    await fireEvent.press(linha);
    expect(abrir).not.toHaveBeenCalled();
    expect(screen.queryByTestId('icone-avancar', OCULTOS)).toBeNull();
  });

  it('na prévia, só informa', async () => {
    await render(<LinhaDeMudanca rotulo="Meta" valor="56:50" />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByLabelText('Meta, 56:50')).toBeOnTheScreen();
  });
});

it.each([
  [1, 'row'],
  [1.3, 'column'],
] as const)('LinhaDeAssunto: com a letra em %d, o botão fica em %s', async (letra, direcao) => {
  usarAparelho({ letra });
  const trocar = jest.fn();
  const voltar = jest.fn();
  await render(
    <LinhaDeAssunto
      testID="data"
      rotulo="Data do objetivo"
      valor="Domingo, 18 abr"
      nota="A do seu plano é 11 abr."
      link={{ rotulo: 'Voltar para 11 abr', aoTocar: voltar }}
      acao={{
        rotulo: 'Trocar',
        rotuloDeAcessibilidade: 'Trocar a data do objetivo',
        aoTocar: trocar,
      }}
    />,
  );
  expect(screen.getByTestId('data')).toHaveStyle({ flexDirection: direcao });
  await fireEvent.press(screen.getByRole('button', { name: 'Trocar a data do objetivo' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Voltar para 11 abr' }));
  expect([trocar, voltar].map((funcao) => funcao.mock.calls.length)).toEqual([1, 1]);
});

describe('RodapeDoEfeito', () => {
  const rodape = (tipo: string, efeito: string) => (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 47, right: 0, bottom: 34, left: 0 },
      }}
    >
      <RodapeDoEfeito tipo={tipo} efeito={efeito}>
        <Botao rotulo="Ver o que muda" aoTocar={nada} />
      </RodapeDoEfeito>
    </SafeAreaProvider>
  );

  it('só anuncia quando o efeito passa de um tipo a outro', async () => {
    const falar = jest.mocked(AccessibilityInfo.announceForAccessibility);
    falar.mockClear();
    await render(rodape('continua', 'O plano continua de onde está.'));
    await screen.rerender(rodape('recomeca', 'O plano recomeça na semana 1, hoje.'));
    await screen.rerender(rodape('recomeca', 'O plano recomeça na semana 1, amanhã.'));
    expect(falar.mock.calls).toEqual([['O plano recomeça na semana 1, hoje.']]);
    expect(screen.getByText('O plano recomeça na semana 1, amanhã.')).toBeOnTheScreen();
  });

  it('com o teclado aberto, a frase sai e o botão fica', async () => {
    const escutas: Record<string, (evento: object) => void> = {};
    jest.spyOn(Keyboard, 'scheduleLayoutAnimation').mockImplementation(() => undefined);
    jest.spyOn(Keyboard, 'addListener').mockImplementation(((
      nome: string,
      escuta: (evento: object) => void,
    ) => {
      escutas[nome] = escuta;
      return { remove: () => undefined };
    }) as unknown as typeof Keyboard.addListener);
    await render(rodape('continua', 'O plano continua de onde está.'));
    await act(async () => escutas.keyboardWillShow?.({ endCoordinates: { screenY: 407 } }));
    expect(screen.queryByText('O plano continua de onde está.')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ver o que muda' })).toBeOnTheScreen();
  });
});

describe('treino respondido', () => {
  const FEITO = { situacao: 'feito', texto: 'Feito' } as const;

  it('responder um pendente não muda a altura da linha (DS-43)', async () => {
    const linha = (respondida: boolean) => (
      <LinhaComAcoes
        testID="pendente"
        nome="Segunda, 22 fev, leve 7 km"
        leve
        resposta={respondida ? FEITO : null}
        respostaEmbaixo
        aoTocar={nada}
      />
    );
    await render(linha(false));
    expect(screen.getByTestId('pendente')).toHaveStyle({ minHeight: 52 });
    await screen.rerender(linha(true));
    expect(screen.getByTestId('pendente')).toHaveStyle({ minHeight: 52 });
    expect(screen.getByTestId('icone-feito', OCULTOS)).toBeOnTheScreen();
    expect(
      screen.getByRole('button', { name: 'Segunda, 22 fev, leve 7 km, Feito' }),
    ).toBeOnTheScreen();
    // 24 do nome em uma linha, 21 da resposta e o recuo de 2 cabem nos 52.
    expect(screen.getByText('Segunda, 22 fev, leve 7 km')).toHaveProp('numberOfLines', 1);
  });

  it('o registro corta no Hoje e fica inteiro no detalhe, e sem nada não ocupa lugar', async () => {
    const comentario = 'Vento contra na volta.';
    await render(<Registro grupos="Costas e posterior" comentario={comentario} />);
    expect(screen.getByText('Costas e posterior')).toBeOnTheScreen();
    expect(screen.getByLabelText(comentario)).toHaveProp('numberOfLines', 3);
    await screen.rerender(<Registro inteiro comentario={comentario} />);
    expect(screen.getByLabelText(comentario)).not.toHaveProp('numberOfLines', 3);
    await screen.rerender(<Registro testID="registro" comentario={null} />);
    expect(screen.queryByTestId('registro')).toBeNull();
  });
});
