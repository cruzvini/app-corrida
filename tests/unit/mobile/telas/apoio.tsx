// O app inteiro nos testes de tela: as rotas, os layouts e o estado de verdade, com relógio e
// repositório injetados. Só o que é do aparelho (fonte e abertura) é de mentira.
import type { Estado } from '@app-corrida/rules-engine';
import { jest } from '@jest/globals';
import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import * as motorDoApp from '../../../../apps/mobile/src/estado/motor';
import type { Dependencias } from '../../../../apps/mobile/src/estado/loja';
import { usarAparelho } from '../aparelho';
import { comum, NB, relogioParado, repositorioNaMemoria } from '../estado/apoio';

jest.mock('expo-font', () => ({ useFonts: () => [true, null], isLoaded: () => true }));
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: async () => true,
  hideAsync: async () => undefined,
}));

const ROTAS = './apps/mobile/app';

type Opcoes = Partial<Dependencias> & {
  inicial?: Estado | null;
  repositorio?: ReturnType<typeof repositorioNaMemoria>;
};

/** Abre o app às `agora`. O repositório devolvido serve para fechar e abrir de novo. */
export async function abrirApp(agora: string, { inicial = null, ...outras }: Opcoes = {}) {
  usarAparelho();
  jest.useFakeTimers({ now: new Date(agora) });
  const relogio = relogioParado(agora);
  const repositorio = outras.repositorio ?? repositorioNaMemoria(inicial);
  const originais = motorDoApp.dependenciasDoApp();
  jest
    .spyOn(motorDoApp, 'dependenciasDoApp')
    .mockReturnValue({ ...originais, ...outras, relogio, repositorio });
  const { getPathname } = await renderRouter(ROTAS);
  await passar(50);
  return { relogio, repositorio, endereco: getPathname };
}

/** Fecha o app e abre de novo, com o que ficou guardado. */
export async function reabrirApp(
  agora: string,
  repositorio: ReturnType<typeof repositorioNaMemoria>,
  outras: Partial<Dependencias> = {},
) {
  await screen.unmount();
  jest.restoreAllMocks();
  return abrirApp(agora, { ...outras, repositorio });
}

/** Deixa animações, gravações e temporizadores andarem. */
export async function passar(ms = 1200): Promise<void> {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

/** Toca e espera a tela assentar. */
export async function tocar(testID: string, ms = 1200): Promise<void> {
  // O véu fica fora do leitor de tela, que já tem o "Fechar" e o gesto dele.
  const alvo =
    screen.queryByTestId(testID) ?? screen.getByTestId(testID, { includeHiddenElements: true });
  await fireEvent.press(alvo);
  await passar(ms);
}

/** Pelo que o leitor de tela diz. */
export async function tocarEm(nome: string | RegExp, ms = 1200): Promise<void> {
  await fireEvent.press(screen.getByRole('button', { name: nome }));
  await passar(ms);
}

export async function escrever(testID: string, texto: string): Promise<void> {
  await fireEvent.changeText(screen.getByTestId(testID), texto);
  await passar(20);
}

/** Todo o texto dentro de um elemento, com espaço comum, para comparar frases. */
export function textoDe(testID: string): string {
  const partes: string[] = [];
  const andar = (no: unknown): void => {
    if (typeof no === 'string') partes.push(no);
    else if (Array.isArray(no)) no.forEach(andar);
    else if (no && typeof no === 'object' && 'children' in no) andar(no.children);
  };
  andar(screen.getByTestId(testID, { includeHiddenElements: true }).toJSON());
  return comum(partes.join(' | '));
}

/** O texto como a tela o escreve, com espaço inseparável onde ele existe. */
export const escrito = (texto: string) =>
  new RegExp(`^${texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, `[ ${NB}]`)}$`);

export const existe = (testID: string) => screen.queryByTestId(testID) !== null;

export { act, fireEvent, screen, within };
