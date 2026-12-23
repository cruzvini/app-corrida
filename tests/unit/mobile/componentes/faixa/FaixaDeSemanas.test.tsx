// A faixa do Hoje: uma marca por treino, o dia sem medida e as outras semanas (UX-55 a UX-60).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createRef } from 'react';
import { AccessibilityInfo } from 'react-native';

import {
  FaixaDeSemanas,
  vibrar,
  type DiaDaFaixa,
  type RefDaFaixa,
} from '../../../../../apps/mobile/src/componentes';
import * as ex from '../../../../../apps/mobile/src/galeria/exemplos';
import { cores } from '../../../../../apps/mobile/src/tema';
import { NOME_NA_FAIXA } from '../../../../../apps/mobile/src/textos/nomesCurtos';
import { usarAparelho } from '../../aparelho';

const OCULTOS = { includeHiddenElements: true };

beforeEach(() => {
  usarAparelho({ largura: 375, altura: 667 });
  jest.useFakeTimers();
  jest.spyOn(vibrar, 'selecao').mockImplementation(() => undefined);
  jest.mocked(AccessibilityInfo.announceForAccessibility).mockClear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const COLUNA = (375 - 24) / 7;

const LEVE: DiaDaFaixa = {
  chave: '2026-12-21',
  dia: 'Seg',
  numero: 21,
  medida: { numero: '7', unidade: 'km' },
  nomes: [NOME_NA_FAIXA.leve],
  rotuloDeAcessibilidade: 'Segunda, 21 de dezembro, leve, 7 quilômetros',
};

const semSemanas = () => {
  throw new Error('Não há semanas para montar.');
};
const soAbertura = (...dias: DiaDaFaixa[]) => (
  <FaixaDeSemanas
    aoAbrir={{ titulo: 'Só estes', dias }}
    quantas={0}
    posicaoDeHoje={0}
    semanaEm={semSemanas}
  />
);

describe('um dia', () => {
  it('abre com o toque, e o descanso não é tocável', async () => {
    const aoTocar = jest.fn();
    const descanso = {
      ...LEVE,
      chave: 'd',
      medida: null,
      nomes: [NOME_NA_FAIXA.descanso],
      rotuloDeAcessibilidade: 'Terça, 22 de dezembro, descanso',
    };
    await render(soAbertura({ ...LEVE, aoTocar }, descanso));
    await fireEvent.press(screen.getByRole('button', { name: /^Segunda/ }));
    expect(aoTocar).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /descanso/ })).toBeNull();
    expect(screen.getByLabelText('Terça, 22 de dezembro, descanso')).toBeOnTheScreen();
    expect(screen.queryByTestId('cabecalho-da-faixa')).toBeNull();
  });

  // Tabela "Uma marca por treino" do 2-ux.md (UX-56, DS-33).
  it.each([
    ['naoFeito', null, ['marca-0-naoFeito'], 'risco-na-medida'],
    ['naoFeito', 'feito', ['marca-0-naoFeito', 'marca-1-feito'], 'risco-na-medida'],
    [null, 'feito', ['marca-1-feito'], null],
    ['semResposta', 'naoFeito', ['marca-0-semResposta', 'marca-1-naoFeito'], 'risco-no-nome'],
  ] as const)('corrida %s e força %s', async (corrida, forca, marcas, risco) => {
    const nomes = [NOME_NA_FAIXA.leve, NOME_NA_FAIXA.superiores];
    await render(soAbertura({ ...LEVE, nomes, marcas: [corrida, forca] }));
    expect(screen.queryAllByTestId(/^marca-/).map(({ props }) => props.testID)).toEqual(marcas);
    expect(screen.queryAllByTestId(/^risco-/).map(({ props }) => props.testID)).toEqual(
      risco ? [risco] : [],
    );
    // As marcas vêm antes do dia da semana, no alto da coluna.
    const [primeiro] = screen.getByTestId('dia-2026-12-21').children;
    expect(primeiro).toHaveStyle({ minHeight: 16, marginBottom: 3 });
  });

  it('sem corrida, o ícone ocupa o lugar da distância, na cor do texto de apoio (DS-32)', async () => {
    const dia: DiaDaFaixa = {
      ...LEVE,
      medida: null,
      atividade: 'natacao',
      nomes: [NOME_NA_FAIXA.natacao],
    };
    await render(soAbertura(dia));
    const icone = () => screen.getByTestId('icone-natacao', OCULTOS);
    expect(icone()).toHaveProp('color', cores.claro.textoSecundario);
    expect(icone()).toHaveProp('width', 30);
    expect(screen.queryByText('km')).toBeNull();
    await screen.rerender(soAbertura({ ...dia, marcas: ['naoFeito'] }));
    expect(icone()).toHaveProp('color', cores.claro.contorno);
    expect(screen.getByTestId('risco-no-nome')).toBeOnTheScreen();
  });

  it.each([
    [1, '12,5', 'km', false],
    [1, '42,2', 'km', false],
    [1, '7,5', 'km', true],
    [1, '12', 'km', true],
    [1, '34', 'min', true],
    [1.3, '12,5', 'km', true],
  ])('com a letra em %d, "%s %s" mostra a unidade: %p', async (letra, numero, unidade, mostra) => {
    usarAparelho({ letra });
    await render(soAbertura({ ...LEVE, medida: { numero, unidade } }));
    expect(screen.queryByText(unidade) !== null).toBe(mostra);
  });

  it('o lugar do segundo nome existe sempre, para a altura não mudar', async () => {
    await render(soAbertura(LEVE));
    expect(screen.getByText('Leve')).toBeOnTheScreen();
    expect(screen.getAllByText('\u00A0')).toHaveLength(1);
  });

  it.each([
    ['claro', false],
    ['escuro', true],
  ] as const)('no tema %s, hoje tem borda: %p (DS-04)', async (tema, temBorda) => {
    usarAparelho({ tema });
    await render(soAbertura({ ...LEVE, dia: 'Hoje', hoje: true }));
    expect(screen.getByText('Hoje')).toHaveStyle({ color: cores[tema].sobreTopo });
    expect(screen.queryByTestId('borda-de-hoje') !== null).toBe(temBorda);
  });

  it('todo treino tem nome curto, e o puxado fica em negrito', () => {
    const puxados = Object.entries(NOME_NA_FAIXA).filter(([, { tom }]) => tom === 'puxada');
    expect(puxados.map(([tipo]) => tipo)).toEqual([
      'longao',
      'progressivo',
      'limiar',
      'intervalado',
      'ritmoDoObjetivo',
      'objetivo',
    ]);
    // Uma palavra só, que caiba na coluna.
    for (const { texto } of Object.values(NOME_NA_FAIXA)) expect(texto).toMatch(/^[\wÀ-ÿ]{4,9}$/);
  });
});

describe('outras semanas', () => {
  const faixa = (props: Partial<Parameters<typeof FaixaDeSemanas>[0]> = {}) => (
    <FaixaDeSemanas
      aoAbrir={{ titulo: ex.TITULO_DA_ABERTURA, dias: ex.diasDaAbertura() }}
      quantas={ex.SEMANAS}
      posicaoDeHoje={ex.POSICAO_DE_HOJE}
      semanaEm={ex.semanaDoExemplo}
      {...props}
    />
  );
  const anterior = () => screen.getByRole('button', { name: 'Semana anterior' });
  const proxima = () => screen.getByRole('button', { name: 'Próxima semana' });
  const passar = (tempo: number) => act(async () => jest.advanceTimersByTime(tempo));
  const rolarAte = async (dias: number) => {
    await fireEvent.scroll(screen.getByTestId('faixa'), {
      nativeEvent: { contentOffset: { x: dias * COLUNA, y: 0 } },
    });
  };
  /** Arrasta, solta e espera a rolagem parar. */
  const arrastarAte = async (dias: number) => {
    const tira = screen.getByTestId('faixa');
    await fireEvent(tira, 'scrollBeginDrag');
    await rolarAte(dias);
    await passar(500);
    expect(vibrar.selecao).not.toHaveBeenCalled();
    await fireEvent(tira, 'scrollEndDrag');
    await passar(500);
  };

  it('abre com hoje no meio, e as setas levam às semanas vizinhas', async () => {
    await render(faixa());
    expect(screen.getByText('26 fev a 4 mar')).toBeOnTheScreen();
    expect(screen.queryByText('Voltar a hoje')).toBeNull();
    await fireEvent.press(proxima());
    expect(screen.getByText('Semana 9, 1 a 7 mar')).toBeOnTheScreen();
    // Hoje, 1 de março, continua à vista.
    expect(screen.queryByText('Voltar a hoje')).toBeNull();
    await fireEvent.press(proxima());
    expect(screen.getByText('Semana 10, 8 a 14 mar')).toBeOnTheScreen();
    expect(screen.getByText('Voltar a hoje')).toBeOnTheScreen();
    expect(vibrar.selecao).toHaveBeenCalledTimes(2);
  });

  it('a seta anuncia a semana, e "Voltar a hoje" diz que voltou (UX-60)', async () => {
    const falar = jest.mocked(AccessibilityInfo.announceForAccessibility);
    await render(faixa());
    await fireEvent.press(anterior());
    expect(falar).toHaveBeenLastCalledWith('Semana 8, 22 a 28 fev');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Semana 8, 22 a 28 fev. Voltar a hoje' }),
    );
    expect(falar).toHaveBeenLastCalledWith('De volta a hoje');
    expect(screen.getByText('26 fev a 4 mar')).toBeOnTheScreen();
  });

  it('só os dias da parada atual entram na leitura', async () => {
    await render(faixa());
    const lidos = () =>
      screen.getAllByLabelText(/^(Hoje, )?\S{3}, \d+\./).map(({ props }) => props.testID);
    expect(lidos()).toEqual(ex.diasDaAbertura().map(({ chave }) => `dia-${chave}`));
    await fireEvent.press(anterior());
    expect(lidos()).toEqual(ex.semanaDoExemplo(7).dias.map(({ chave }) => `dia-${chave}`));
  });

  it('no limite, a seta fica no lugar, apagada e sem efeito (UX-58)', async () => {
    await render(faixa({ quantas: 9 }));
    await fireEvent.press(proxima());
    expect(proxima()).toBeDisabled();
    await fireEvent.press(proxima());
    expect(screen.getByText('Semana 9, 1 a 7 mar')).toBeOnTheScreen();
    expect(anterior()).toBeEnabled();
  });

  it('pede só as semanas perto da tela', async () => {
    const semanaEm = jest.fn((posicao: number) => ex.semanaDoExemplo(posicao));
    await render(faixa({ semanaEm }));
    expect([...new Set(semanaEm.mock.calls.map(([i]) => i))].sort()).toEqual([6, 7, 8, 9]);
  });

  it('o dedo leva a qualquer semana, com uma vibração só, ao parar', async () => {
    await render(faixa());
    await arrastarAte(4 * 7 + 0.1);
    expect(screen.getByText('Semana 5, 1 a 7 fev')).toBeOnTheScreen();
    expect(vibrar.selecao).toHaveBeenCalledTimes(1);
    // Quem lê a tela não pediu a semana: só a seta anuncia.
    expect(AccessibilityInfo.announceForAccessibility).not.toHaveBeenCalled();
  });

  it('um arrasto curto volta para onde estava', async () => {
    await render(faixa());
    await arrastarAte(ex.POSICAO_DE_HOJE - 3 + 1);
    expect(screen.getByText('26 fev a 4 mar')).toBeOnTheScreen();
    expect(vibrar.selecao).not.toHaveBeenCalled();
  });

  it('semana sem os dias: os números apagados, sem toque, e o que se sabe dela', async () => {
    await render(faixa());
    await fireEvent.press(proxima());
    await fireEvent.press(proxima());
    expect(screen.getByText('29 km, longão de 10 km')).toBeOnTheScreen();
    expect(screen.getByText('Os treinos de cada dia aparecem uma semana antes.')).toBeOnTheScreen();
    const dia = screen.getByTestId('dia-2027-03-08', OCULTOS);
    expect(dia).toBeDisabled();
    expect(screen.queryByLabelText('Seg, 8. descanso')).toBeNull();
  });

  it('a aba Hoje volta a hoje pela referência, e sem sair do lugar não vibra', async () => {
    const ref = createRef<RefDaFaixa>();
    await render(faixa({ ref }));
    await act(async () => ref.current?.voltarAHoje());
    expect(vibrar.selecao).not.toHaveBeenCalled();
    await fireEvent.press(anterior());
    await act(async () => ref.current?.voltarAHoje());
    expect(screen.getByText('26 fev a 4 mar')).toBeOnTheScreen();
  });

  it('quando o dia vira, volta a hoje', async () => {
    await render(faixa());
    await fireEvent.press(anterior());
    await screen.rerender(
      faixa({
        posicaoDeHoje: ex.POSICAO_DE_HOJE + 1,
        aoAbrir: { titulo: '27 fev a 5 mar', dias: ex.diasDaAbertura() },
      }),
    );
    expect(screen.getByText('27 fev a 5 mar')).toBeOnTheScreen();
  });

  it('a partir de 130%, a semana rola por dentro, e as setas trocam a semana', async () => {
    usarAparelho({ largura: 375, altura: 667, letra: 1.3 });
    await render(faixa());
    expect(screen.getByTestId('dia-2027-03-01')).toHaveStyle({ width: 100 });
    expect(screen.queryByTestId('dia-2027-02-22')).toBeNull();
    await fireEvent.press(anterior());
    expect(screen.getByText('Semana 8, 22 a 28 fev')).toBeOnTheScreen();
    expect(screen.getByTestId('dia-2027-02-22')).toBeOnTheScreen();
    await fireEvent.press(proxima());
    await fireEvent.press(proxima());
    expect(screen.getByText('29 km, longão de 10 km')).toBeOnTheScreen();
    await screen.unmount();
    usarAparelho({ largura: 375, altura: 667, letra: 2 });
    await render(faixa());
    expect(screen.getByTestId('dia-2027-03-01')).toHaveStyle({ width: 112 });
  });

  it.each([
    [1, 44],
    [1.3, 49.4],
    [2, 57],
  ])('com a letra em %d, o cabeçalho tem %d em toda parada (DS-36)', async (letra, altura) => {
    usarAparelho({ largura: 375, altura: 667, letra });
    await render(faixa());
    const cabecalho = () => screen.getByTestId('cabecalho-da-faixa');
    expect(cabecalho()).toHaveStyle({ height: altura });
    await fireEvent.press(anterior());
    expect(cabecalho()).toHaveStyle({ height: altura });
  });
});
