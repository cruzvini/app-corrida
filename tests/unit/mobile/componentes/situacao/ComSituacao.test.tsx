// "Feito" e "Não feito" na linha do nome, no Hoje, e na barra, no detalhe (ADR 0274). No Jest não há
// layout: cada teste diz as larguras.
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen, within } from '@testing-library/react-native';

import {
  ComSituacao,
  MarcaDaSituacao,
  Medida,
  NomeDaAtividade,
  SituacaoNaBarra,
  TituloComSeta,
  Topo,
  type Situacao,
} from '../../../../../apps/mobile/src/componentes';
import { cores } from '../../../../../apps/mobile/src/tema';
import { NOMES_DAS_SITUACOES } from '../../../../../apps/mobile/src/textos';
import { usarAparelho } from '../../aparelho';

/** A situação está no rótulo do treino: a da tela fica fora do leitor. */
const OCULTOS = { includeHiddenElements: true };

beforeEach(() => usarAparelho({ largura: 375, altura: 667 }));
afterEach(() => {
  jest.restoreAllMocks();
});

type Props = { situacao: Situacao; mostrada?: Situacao; atividade?: boolean };

function Cabeca({ situacao, mostrada = situacao, atividade = false }: Props) {
  return (
    <Topo>
      <ComSituacao
        situacao={situacao}
        mostrada={mostrada}
        animar={false}
        nomes={NOMES_DAS_SITUACOES}
      >
        {atividade ? (
          <NomeDaAtividade nome="Superiores" apoio="Hoje não tem corrida." />
        ) : (
          <>
            <TituloComSeta titulo="Leve" />
            <Medida
              numero="7"
              unidade="km"
              apoio="cerca de 50 min"
              soOEspacoDoApoio={situacao !== 'previsto'}
            />
          </>
        )}
      </ComSituacao>
    </Topo>
  );
}

const medir = (testID: string, width: number, y = 0) =>
  fireEvent(screen.getByTestId(testID, OCULTOS), 'layout', {
    nativeEvent: { layout: { x: 0, y, width, height: 30 } },
  });
const naLinha = (vaga: string) =>
  within(screen.getByTestId(`vaga-${vaga}`, OCULTOS)).queryByTestId('situacao-do-treino', OCULTOS);

describe('no Hoje', () => {
  it('CA-131: "Feito" entra na linha do nome, com o sinal, na letra e na cor dele', async () => {
    await render(<Cabeca situacao="feito" />);
    // Enquanto não sabe onde cabe, não aparece.
    expect(screen.queryByTestId('situacao-do-treino', OCULTOS)).toBeNull();
    await medir('vaga-nome', 80);
    await medir('situacao-escondida', 71);
    expect(naLinha('nome')).not.toBeNull();
    const nome = screen.getByText('Leve', OCULTOS);
    const feito = screen.getByText('Feito', OCULTOS);
    const letraDe = (texto: typeof nome) => texto.props.style.flat(3)[0].fontSize;
    expect(letraDe(feito)).toBe(letraDe(nome));
    expect(feito).toHaveStyle({ color: cores.claro.sobreTopo });
    // CA-143: o verde só no disco.
    expect(screen.getByTestId('icone-feito', OCULTOS)).toHaveProp('color', cores.claro.feito);
  });

  it('CA-140: "Não feito" usa a mesma lista de lugares, sem verde e com o X forte', async () => {
    await render(<Cabeca atividade situacao="naoFeito" />);
    await medir('vaga-nome', 252);
    await medir('vaga-medida', 160);
    await medir('situacao-escondida', 110);
    expect(naLinha('nome')).toBeNull();
    expect(naLinha('medida')).not.toBeNull();
    const sinal = screen.getByTestId('icone-naoFeito', OCULTOS);
    expect(sinal).toHaveProp('color', cores.claro.sobreTopoSecundario);
    // DS-66: o X é forte, e não o fino das listas.
    const tracoDe = (icone: typeof sinal) =>
      JSON.stringify(icone.toJSON()).match(/"d":"([^"]+)"/)?.[1];
    const noTopo = tracoDe(sinal);
    await screen.unmount();
    await render(<MarcaDaSituacao situacao="naoFeito" tamanho={16} />);
    expect(noTopo).toBeTruthy();
    expect(noTopo).not.toBe(tracoDe(screen.getByTestId('icone-naoFeito', OCULTOS)));
  });

  it('P-502: na corrida, "Não feito" que não cabe em lugar nenhum abre uma linha só dele', async () => {
    await render(<Cabeca situacao="naoFeito" />);
    await medir('vaga-nome', 330);
    await medir('vaga-medida', 330);
    await medir('situacao-escondida', 110);
    expect(screen.getByTestId('situacao-do-treino', OCULTOS)).toBeOnTheScreen();
    expect(naLinha('nome')).toBeNull();
    expect(naLinha('medida')).toBeNull();
    expect(naLinha('duracao')).toBeNull();
  });

  it('o lugar é escolhido no toque, e "Feito" só aparece depois da linha', async () => {
    await render(<Cabeca atividade situacao="feito" mostrada="previsto" />);
    await medir('vaga-nome', 330);
    await medir('vaga-medida', 330);
    await medir('situacao-escondida', 100);
    // Já ocupa a linha própria, para o desenho não descer depois de encher.
    expect(screen.getByTestId('situacao-escondida', OCULTOS)).toHaveStyle({ opacity: 0 });
    await screen.rerender(<Cabeca atividade situacao="feito" />);
    expect(screen.getByTestId('situacao-do-treino', OCULTOS)).toBeOnTheScreen();
    expect(naLinha('nome')).toBeNull();
    expect(naLinha('medida')).toBeNull();
  });

  it('CA-133: desmarcar tira "Feito" na hora', async () => {
    await render(<Cabeca situacao="feito" />);
    await medir('vaga-nome', 80);
    await medir('situacao-escondida', 71);
    await screen.rerender(<Cabeca situacao="previsto" />);
    expect(screen.queryByText('Feito', OCULTOS)).toBeNull();
  });

  it('CA-144: no previsto, não há situação nem espaço para ela', async () => {
    await render(<Cabeca situacao="previsto" />);
    await medir('vaga-nome', 80);
    expect(screen.queryByTestId('situacao-escondida', OCULTOS)).toBeNull();
    expect(screen.getByText('cerca de 50 min')).toBeOnTheScreen();
  });

  it('RN-107: depois da resposta, a estimativa some e o espaço dela fica', async () => {
    await render(<Cabeca situacao="feito" />);
    const estimativa = screen.getByText('cerca de 50 min', OCULTOS);
    expect(estimativa.parent).toHaveStyle({ opacity: 0 });
    // Nem o leitor de tela a encontra.
    expect(screen.queryByText('cerca de 50 min')).toBeNull();
  });
});

describe('na barra do detalhe', () => {
  const naBarra = async (situacao: Situacao) => {
    await render(<SituacaoNaBarra situacao={situacao} nomes={NOMES_DAS_SITUACOES} />);
    const { minWidth } = screen.getByTestId(`situacao-${situacao}`).props.style[1];
    const sinal = screen.queryByTestId('sinal-da-situacao', OCULTOS) !== null;
    await screen.unmount();
    return { minWidth, sinal };
  };

  it('DS-65: as quatro reservam a mesma largura, e só "Previsto" não tem sinal', async () => {
    expect(await naBarra('previsto')).toEqual({ minWidth: 153, sinal: false });
    for (const situacao of ['feito', 'naoFeito', 'semResposta'] as const) {
      expect(await naBarra(situacao)).toEqual({ minWidth: 153, sinal: true });
    }
  });

  it('sinal, palavra e vão crescem juntos, até 1,5', async () => {
    usarAparelho({ largura: 375, altura: 667, letra: 2 });
    expect((await naBarra('feito')).minWidth).toBe(229.5);
    await render(<SituacaoNaBarra situacao="feito" nomes={NOMES_DAS_SITUACOES} />);
    expect(screen.getByTestId('icone-feito', OCULTOS)).toHaveStyle({ width: 33 });
  });
});
