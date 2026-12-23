// Faixa, linhas de lista, antes e depois e gráfico, com a letra normal e a grande.
import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, render, screen } from '@testing-library/react-native';

import {
  AntesEDepois,
  BlocoNoDetalhe,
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
  type DiaDaFaixa,
} from '../../../../apps/mobile/src/componentes';
import { FAIXAS } from '../../../../apps/mobile/src/galeria/exemplos';
import { cores } from '../../../../apps/mobile/src/tema';
import { NOME_NA_FAIXA } from '../../../../apps/mobile/src/textos/nomesCurtos';
import { usarAparelho } from '../aparelho';

const OCULTOS = { includeHiddenElements: true };
const nada = () => undefined;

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
    medida: { numero: '32', unidade: 'km' },
    nomes: [NOME_NA_FAIXA.longao],
    marca: 'semResposta',
    rotuloDeAcessibilidade: 'Segunda, 21 de dezembro, longão, 32 quilômetros, sem resposta',
    aoTocar: jest.fn(),
  },
  {
    chave: '2026-12-22',
    dia: 'Hoje',
    numero: 22,
    hoje: true,
    nomes: [NOME_NA_FAIXA.natacao],
    rotuloDeAcessibilidade: 'Hoje, terça, 22 de dezembro, natação',
    aoTocar: jest.fn(),
  },
  {
    chave: '2026-12-23',
    dia: 'Qua',
    numero: 23,
    nomes: [NOME_NA_FAIXA.descanso],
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

  it('mostra a medida, o nome curto e a situação pela forma da marca', async () => {
    await render(<FaixaDeSeteDias dias={DIAS} />);
    expect(screen.getByText('32')).toBeOnTheScreen();
    expect(screen.getByText('km')).toBeOnTheScreen();
    expect(screen.getByText('Longão')).toBeOnTheScreen();
    expect(screen.getByText('Natação')).toBeOnTheScreen();
    expect(screen.getByTestId('icone-semResposta', OCULTOS)).toBeOnTheScreen();
  });

  it('não feito: o número riscado e apagado; em situações misturadas, nada é riscado', async () => {
    const dia = (marca: 'naoFeito' | 'misto') => [{ ...DIAS[0]!, marca }];
    await render(<FaixaDeSeteDias dias={dia('naoFeito')} />);
    expect(screen.getByTestId('risco-na-medida')).toBeOnTheScreen();
    expect(screen.getByText('32')).toHaveStyle({ color: cores.claro.textoSecundario });
    await screen.rerender(<FaixaDeSeteDias dias={dia('misto')} />);
    expect(screen.queryByTestId('risco-na-medida')).toBeNull();
    expect(screen.getByTestId('icone-misto', OCULTOS)).toBeOnTheScreen();
  });

  it.each([
    [1, '12,5', 'km', false],
    [1, '42,2', 'km', false],
    [1, '7,5', 'km', true],
    [1, '12', 'km', true],
    [1, '34', 'min', true],
    [1.3, '12,5', 'km', true],
  ])('com a letra em %d, "%s %s" mostra a unidade: %p', async (letra, numero, unidade, mostra) => {
    comLetra(letra);
    await render(<FaixaDeSeteDias dias={[{ ...DIAS[0]!, medida: { numero, unidade } }]} />);
    expect(screen.queryByText(unidade) !== null).toBe(mostra);
  });

  it('com dois treinos num dia, todos têm a segunda linha, para as marcas ficarem alinhadas', async () => {
    const nomes = [NOME_NA_FAIXA.leve, NOME_NA_FAIXA.superiores];
    await render(<FaixaDeSeteDias dias={[{ ...DIAS[0]!, nomes }, DIAS[2]!]} />);
    expect(screen.getByText('Leve')).toBeOnTheScreen();
    expect(screen.getByText('Força')).toBeOnTheScreen();
    expect(screen.getAllByText('\u00A0')).toHaveLength(1);
  });

  it.each([
    ['claro', false],
    ['escuro', true],
  ] as const)('no tema %s, hoje tem borda: %p (DS-04)', async (tema, temBorda) => {
    usarAparelho({ tema });
    await render(<FaixaDeSeteDias dias={DIAS} />);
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

  it('antes do início, o dia não tem nome nem medida', async () => {
    const [, dias] = FAIXAS.find(([nome]) => nome === 'Antes do início')!;
    await render(<FaixaDeSeteDias dias={dias.slice(0, 1)} />);
    expect(screen.getByText('25')).toBeOnTheScreen();
    expect(screen.queryByText('Descanso')).toBeNull();
  });

  it('a partir de 130%, rola de lado', async () => {
    comLetra(1.3);
    await render(<FaixaDeSeteDias dias={DIAS} />);
    expect(screen.getByTestId('faixa')).toHaveProp('horizontal', true);
    expect(screen.getByTestId('dia-2026-12-22').parent).toHaveStyle({ width: 100 });
    await screen.unmount();
    comLetra(2);
    await render(<FaixaDeSeteDias dias={DIAS} />);
    expect(screen.getByTestId('dia-2026-12-22').parent).toHaveStyle({ width: 112 });
  });
});

describe('LinhaDeLista', () => {
  it('diz tudo num rótulo só e abre com o toque', async () => {
    const aoTocar = jest.fn();
    await render(
      <LinhaDeLista
        dia={{ nome: 'Seg', numero: 22 }}
        nome="Leve"
        apoio="Feito"
        marca="feito"
        medida={{ numero: '7', unidade: 'km' }}
        aoTocar={aoTocar}
      />,
    );
    await fireEvent.press(screen.getByRole('button', { name: 'Seg, 22, Leve, 7 km, Feito' }));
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
  ])('com a letra em %d, o ícone aparece: %p; a medida, sempre', async (letra, aparece) => {
    comLetra(letra);
    await render(
      <>
        <LinhaDeLista dia={null} nome="Superiores" atividade="musculacao" />
        <LinhaDeLista dia={null} nome="Leve" medida={{ numero: '7', unidade: 'km' }} />
      </>,
    );
    expect(screen.queryByTestId('icone-musculacao', OCULTOS) !== null).toBe(aparece);
    expect(screen.getByText('7')).toBeOnTheScreen();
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
      antes: { texto: 'Limiar 8 km' },
      depois: { texto: 'Descanso' },
      rotuloDeAcessibilidade:
        'Quarta, 6 de janeiro. Antes: limiar, 8 quilômetros. Depois: descanso',
    },
    {
      chave: 'qui',
      dia: 'Qui',
      numero: 7,
      antes: { texto: 'Leve 5 km' },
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

  it.each([1, 1.3])('com a letra em %d, a zona vem junto do valor, e mais clara', async (letra) => {
    comLetra(letra);
    await render(
      <>
        <LinhaDeBloco nome="Leve 1,5 km" valor="6:45 a 7:35/km" zona="zona 2" />
        <LinhaDeBloco
          nome="3 × 1 km"
          valor="Só palavras soltas"
          tipoDoValor="palavra"
          zona="zona 4"
          apoio="Forte, com trote de 250 m entre elas"
        />
        <LinhaDeBloco nome="Desaquecimento 1 km" valor="Bem leve" tipoDoValor="apagado" />
      </>,
    );
    expect(screen.getByLabelText('Leve 1,5 km, 6:45 a 7:35/km, zona 2')).toBeOnTheScreen();
    expect(screen.getByText('6:45 a 7:35/km, zona\u00A02')).toBeOnTheScreen();
    expect(screen.getByText(', zona\u00A02')).toHaveStyle({
      color: cores.claro.textoSecundario,
      fontSize: 15,
    });
    expect(screen.getByText('Bem leve')).toHaveStyle({ color: cores.claro.textoSecundario });
    expect(screen.getByText('Forte, com trote de 250 m entre elas')).toBeOnTheScreen();
  });

  it.each([1, 2])('no detalhe, com a letra em %d, o bloco é um elemento só', async (letra) => {
    comLetra(letra);
    await render(
      <BlocoNoDetalhe nome="Leve 6,5 km" pace="6:45 a 7:35/km" apoio="Dá para conversar, zona 2" />,
    );
    expect(
      screen.getByLabelText('Leve 6,5 km, Dá para conversar, zona 2, 6:45 a 7:35/km'),
    ).toBeOnTheScreen();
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
