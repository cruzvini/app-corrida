// O provedor no React: abertura, o dia que vira com o app aberto (CA-20) e a volta do fundo.
import { somarDias } from '@app-corrida/rules-engine';
import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AppState, Pressable, Text, type AppStateStatus } from 'react-native';

import { contextoDe } from '../../../../apps/mobile/src/estado/relogio';
import {
  montarHoje,
  ProvedorDoEstado,
  useAcoes,
  useRetrato,
  useTela,
  type Acoes,
} from '../../../../apps/mobile/src/estado';
import { comPlano, comum, montarLoja, PLANO_B, sem } from './apoio';

function Hoje() {
  const { carga } = useRetrato();
  const tela = useTela(montarHoje);
  const { marcarFeito } = useAcoes();
  if (carga !== 'pronto') return <Text>abrindo</Text>;
  if (!tela) return <Text>setup</Text>;
  const { principal } = tela;
  return (
    <>
      <Text>{tela.data}</Text>
      <Text testID="principal">
        {principal.tipo === 'treino' ? `${principal.titulo} ${principal.situacao}` : principal.tipo}
      </Text>
      {principal.tipo === 'treino' && (
        <Pressable testID="marcar" onPress={() => marcarFeito(principal.id)} />
      )}
    </>
  );
}

let aoMudarDeSituacao: (situacao: AppStateStatus) => void;
const remover = jest.fn();

beforeEach(() => {
  jest.useFakeTimers();
  remover.mockClear();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, ouvir) => {
    aoMudarDeSituacao = ouvir as typeof aoMudarDeSituacao;
    return { remove: remover } as unknown as ReturnType<typeof AppState.addEventListener>;
  });
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const principal = () => screen.getByTestId('principal').props['children'] as string;

describe('provedor do estado', () => {
  test('sem plano, a primeira tela é o setup', async () => {
    const { loja } = montarLoja('2027-01-06T07:42:00');
    await render(
      <ProvedorDoEstado loja={loja}>
        <Hoje />
      </ProvedorDoEstado>,
    );
    expect(screen.getByText('setup')).toBeOnTheScreen();
  });

  test('marcar muda a tela, a meia-noite troca o dia e o fundo não perde a virada', async () => {
    const inicial = await comPlano(PLANO_B, '2027-01-06');
    const { loja, relogio } = montarLoja('2027-01-06T23:59:00', { inicial });
    const { unmount } = await render(
      <ProvedorDoEstado loja={loja}>
        <Hoje />
      </ProvedorDoEstado>,
    );
    expect(principal()).toBe('Leve previsto');
    await fireEvent.press(screen.getByTestId('marcar'));
    expect(principal()).toBe('Leve feito');

    relogio.irPara('2027-01-07T00:00:00');
    await act(() => jest.advanceTimersByTime(60_000));
    expect(comum(screen.getByText(/^Quinta/).props['children'] as string)).toBe('Quinta, 7 jan');
    expect(principal()).toBe('Superiores previsto');

    relogio.irPara('2027-01-09T08:00:00');
    await act(() => aoMudarDeSituacao('background'));
    expect(screen.queryByText(/^Sábado/)).toBeNull();
    await act(() => aoMudarDeSituacao('active'));
    expect(screen.getByText(/^Sábado/)).toBeOnTheScreen();
    expect(principal()).toBe('descanso');

    await unmount();
    expect(remover).toHaveBeenCalledTimes(1);
    // Fora da tela, ninguém mais olha o relógio.
    relogio.irPara('2027-01-10T08:00:00');
    jest.advanceTimersByTime(24 * 60 * 60 * 1000);
    expect(loja.retrato().contexto.hoje).toBe('2027-01-09');
  });

  test('sem injetar nada, usa o motor, o relógio e o armazenamento do aparelho', async () => {
    let acoes: Acoes | undefined;
    const Espia = () => {
      acoes = useAcoes();
      return null;
    };
    const app = (
      <ProvedorDoEstado>
        <Hoje />
        <Espia />
      </ProvedorDoEstado>
    );
    const { unmount } = await render(app);
    expect(await screen.findByText('setup')).toBeOnTheScreen();

    // CA-09: quem começa hoje vê uma corrida, e o plano continua depois de fechar o app.
    const dataDoObjetivo = somarDias(contextoDe(new Date()).hoje, 90);
    await act(async () => {
      acoes!.trocarRespostas({ ...sem(PLANO_B, 'inicio'), dataDoObjetivo });
      expect(await acoes!.montarPlano()).toEqual({ ok: true, valor: null });
    });
    expect(principal()).toBe('Leve previsto');
    await unmount();
    await render(app);
    expect(await screen.findByTestId('principal')).toBeOnTheScreen();
    expect(principal()).toBe('Leve previsto');
  });

  test('fora do provedor, o erro diz o que falta', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    await expect(render(<Hoje />)).rejects.toThrow('Falta o ProvedorDoEstado na raiz do app.');
  });
});
