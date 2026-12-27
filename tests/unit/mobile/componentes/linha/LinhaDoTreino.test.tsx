// Marcar como feito: a linha enche e só então "Feito" entra, no alto, e o chão troca (ADRs 0242, 0253
// e 0274).
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet } from 'react-native';

import {
  Botao,
  LinhaDoTreino,
  SituacaoNaBarra,
  TreinoNoTopo,
  useSituacaoMostrada,
  type Atividade,
  type Trecho,
} from '../../../../../apps/mobile/src/componentes';
import { antigo, limiar } from '../../../../../apps/mobile/src/galeria/exemplos';
import { cores, duracao } from '../../../../../apps/mobile/src/tema';
import { NOMES_DAS_SITUACOES } from '../../../../../apps/mobile/src/textos';
import { ROTULOS_DAS_RAIAS } from '../../../../../apps/mobile/src/textos/nomesCurtos';
import { usarAparelho } from '../../aparelho';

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
  usarAparelho({ largura: 375, altura: 667 });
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

type Props = {
  comecaFeito?: boolean;
  trechos?: readonly Trecho[];
  raias?: boolean;
  atividade?: Atividade;
};

function Treino({ comecaFeito = false, trechos = LEVE, raias = false, atividade }: Props) {
  const [feito, setFeito] = useState(comecaFeito);
  const situacao = feito ? 'feito' : 'previsto';
  const { mostrada, animar, aoEncher } = useSituacaoMostrada('leve', situacao);
  return (
    <TreinoNoTopo
      cabeca={<SituacaoNaBarra situacao={mostrada} nomes={NOMES_DAS_SITUACOES} animar={animar} />}
      trechos={trechos}
      atividade={atividade}
      situacao={situacao}
      mostrada={mostrada}
      aoEncher={aoEncher}
      {...(raias ? { raias: ROTULOS_DAS_RAIAS } : null)}
      feito={<Botao rotulo="Desmarcar" aoTocar={() => setFeito(false)} />}
    >
      <Botao rotulo="Marcar como feito" aoTocar={() => setFeito(true)} />
    </TreinoNoTopo>
  );
}

describe('TreinoNoTopo', () => {
  it('troca os botões por "Feito" só depois que a linha enche', async () => {
    await render(<Treino />);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));

    // O estado já mudou; a aparência espera a linha.
    expect(screen.getByTestId('linha-do-treino-feito', OCULTOS)).toBeOnTheScreen();
    expect(screen.queryByText('Feito', OCULTOS)).toBeNull();
    expect(animacoes.map(({ duracao: tempo }) => tempo)).toEqual([duracao.encher]);

    await animacoes[0]?.terminar();
    expect(screen.getByText('Feito', OCULTOS)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Marcar como feito' })).toBeNull();
  });

  it('desmarcar volta na hora, sem percurso', async () => {
    await render(<Treino comecaFeito />);
    await fireEvent.press(screen.getByRole('button', { name: 'Desmarcar' }));
    expect(screen.queryByText('Feito', OCULTOS)).toBeNull();
    expect(screen.getByRole('button', { name: 'Marcar como feito' })).toBeOnTheScreen();
  });

  it('marcar, desmarcar e marcar de novo termina em "Feito"', async () => {
    await render(<Treino />);
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
    await animacoes.at(-1)?.terminar();
    await fireEvent.press(screen.getByRole('button', { name: 'Desmarcar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
    expect(screen.queryByText('Feito', OCULTOS)).toBeNull();
    await animacoes.at(-1)?.terminar();
    expect(screen.getByText('Feito', OCULTOS)).toBeOnTheScreen();
  });

  it('o sinal entra em 220 ms, depois da linha, e no movimento reduzido só aparece', async () => {
    const entrada = async () => {
      await render(<Treino />);
      await act(async () => undefined);
      await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
      await animacoes.at(-1)?.terminar();
      const { duracao: tempo } = animacoes.at(-1)!;
      const sinal = screen.getByTestId('sinal-da-situacao', OCULTOS);
      const crescendo = StyleSheet.flatten(sinal.props.style).transform.length > 0;
      await screen.unmount();
      return { tempo, crescendo };
    };
    expect(await entrada()).toEqual({ tempo: duracao.abrir, crescendo: true });
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    expect(await entrada()).toEqual({ tempo: duracao.abrir, crescendo: false });
  });

  it('CA-131: com o treino feito, a linha é a última coisa do topo', async () => {
    await render(<Treino comecaFeito />);
    const linha = screen.getByTestId('linha-do-treino-feito', OCULTOS);
    const doTopo = linha.parent?.parent?.parent;
    const ultimo = doTopo?.children.at(-1);
    expect(
      typeof ultimo === 'object' && within(ultimo).getByTestId('linha-do-treino-feito', OCULTOS),
    ).toBe(linha);
  });

  it('treino que já estava feito abre parado, com "Feito" na tela', async () => {
    await render(<Treino comecaFeito />);
    expect(screen.getByText('Feito', OCULTOS)).toBeOnTheScreen();
    expect(animacoes).toHaveLength(0);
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
    const [desenho] = screen.getByTestId('linha-do-treino-previsto', OCULTOS).children;
    expect(desenho).toHaveStyle({ height: 8 });
  });
});

describe('no detalhe', () => {
  it('a corrida com zona corre nas raias, e marcar enche do mesmo jeito', async () => {
    await render(<Treino trechos={limiar.trechos} raias />);
    expect(screen.getByTestId('raias-previsto', OCULTOS)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
    expect(screen.getByTestId('raias-feito', OCULTOS)).toBeOnTheScreen();
    // A barra continua com a situação anterior até a linha encher.
    expect(screen.getByText('Previsto', OCULTOS)).toBeOnTheScreen();
    expect(screen.queryByText('Feito', OCULTOS)).toBeNull();
    await animacoes[0]?.terminar();
    expect(screen.getByText('Feito', OCULTOS)).toBeOnTheScreen();
  });

  it('treino de antes da entrega 002, sem zona, usa a linha solta e não tem legenda (RN-69)', async () => {
    await render(<Treino trechos={antigo.trechos} raias />);
    expect(screen.queryByTestId('raias-previsto', OCULTOS)).toBeNull();
    expect(screen.queryByText(ROTULOS_DAS_RAIAS.legenda, OCULTOS)).toBeNull();
    expect(screen.getByTestId('linha-do-treino-previsto', OCULTOS)).toBeOnTheScreen();
  });

  it('outra atividade desenha a própria linha, e marcar enche como na corrida (DS-31)', async () => {
    await render(<Treino trechos={[]} atividade="musculacao" raias />);
    expect(screen.getByTestId('linha-da-atividade-previsto', OCULTOS)).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Marcar como feito' }));
    expect(screen.queryByText('Feito', OCULTOS)).toBeNull();
    await animacoes[0]?.terminar();
    expect(screen.getByTestId('linha-da-atividade-feito', OCULTOS)).toBeOnTheScreen();
    expect(screen.getByText('Feito', OCULTOS)).toBeOnTheScreen();
  });

  it('com corrida no dia, a atividade não muda a linha', async () => {
    await render(<Treino atividade="natacao" />);
    expect(screen.queryByTestId('linha-da-atividade-previsto', OCULTOS)).toBeNull();
    expect(screen.getByTestId('linha-do-treino-previsto', OCULTOS)).toBeOnTheScreen();
  });
});

describe('Raias', () => {
  const raia = (numero: number) => screen.getByTestId(`raia-${numero}`, OCULTOS);

  it('acende o rótulo só das zonas do treino, e o trote não acende nenhum', async () => {
    await render(<Treino trechos={limiar.trechos} raias />);
    const acesas = [5, 4, 3, 2, 1].filter((numero) => {
      const texto = screen.getByText(String(numero), OCULTOS);
      return texto.props.style.flat(3).some((e: { color?: string }) => e?.color === '#FFFFFF');
    });
    expect(acesas).toEqual([4, 2, 1]);
    expect(cores.claro.sobreTopo).toBe('#FFFFFF');
  });

  it('fica fora do leitor de tela: os blocos dizem tudo', async () => {
    await render(<Treino trechos={limiar.trechos} raias />);
    expect(screen.queryByTestId('raias-previsto')).toBeNull();
  });

  it('a partir de 130%, saem os nomes e ficam os números, e a raia não cresce', async () => {
    usarAparelho({ largura: 375, altura: 667, letra: 1.3 });
    await render(<Treino trechos={limiar.trechos} raias />);
    expect(screen.queryByText('Muito forte', OCULTOS)).toBeNull();
    expect(screen.getByText('5', OCULTOS)).toBeOnTheScreen();
    expect(raia(5)).toHaveStyle({ height: 28 });
  });
});
