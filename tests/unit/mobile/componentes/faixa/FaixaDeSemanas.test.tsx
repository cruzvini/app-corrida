// A faixa do Hoje: as quatro linhas de cada dia (UX-72 a UX-81) e as outras semanas (UX-58 a UX-60).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { createRef } from 'react';
import { AccessibilityInfo, StyleSheet, type ViewStyle } from 'react-native';

import {
  FaixaDeSemanas,
  MarcaDaSituacao,
  vibrar,
  type DiaDaFaixa,
  type RefDaFaixa,
} from '../../../../../apps/mobile/src/componentes';
import * as ex from '../../../../../apps/mobile/src/galeria/exemplos';
import { cores } from '../../../../../apps/mobile/src/tema';
import {
  APP_FECHADO_NA_FAIXA,
  NOME_NA_FAIXA,
  SEM_PLANO_NA_FAIXA,
} from '../../../../../apps/mobile/src/textos/nomesCurtos';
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
  destaque: { medida: { numero: '7', unidade: 'km' } },
  nome: NOME_NA_FAIXA.leve,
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
      destaque: null,
      nome: NOME_NA_FAIXA.descanso,
      rotuloDeAcessibilidade: 'Terça, 22 de dezembro, descanso',
    };
    await render(soAbertura({ ...LEVE, aoTocar }, descanso));
    await fireEvent.press(screen.getByRole('button', { name: /^Segunda/ }));
    expect(aoTocar).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /descanso/ })).toBeNull();
    expect(screen.getByLabelText('Terça, 22 de dezembro, descanso')).toBeOnTheScreen();
    expect(screen.queryByTestId('cabecalho-da-faixa')).toBeNull();
  });

  /** O que há em cada linha da coluna: textos e desenhos, com o tamanho. */
  const linhas = (coluna = screen.getByTestId('dia-2026-12-21')) =>
    ['data', 'destaque', 'nome', 'segundo'].map((linha) => {
      const achado = within(coluna).queryByTestId(`linha-${linha}`);
      const partes: string[] = [];
      const andar = (no: unknown): void => {
        if (typeof no === 'string') partes.push(no);
        else if (Array.isArray(no)) no.forEach(andar);
        else if (no && typeof no === 'object' && 'props' in no) {
          const { testID, width } = no.props as { testID?: string; width?: number };
          if (testID?.startsWith('icone-')) partes.push(`${testID.slice(6)} ${width}`);
          else if ('children' in no) andar(no.children);
        }
      };
      andar(achado?.toJSON());
      return partes.join('');
    });
  const comDestaque = (dia: Partial<DiaDaFaixa>) => soAbertura({ ...LEVE, ...dia });

  // Tabela "Todos os estados" do 2-ux.md (UX-72 a UX-74, DS-50).
  it.each<[string, Partial<DiaDaFaixa>, string[]]>([
    ['corrida prevista', {}, ['Seg 21', '7', 'Leve', '']],
    [
      'corrida e caminhada',
      {
        destaque: { medida: { numero: '34', unidade: 'min' } },
        nome: NOME_NA_FAIXA.corridaECaminhada,
      },
      ['Seg 21', '34min', 'Corrida', ''],
    ],
    [
      'só outra atividade',
      { destaque: { atividade: 'natacao' }, nome: NOME_NA_FAIXA.natacao },
      ['Seg 21', 'natacao 30', 'Natação', ''],
    ],
    ['feito', { destaque: { marca: 'feito' } }, ['Seg 21', 'feito 28', 'Leve', '']],
    [
      'sem resposta',
      { destaque: { marca: 'semResposta' } },
      ['Seg 21', 'semResposta 28', 'Leve', ''],
    ],
    [
      'não feito com outra atividade feita',
      { destaque: { marca: 'naoFeito' }, segundo: { desenho: 'musculacao', marca: 'feito' } },
      ['Seg 21', 'naoFeito 28', 'Leve', 'musculacao 18feito 16'],
    ],
    [
      'com outra atividade prevista',
      { segundo: { desenho: 'musculacao', marca: null } },
      ['Seg 21', '7', 'Leve', 'musculacao 18'],
    ],
    [
      'com outra corrida, não feita',
      { nome: NOME_NA_FAIXA.longao, segundo: { desenho: 'corrida', marca: 'naoFeito' } },
      ['Seg 21', '7', 'Longão', 'corrida 18naoFeito 16'],
    ],
    ['descanso', { destaque: null, nome: NOME_NA_FAIXA.descanso }, ['Seg 21', '', 'Descanso', '']],
    ['sem plano', { destaque: null, nome: SEM_PLANO_NA_FAIXA }, ['Seg 21', '', 'Sem', 'plano']],
    [
      'app fechado',
      { destaque: null, nome: APP_FECHADO_NA_FAIXA },
      ['Seg 21', '', 'App', 'fechado'],
    ],
    ['ainda sem detalhe', { destaque: null, nome: null }, ['Seg 21', '', '', '']],
    ['hoje, sem o número', { dia: 'Hoje', hoje: true }, ['Hoje', '7', 'Leve', '']],
  ])('%s', async (_, dia, esperado) => {
    await render(comDestaque(dia));
    expect(linhas()).toEqual(esperado);
  });

  it.each([
    [1, 104],
    // Abaixo de 130%, as colunas ficam no tamanho padrão (DS-57).
    [0.85, 104],
    [1.24, 104],
    [1.3, 128.6],
    [2, 169],
  ])(
    'com a letra em %d, a coluna tem %d com qualquer conteúdo (DS-49, DS-58)',
    async (letra, altura) => {
      usarAparelho({ largura: 375, altura: 667, letra });
      const conteudos: Partial<DiaDaFaixa>[] = [
        {},
        { destaque: { marca: 'naoFeito' }, segundo: { desenho: 'corrida', marca: 'feito' } },
        { destaque: { atividade: 'natacao' }, nome: NOME_NA_FAIXA.natacao },
        { destaque: null, nome: SEM_PLANO_NA_FAIXA },
        { destaque: null, nome: null },
      ];
      await render(soAbertura(...conteudos.map((dia, i) => ({ ...LEVE, ...dia, chave: `d${i}` }))));
      const medidaDe = (
        elemento: ReturnType<typeof screen.getByTestId>,
        ...campos: (keyof ViewStyle)[]
      ) => {
        const estilo: ViewStyle = StyleSheet.flatten(elemento.props['style']);
        return campos.reduce((soma, campo) => soma + Number(estilo[campo] ?? 0), 0);
      };
      const alturas = conteudos.map((_, i) => {
        const coluna = screen.getByTestId(`dia-d${i}`);
        return ['data', 'destaque', 'nome', 'segundo'].reduce(
          (soma, linha) =>
            soma +
            medidaDe(
              within(coluna).getByTestId(`linha-${linha}`),
              'height',
              'marginTop',
              'marginBottom',
            ),
          2 * medidaDe(coluna, 'paddingVertical'),
        );
      });
      for (const total of alturas) expect(total).toBeCloseTo(altura);
    },
  );

  it('entre 100 e 130%, a letra e os ícones da coluna não crescem; a partir daí, sim (DS-57)', async () => {
    const dia = { ...LEVE, segundo: { desenho: 'musculacao', marca: 'feito' } } as const;
    const nome = () => screen.getByText('Leve');
    const icone = () => screen.getByTestId('icone-musculacao', OCULTOS);
    usarAparelho({ largura: 375, letra: 1.24 });
    await render(soAbertura(dia));
    expect(nome()).toHaveProp('allowFontScaling', false);
    expect(icone()).toHaveProp('width', 18);
    await screen.unmount();
    usarAparelho({ largura: 375, letra: 1.3 });
    await render(soAbertura(dia));
    expect(nome()).toHaveProp('allowFontScaling', true);
    expect(icone().props['width']).toBeCloseTo(23.4);
  });

  it.each([1, 1.3, 2])(
    'com a letra em %d, "km" não aparece, e "min" sim (UX-75)',
    async (letra) => {
      usarAparelho({ letra });
      await render(
        soAbertura({ ...LEVE, destaque: { medida: { numero: '12,5', unidade: 'km' } } }),
      );
      expect(screen.getByText('12,5')).toBeOnTheScreen();
      expect(screen.queryByText('km')).toBeNull();
      await screen.rerender(
        soAbertura({ ...LEVE, destaque: { medida: { numero: '34', unidade: 'min' } } }),
      );
      expect(screen.getByText('min')).toHaveStyle({ fontSize: 11, letterSpacing: -0.2 });
    },
  );

  it('o X é forte nos dois tamanhos da faixa, e fino nas listas (DS-54 e DS-66)', async () => {
    const tracos = () =>
      screen
        .getAllByTestId('icone-naoFeito', OCULTOS)
        .map((icone) => JSON.stringify(icone.toJSON()).match(/"d":"([^"]+)"/)?.[1]);
    await render(
      soAbertura({
        ...LEVE,
        destaque: { marca: 'naoFeito' },
        segundo: { desenho: 'musculacao', marca: 'naoFeito' },
      }),
    );
    const naFaixa = tracos();
    expect(naFaixa).toHaveLength(2);
    expect(naFaixa[0]).toBeTruthy();
    expect(new Set(naFaixa).size).toBe(1);
    await screen.unmount();
    await render(<MarcaDaSituacao situacao="naoFeito" tamanho={16} />);
    expect(tracos()[0]).toBeTruthy();
    expect(tracos()[0]).not.toBe(naFaixa[0]);
  });

  it('só nome de corrida usa 13; o puxado é mais forte, e o resto é menor e apagado (DS-56)', async () => {
    const semLetra = { destaque: null, segundo: null };
    await render(
      soAbertura(
        { ...LEVE, ...semLetra, chave: 'a' },
        { ...LEVE, ...semLetra, chave: 'b', nome: NOME_NA_FAIXA.intervalado },
        { ...LEVE, ...semLetra, chave: 'c', nome: NOME_NA_FAIXA.ciclismo },
        { ...LEVE, ...semLetra, chave: 'd', nome: SEM_PLANO_NA_FAIXA },
      ),
    );
    const { texto, textoSecundario } = cores.claro;
    const forte = 'Barlow_600SemiBold';
    expect(screen.getByText('Leve')).toHaveStyle({ fontSize: 13, color: texto });
    expect(screen.getByText('Tiros')).toHaveStyle({
      fontSize: 13,
      color: texto,
      fontFamily: forte,
    });
    for (const nome of ['Bike', 'Sem', 'plano']) {
      expect(screen.getByText(nome)).toHaveStyle({ fontSize: 11, color: textoSecundario });
    }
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
