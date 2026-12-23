// O app inteiro nos testes de tela: as rotas, os layouts e o estado de verdade, com relógio e
// repositório injetados. Só o que é do aparelho (fonte e abertura) é de mentira.
import type { Estado } from '@app-corrida/rules-engine';
import { jest } from '@jest/globals';
import { act, fireEvent, screen, within } from '@testing-library/react-native';

import * as motorDoApp from '../../../../apps/mobile/src/estado/motor';
import type { Dependencias } from '../../../../apps/mobile/src/estado/loja';
import { usarAparelho } from '../aparelho';
import { comum, folhaDeCompartilhar, relogioParado, repositorioNaMemoria } from '../estado/apoio';

jest.mock('expo-font', () => ({ useFonts: () => [true, null], isLoaded: () => true }));
jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: async () => true,
  hideAsync: async () => undefined,
}));

// Os tipos deste módulo trocam os matchers do Testing Library pelos dele: aqui entra só a função.
const { renderRouter } = jest.requireActual<{
  renderRouter: (rotas: string) => Promise<{ getPathname: () => string }>;
}>('expo-router/testing-library');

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
  jest.spyOn(motorDoApp, 'dependenciasDoApp').mockReturnValue({
    ...originais,
    compartilhamento: folhaDeCompartilhar(),
    ...outras,
    relogio,
    repositorio,
  });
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

/**
 * O que está na tela de cima. Só na falta dele, o que o leitor de tela pula: o desenho do treino, o
 * véu da folha.
 */
const achar = (testID: string) =>
  screen.queryByTestId(testID) ?? screen.getByTestId(testID, { includeHiddenElements: true });

/** Toca e espera a tela assentar. */
export async function tocar(testID: string, ms = 1200): Promise<void> {
  await fireEvent.press(achar(testID));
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
  andar(achar(testID).toJSON());
  return comum(partes.join(' | '));
}

export const existe = (testID: string) => screen.queryByTestId(testID) !== null;

export { act, fireEvent, screen, within };
