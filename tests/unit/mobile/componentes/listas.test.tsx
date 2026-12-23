// Faixa, linhas de lista, antes e depois e gráfico, com a letra normal e a grande.
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import {
  AntesEDepois,
  Botao,
  FaixaDeSeteDias,
  GraficoDeVolume,
  LinhaComAcoes,
  LinhaDeBloco,
  LinhaDeDado,
  LinhaDeLista,
  LinhaDeResposta,
  Medida,
  ParDeAcoes,
  type Corrida,
  type DiaDaFaixa,
} from '../../../../apps/mobile/src/componentes';
import { medidas } from '../../../../apps/mobile/src/tema';
import { usarAparelho } from '../aparelho';

const OCULTOS = { includeHiddenElements: true };
const nada = () => undefined;
const leve = (tamanho: number): Corrida => ({ trechos: [{ esforco: 'leve', tamanho }] });

/** Letra do sistema em 100%, 130% ou 200%. */
const comLetra = (letra: number) => usarAparelho({ letra });

beforeEach(() => {
  usarAparelho();
});

afterEach(() => {
  jest.restoreAllMocks();
});

const DIAS: DiaDaFaixa[] = [
  {
    chave: '2026-12-21',
    dia: 'Seg',
    numero: 21,
    figura: { tipo: 'corrida', corrida: leve(32), situacao: 'semResposta' },
    medida: '32 km',
    marca: 'semResposta',
    rotuloDeAcessibilidade: 'Segunda, 21 de dezembro, longão, 32 quilômetros, sem resposta',
    aoTocar: jest.fn(),
  },
  {
    chave: '2026-12-22',
    dia: 'Ter',
    numero: 22,
    hoje: true,
    figura: { tipo: 'atividade', atividade: 'natacao' },
    rotuloDeAcessibilidade: 'Hoje, terça, 22 de dezembro, natação',
    aoTocar: jest.fn(),
  },
  {
    chave: '2026-12-23',
    dia: 'Qua',
    numero: 23,
    medida: '–',
    rotuloDeAcessibilidade: 'Quarta, 23 de dezembro, descanso',
  },
];

describe('FaixaDeSeteDias', () => {
  it('abre o dia com treino, e o descanso não é tocável', async () => {
    await render(<FaixaDeSeteDias dias={DIAS} />);
    await fireEvent.press(screen.getByRole('button', { name: /^Segunda/ }));
    expect(DIAS[0]?.aoTocar).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: /descanso/ })).toBeNull();
    expect(screen.getByLabelText('Quarta, 23 de dezembro, descanso')).toBeOnTheScreen();
  });

  it('mostra a situação pela forma da marca e a outra atividade pelo ícone', async () => {
    await render(<FaixaDeSeteDias dias={DIAS} />);
    expect(screen.getByTestId('icone-semResposta', OCULTOS)).toBeOnTheScreen();
    expect(screen.getByTestId('icone-natacao', OCULTOS)).toBeOnTheScreen();
  });

  it('encolhe a semana para o longão caber na coluna', async () => {
    await render(<FaixaDeSeteDias dias={DIAS} />);
    const desenho = screen.getByTestId('silhueta-semResposta', OCULTOS).children[0];
    expect(desenho).toHaveProp('width', 48);
  });

  it('a partir de 130%, rola de lado', async () => {
    comLetra(1.3);
    await render(<FaixaDeSeteDias dias={DIAS} />);
    expect(screen.getByTestId('faixa')).toHaveProp('horizontal', true);
  });
});

describe('LinhaDeLista', () => {
  it('P-112: a silhueta fica no centro da linha; na faixa, os dias dividem o chão', async () => {
    const figura = { tipo: 'corrida', corrida: leve(5), situacao: 'previsto' } as const;
    const { noPlano, noAntesEDepois, naFaixa } = medidas.silhueta;
    const desenho = () => screen.getByTestId('silhueta-previsto', OCULTOS).children[0];
    await render(<LinhaDeLista nome="Leve 5 km" figura={figura} />);
    expect(desenho()).not.toHaveProp('height', noPlano.altura);
    await screen.unmount();
    const depois = { texto: 'Leve 5 km', corrida: leve(5) };
    const dia = { chave: 'qua', dia: 'Qua', numero: 6, rotuloDeAcessibilidade: 'Quarta' };
    await render(<AntesEDepois dias={[{ ...dia, antes: { texto: 'Descanso' }, depois }]} />);
    expect(desenho()).not.toHaveProp('height', noAntesEDepois.altura);
    await screen.unmount();
    await render(<FaixaDeSeteDias dias={[{ ...DIAS[1]!, figura }]} />);
    expect(desenho()).toHaveProp('height', naFaixa.altura);
  });

  it('diz tudo num rótulo só e abre com o toque', async () => {
    const aoTocar = jest.fn();
    await render(
      <LinhaDeLista
        dia={{ nome: 'Seg', numero: 22 }}
        nome="Leve 7 km"
        apoio="Feito"
        marca="feito"
        figura={{ tipo: 'corrida', corrida: leve(7), situacao: 'feito' }}
        aoTocar={aoTocar}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Seg, 22, Leve 7 km, Feito' }));
    expect(aoTocar).toHaveBeenCalledTimes(1);
  });

  it('opção que não vale fica na lista, sem toque e com o motivo', async () => {
    const aoTocar = jest.fn();
    await render(
      <LinhaDeLista
        nome="Deixar a semana mais leve"
        apoio="Esta semana já está mais leve."
        seta="avancar"
        inativa
        aoTocar={aoTocar}
      />,
    );
    const linha = screen.getByRole('button', { name: /Esta semana já está mais leve/ });
    expect(linha).toBeDisabled();
    await fireEvent.press(linha);
    expect(aoTocar).not.toHaveBeenCalled();
    expect(screen.queryByTestId('icone-avancar', OCULTOS)).toBeNull();
  });

  it('descanso é só texto, e não um botão desligado', async () => {
    await render(<LinhaDeLista dia={{ nome: 'Sáb', numero: 27 }} nome="Descanso" inativa />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByLabelText('Sáb, 27, Descanso')).toBeOnTheScreen();
  });

  it('diz se a linha que abre no lugar está aberta', async () => {
    await render(
      <>
        <LinhaDeLista nome="Semana que vem" peso="secao" seta="abrir" aoTocar={nada} />
        <LinhaDeLista nome="Semanas anteriores" peso="leve" seta="recolher" aoTocar={nada} />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Semana que vem' })).toBeCollapsed();
    expect(screen.getByRole('button', { name: 'Semanas anteriores' })).toBeExpanded();
  });

  it.each([
    [1.3, true],
    [1.6, false],
  ])('com a letra em %d, a silhueta aparece: %p', async (letra, aparece) => {
    comLetra(letra);
    await render(
      <LinhaDeLista
        dia={null}
        nome="Leve 7 km"
        figura={{ tipo: 'corrida', corrida: leve(7), situacao: 'previsto' }}
      />,
    );
    expect(screen.queryByTestId('silhueta-previsto', OCULTOS) !== null).toBe(aparece);
  });
});

describe('LinhaComAcoes', () => {
  it('separa o toque no nome do toque nas ações', async () => {
    const abrir = jest.fn();
    const fiz = jest.fn();
    await render(
      <LinhaComAcoes nome="Ontem, leve 5 km" aoTocar={abrir}>
        <Botao
          rotulo="Fiz"
          rotuloDeAcessibilidade="Fiz, leve 5 quilômetros de ontem"
          aoTocar={fiz}
        />
      </LinhaComAcoes>,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Fiz, leve 5 quilômetros de ontem' }));
    expect(fiz).toHaveBeenCalledTimes(1);
    expect(abrir).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Ontem, leve 5 km' }));
    expect(abrir).toHaveBeenCalledTimes(1);
  });
});

describe('LinhaDeResposta e LinhaDeDado', () => {
  it('"Editar" diz o que edita', async () => {
    const aoEditar = jest.fn();
    await render(
      <LinhaDeResposta
        rotulo="Sua corrida hoje"
        valor="Iniciante"
        antes="Intermediário"
        aoEditar={aoEditar}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Editar sua corrida hoje' }));
    expect(aoEditar).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText('Antes: Intermediário')).toBeOnTheScreen();
    expect(screen.getByLabelText('Depois: Iniciante')).toBeOnTheScreen();
  });

  it.each([1, 2])('lê rótulo e valor juntos com a letra em %d', async (letra) => {
    comLetra(letra);
    await render(<LinhaDeDado rotulo="Nível" valor="Iniciante" />);
    expect(screen.getByLabelText('Nível: Iniciante')).toBeOnTheScreen();
  });
});

describe('AntesEDepois', () => {
  const dias = [
    {
      chave: 'qua',
      dia: 'Qua',
      numero: 6,
      antes: { texto: 'Limiar 8 km', corrida: leve(8) },
      depois: { texto: 'Descanso' },
      rotuloDeAcessibilidade:
        'Quarta, 6 de janeiro. Antes: limiar, 8 quilômetros. Depois: descanso',
    },
    {
      chave: 'qui',
      dia: 'Qui',
      numero: 7,
      antes: { texto: 'Leve 5 km', corrida: leve(5) },
      rotuloDeAcessibilidade: 'Quinta, 7 de janeiro. Leve, 5 quilômetros, sem mudança',
    },
  ];

  it('risca o antes, aponta o depois e lê o dia numa frase só', async () => {
    await render(<AntesEDepois dias={dias} />);
    expect(screen.getByText('Limiar 8 km')).toHaveStyle({ textDecorationLine: 'line-through' });
    expect(screen.getAllByTestId('icone-depois', OCULTOS)).toHaveLength(1);
    expect(screen.getByLabelText(/Antes: limiar, 8 quilômetros. Depois: descanso/)).toBeVisible();
    expect(screen.getByText('Leve 5 km')).not.toHaveStyle({ textDecorationLine: 'line-through' });
  });

  it('a partir de 160%, a silhueta sai para o nome usar a linha', async () => {
    comLetra(1.6);
    await render(<AntesEDepois dias={dias} />);
    expect(screen.queryByTestId('silhueta-naoFeito', OCULTOS)).toBeNull();
  });
});

describe('letra grande', () => {
  it.each([
    [1, 'row'],
    [1.3, 'column'],
  ] as const)('com a letra em %d, o par de botões fica em %s', async (letra, direcao) => {
    comLetra(letra);
    await render(
      <ParDeAcoes
        principal={<Botao rotulo="Marcar como feito" aoTocar={nada} />}
        secundaria={<Botao rotulo="Mudar treino" variante="secundario" aoTocar={nada} />}
      />,
    );
    const par = screen.getByRole('button', { name: 'Mudar treino' }).parent?.parent;
    expect(par).toHaveStyle({ flexDirection: direcao });
  });

  it('a medida e o bloco continuam legíveis em 200%', async () => {
    comLetra(2);
    await render(
      <>
        <Medida numero="6,5" unidade="km" apoio="cerca de 40 min" />
        <LinhaDeBloco nome="Aquecimento 2 km" valor="6:45 a 7:35/km" />
      </>,
    );
    expect(screen.getByText('cerca de 40 min')).toBeOnTheScreen();
    expect(screen.getByLabelText('Aquecimento 2 km, 6:45 a 7:35/km')).toBeOnTheScreen();
  });
});

describe('GraficoDeVolume', () => {
  it('fica fora do leitor de tela, porque a lista de semanas diz o mesmo', async () => {
    await render(<GraficoDeVolume previsto={[15, 20, 25]} feito={[15, 4]} atual={1} />);
    expect(screen.queryByTestId('grafico-de-volume')).toBeNull();
    expect(screen.getByText('2', OCULTOS)).toBeOnTheScreen();
  });

  it('com 52 semanas, mostra um número a cada 4 e o da atual', async () => {
    const previsto = Array.from({ length: 52 }, (_, i) => 20 + i);
    await render(<GraficoDeVolume previsto={previsto} feito={[]} atual={9} />);
    expect(screen.getByText('10', OCULTOS)).toBeOnTheScreen();
    expect(screen.getByText('16', OCULTOS)).toBeOnTheScreen();
    expect(screen.queryByText('9', OCULTOS)).toBeNull();
  });
});
