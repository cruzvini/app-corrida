// A folha "Como foi?": nada do que a pessoa escreveu se perde sem ela dizer (P-311, UX-52 a UX-54).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Keyboard, StyleSheet, TextInput } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FolhaComoFoi, type MudancaDoRegistro } from '../../../../../apps/mobile/src/componentes';
import { TOQUE_DUPLO_MS } from '../../../../../apps/mobile/src/toqueDuplo';
import { usarAparelho } from '../../aparelho';

const OCULTOS = { includeHiddenElements: true };
const GRUPOS = [
  { valor: 'peito', rotulo: 'Peito' },
  { valor: 'costas', rotulo: 'Costas' },
  { valor: 'posterior', rotulo: 'Posterior' },
];
const falar = jest.mocked(AccessibilityInfo.announceForAccessibility);

type Escuta = (evento: object) => void;
/** Quem ouve o teclado: a folha e o campo. */
let escutas: [nome: string, escuta: Escuta][];
const teclado = (nome: string, screenY: number) =>
  act(async () => {
    for (const [qual, escuta] of escutas)
      if (qual === nome) escuta({ endCoordinates: { screenY } });
  });

beforeEach(() => {
  usarAparelho({ largura: 375, altura: 667 });
  jest.useFakeTimers();
  falar.mockClear();
  escutas = [];
  jest.spyOn(Keyboard, 'addListener').mockImplementation(((nome: string, escuta: Escuta) => {
    escutas.push([nome, escuta]);
    return { remove: () => undefined };
  }) as unknown as typeof Keyboard.addListener);
  jest.spyOn(Keyboard, 'scheduleLayoutAnimation').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

type Props = Partial<Parameters<typeof FolhaComoFoi>[0]>;

const passar = (tempo: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(tempo);
  });

async function abrir(props: Props = {}) {
  const aoSalvar = jest.fn<(mudanca: MudancaDoRegistro<string>) => boolean | Promise<boolean>>(
    () => true,
  );
  const aoFechar = jest.fn();
  const folha = (outras: Props = {}) => (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 375, height: 667 },
        insets: { top: 20, right: 0, bottom: 0, left: 0 },
      }}
    >
      <FolhaComoFoi
        aberta
        treino="Leve 7,5 km, hoje"
        salvo={{ comentario: null, grupos: [] }}
        grupos={null}
        limite={500}
        contar={(texto) => texto.trim().length}
        aoSalvar={aoSalvar}
        aoFechar={aoFechar}
        {...props}
        {...outras}
      />
    </SafeAreaProvider>
  );
  await render(folha());
  await passar(TOQUE_DUPLO_MS);
  return { aoSalvar, aoFechar, folha };
}

const campo = () => screen.getByTestId('comentario');
const escrever = (texto: string) => fireEvent.changeText(campo(), texto);
const tocar = async (rotulo: string) => {
  await fireEvent.press(screen.getByRole('button', { name: rotulo }));
  await passar(300);
};

describe('salvar', () => {
  it('entrega só o comentário, fecha e diz "Salvo"', async () => {
    const { aoSalvar, aoFechar } = await abrir();
    await escrever('Vento contra.\nTerminei inteiro.');
    await tocar('Salvar');
    expect(aoSalvar).toHaveBeenCalledWith({ comentario: 'Vento contra.\nTerminei inteiro.' });
    expect(aoFechar).toHaveBeenCalledTimes(1);
    expect(falar).toHaveBeenCalledWith('Salvo');
  });

  it.each([
    ['devolve falso', () => false],
    ['quebra', () => Promise.reject(new Error('disco cheio'))],
  ])('quando salvar %s, a folha fica aberta com o texto e o aviso (UX-53)', async (_, falhar) => {
    const { aoSalvar, aoFechar } = await abrir();
    aoSalvar.mockImplementationOnce(falhar);
    await escrever('Vento contra.');
    await tocar('Salvar');
    expect(aoFechar).not.toHaveBeenCalled();
    expect(campo()).toHaveDisplayValue('Vento contra.');
    expect(screen.getByTestId('como-foi-nao-salvou')).toBeOnTheScreen();
    await tocar('Salvar');
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('600 caracteres colados ficam no campo, com o aviso, e não salvam (CA-89)', async () => {
    const { aoSalvar, aoFechar } = await abrir();
    const focar = jest.spyOn(TextInput.prototype as unknown as { focus: () => void }, 'focus');
    focar.mockImplementation(() => undefined);
    await escrever('a'.repeat(600));
    const aviso = 'Passou 100 do limite de 500 caracteres. Encurte para salvar.';
    expect(screen.getByText(aviso)).toBeOnTheScreen();
    expect(screen.getByText('600 de 500')).toBeOnTheScreen();
    expect(campo()).toHaveDisplayValue('a'.repeat(600));
    await escrever('a'.repeat(601));
    // Uma vez, ao passar, e não a cada letra.
    expect(falar.mock.calls).toEqual([[aviso]]);
    await tocar('Salvar');
    expect(aoSalvar).not.toHaveBeenCalled();
    expect(aoFechar).not.toHaveBeenCalled();
  });

  it('o contador só aparece perto do limite, no lugar do apoio', async () => {
    await abrir();
    await escrever('a'.repeat(399));
    expect(screen.getByText('Fica neste celular e não muda o plano.')).toBeOnTheScreen();
    await escrever('a'.repeat(400));
    expect(screen.getByText('400 de 500')).toBeOnTheScreen();
    expect(screen.queryByText('Fica neste celular e não muda o plano.')).toBeNull();
  });

  it('corrida sem texto pede para escrever, e sem nada mudado só fecha', async () => {
    const { aoSalvar, aoFechar } = await abrir();
    await escrever('   ');
    await tocar('Salvar');
    expect(screen.getByText('Escreva alguma coisa para salvar.')).toBeOnTheScreen();
    expect(aoFechar).not.toHaveBeenCalled();
    await escrever('Foi');
    expect(screen.queryByText('Escreva alguma coisa para salvar.')).toBeNull();
    expect(aoSalvar).not.toHaveBeenCalled();
  });
});

describe('grupos', () => {
  const comGrupos: Props = {
    treino: 'Superiores, hoje',
    grupos: GRUPOS,
    salvo: { comentario: null, grupos: ['costas'] },
  };

  it('são caixas de marcar, e saem na ordem da lista', async () => {
    const { aoSalvar } = await abrir(comGrupos);
    expect(screen.getByRole('checkbox', { name: 'Costas' })).toBeChecked();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Posterior' }));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Peito' }));
    // O visto, e não só a cor (DS-42).
    expect(screen.getAllByTestId('icone-marcado', OCULTOS)).toHaveLength(3);
    await tocar('Salvar');
    expect(aoSalvar).toHaveBeenCalledWith({ grupos: ['peito', 'costas', 'posterior'] });
  });

  it('tirar todos e salvar funciona, e fora da musculação feita não há grupos (UX-54)', async () => {
    const { aoSalvar } = await abrir(comGrupos);
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Costas' }));
    await tocar('Salvar');
    expect(aoSalvar).toHaveBeenCalledWith({ grupos: [] });
    await screen.unmount();
    await abrir();
    expect(screen.queryByText('O que você treinou')).toBeNull();
  });
});

describe('apagar', () => {
  const comentado = { comentario: 'Bom', grupos: ['costas'] };

  it('pergunta antes, e cancelar não apaga', async () => {
    const { aoSalvar, aoFechar } = await abrir({ salvo: comentado });
    await tocar('Apagar comentário');
    expect(screen.getByText('Apagar o comentário?')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('dialogo-cancelar'));
    await passar(300);
    expect(aoSalvar).not.toHaveBeenCalled();
    await tocar('Apagar comentário');
    await tocar('Apagar');
    expect(aoSalvar).toHaveBeenCalledWith({ comentario: null });
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('com grupos mexidos, apaga só o comentário e continua aberta', async () => {
    const { aoSalvar, aoFechar } = await abrir({ salvo: comentado, grupos: GRUPOS });
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Peito' }));
    await tocar('Apagar comentário');
    await tocar('Apagar');
    expect(aoSalvar).toHaveBeenLastCalledWith({ comentario: null });
    expect(aoFechar).not.toHaveBeenCalled();
    expect(campo()).toHaveDisplayValue('');
    expect(screen.queryByText('Apagar comentário')).toBeNull();
    await tocar('Salvar');
    expect(aoSalvar).toHaveBeenLastCalledWith({ grupos: ['peito', 'costas'] });
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('salvar com o campo limpo também pergunta, e leva os grupos junto', async () => {
    const { aoSalvar } = await abrir({ salvo: comentado, grupos: GRUPOS });
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Costas' }));
    await escrever('');
    await tocar('Salvar');
    expect(aoSalvar).not.toHaveBeenCalled();
    await tocar('Apagar');
    expect(aoSalvar).toHaveBeenCalledWith({ comentario: null, grupos: [] });
  });
});

describe('fechar', () => {
  it.each([
    ['Cancelar', () => fireEvent.press(screen.getByTestId('como-foi-cancelar'))],
    ['o véu', () => fireEvent.press(screen.getByTestId('veu', OCULTOS))],
  ])('por %s, com texto novo, pergunta antes de descartar', async (_, fechar) => {
    const { aoFechar } = await abrir();
    await escrever('Vento');
    await fechar();
    await passar(300);
    expect(aoFechar).not.toHaveBeenCalled();
    expect(screen.getByText('Descartar o que você mudou?')).toBeOnTheScreen();
    await tocar('Continuar aqui');
    expect(campo()).toHaveDisplayValue('Vento');
    await fechar();
    await passar(300);
    await tocar('Descartar');
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('sem nada mudado, fecha direto; e abrir de novo parte do que está salvo', async () => {
    const { aoFechar, folha } = await abrir();
    await escrever('Vento');
    await escrever('');
    await fireEvent.press(screen.getByTestId('como-foi-cancelar'));
    expect(aoFechar).toHaveBeenCalledTimes(1);
    await screen.rerender(folha({ aberta: false }));
    await passar(500);
    expect(screen.queryByTestId('comentario')).toBeNull();
    await screen.rerender(folha({ salvo: { comentario: 'Outro', grupos: [] } }));
    expect(campo()).toHaveDisplayValue('Outro');
  });
});

describe('teclado', () => {
  const daFolha = () => {
    // A folha é quem tem a altura máxima e a distância do fundo.
    let no = screen.getByTestId('rolagem-da-folha').parent;
    while (no && StyleSheet.flatten(no.props.style)?.maxHeight === undefined) no = no.parent;
    return StyleSheet.flatten(no?.props.style);
  };

  it('a folha sobe para cima dele e cabe até a área segura (UX-52)', async () => {
    await abrir();
    expect(daFolha()).toMatchObject({ bottom: 0, maxHeight: 667 * 0.9 });
    await teclado('keyboardWillShow', 407);
    expect(daFolha()).toMatchObject({ bottom: 260, maxHeight: 407 - 20 - 8 });
    await teclado('keyboardWillHide', 667);
    expect(daFolha()).toMatchObject({ bottom: 0 });
  });

  it('na corrida já abre; na musculação e com leitor de tela, não', async () => {
    const focar = jest
      .spyOn(TextInput.prototype as unknown as { focus: () => void }, 'focus')
      .mockImplementation(() => undefined);
    focar.mockClear();
    const leitor = jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
    await abrir({ grupos: GRUPOS });
    expect(focar).not.toHaveBeenCalled();
    await screen.unmount();
    leitor.mockResolvedValue(true);
    await abrir();
    expect(focar).not.toHaveBeenCalled();
    await screen.unmount();
    leitor.mockResolvedValue(false);
    await abrir();
    expect(focar).toHaveBeenCalledTimes(1);
  });
});
