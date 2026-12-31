// Quem responde com a tela rolada vê a resposta (RN-120, CA-160). As posições são de mentira: no Jest,
// nada tem tamanho.
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, beforeEach, describe, expect, jest, test } from '@jest/globals';
import { AccessibilityInfo, Animated } from 'react-native';

import { duracao } from '../../../../apps/mobile/src/tema';
import {
  destinoDoFeito,
  destinoDoNaoFeito,
} from '../../../../apps/mobile/src/telas/hoje/ateAResposta';
import { comPlano, corridaDe, PLANO_B, viver } from '../estado/apoio';
import { abrirApp, act, existe, fireEvent, passar, screen, tocar, tocarEm } from './apoio';

const trecho = (de: number, altura: number) => ({ de, ate: de + altura });
/** Em 375 × 667: a parte que rola começa em 20 e tem 588. */
const visivel = trecho(20, 588);

describe('onde a tela para', () => {
  /** Com a tela rolada em `y`, um nome a 38 do começo do que rola. */
  const rolada = (y: number, situacao = 38) => ({
    visivel,
    inicio: 20 - y,
    nome: trecho(20 - y + 38, 30),
    situacao: trecho(20 - y + situacao, 30),
  });

  test('DS-68: "Feito" fora da vista leva o alto do nome a 8 do começo', () => {
    expect(destinoDoFeito(rolada(90))).toBe(30);
    // "Feito" embaixo do número: a tela para no nome, e não nele.
    expect(destinoDoFeito(rolada(300, 160))).toBe(30);
  });

  test('UX-98: "Feito" inteiro à vista não mexe a tela; cortado, mexe', () => {
    expect(destinoDoFeito(rolada(0))).toBeNull();
    expect(destinoDoFeito(rolada(38))).toBeNull();
    expect(destinoDoFeito(rolada(38.4))).toBeNull();
    expect(destinoDoFeito(rolada(40))).toBe(30);
    // Cortado embaixo, pela barra de abas.
    expect(destinoDoFeito(rolada(0, 570))).toBe(30);
  });

  test('nunca passa do alto da tela', () => {
    expect(destinoDoFeito({ ...rolada(90), nome: trecho(20 - 90 + 4, 30) })).toBe(0);
  });

  test('DS-70: "Não feito" que cabe com a tela no alto a deixa ali', () => {
    const naoFeito = { ...rolada(200, 400), confirmacao: trecho(20 - 200 + 79, 145) };
    expect(destinoDoNaoFeito(naoFeito)).toBe(0);
  });

  test('DS-70: se não cabe, desce o que falta, e a confirmação não sai da vista', () => {
    const com = (situacao: number) => ({
      ...rolada(500, situacao),
      confirmacao: trecho(20 - 500 + 150, 276),
    });
    // Termina a 8 da barra: 632 + 30 + 8 - 588.
    expect(destinoDoNaoFeito(com(632))).toBe(82);
    // No máximo, a confirmação a 8 do alto.
    expect(destinoDoNaoFeito(com(900))).toBe(142);
    expect(destinoDoNaoFeito({ ...com(900), confirmacao: null })).toBe(350);
  });
});

// --- No app --------------------------------------------------------------------------------------

type Mock = ReturnType<typeof jest.fn>;
type NoFalso = { props: { testID?: string } };
/** As funções nativas de mentira, as mesmas para toda `View` e para o que rola. */
const { measureInWindow } = jest.requireActual<{ default: { measureInWindow: Mock } }>(
  '@react-native/jest-preset/jest/MockNativeMethods',
).default;
const rolador = () =>
  jest.requireMock<{ default: { prototype: { scrollTo: Mock } } }>(
    'react-native/Libraries/Components/ScrollView/ScrollView',
  ).default.prototype.scrollTo;

const QUARTA = '2027-01-20';
const as7 = `${QUARTA}T07:42:00`;
const OCULTOS = { includeHiddenElements: true };

/** Onde cada parte está na janela: do alto e a altura. O que não tem nome é a parte que rola. */
let posicoes: Record<string, readonly [number, number]>;
const FORA_DA_VISTA = {
  rolagem: [20, 588],
  'alto-do-hoje': [-180, 400],
  'aviso-no-topo': [-100, 145],
  'vaga-nome': [-142, 30],
  'situacao-do-treino': [-142, 30],
} as const;

/** No Jest, toda animação acaba na hora. A linha precisa do tempo dela, para algo acontecer no meio. */
function encherNoTempoDela() {
  const naHora = Animated.timing;
  jest.spyOn(Animated, 'timing').mockImplementation((valor, config) => {
    const animacao = naHora(valor, config);
    if (config.duration !== duracao.encher) return animacao;
    let espera: ReturnType<typeof setTimeout>;
    return {
      ...animacao,
      start: (aoAcabar) => {
        espera = setTimeout(() => animacao.start(aoAcabar), duracao.encher);
      },
      stop: () => clearTimeout(espera),
    };
  });
}

let naQuarta: Estado;
beforeAll(async () => {
  naQuarta = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-19');
});
beforeEach(() => {
  posicoes = { ...FORA_DA_VISTA };
  rolador().mockClear();
  // O teste do movimento reduzido troca esta resposta, e ela não volta sozinha.
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(false);
  encherNoTempoDela();
  measureInWindow.mockImplementation(function (this: unknown, ...recebidos: unknown[]) {
    const [y, altura] = posicoes[(this as NoFalso).props.testID ?? 'rolagem']!;
    (recebidos[0] as (...medidas: number[]) => void)(0, y, 375, altura);
  });
});
afterEach(() => {
  measureInWindow.mockReset();
  jest.restoreAllMocks();
  jest.useRealTimers();
});

/** Só as da tela: a faixa de semanas rola de lado. */
const rolagens = () =>
  rolador()
    .mock.calls.map(([para]) => para as object)
    .filter((para) => 'y' in para);
const medirAsLinhas = async () => {
  for (const testID of ['vaga-nome', 'situacao-escondida']) {
    await fireEvent(screen.getByTestId(testID, OCULTOS), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 80, height: 30 } },
    });
  }
};
/** Toca em "Marcar como feito" e para com a linha enchendo. */
const comecarAMarcar = async () => {
  await tocar('marcar', 100);
  await medirAsLinhas();
};

describe('marcar como feito', () => {
  test('DS-69: a tela fica parada enquanto a linha enche, e rola uma vez quando ela chega', async () => {
    await abrirApp(as7, { inicial: naQuarta });
    await comecarAMarcar();
    await passar(300);
    expect(rolagens()).toEqual([]);
    await passar();
    // O nome está a 38 do começo: para em 30, com 8 em cima dele.
    expect(rolagens()).toEqual([{ y: 30, animated: true }]);
    // UX-100: desmarcar não rola.
    await tocar('desmarcar');
    expect(rolagens()).toHaveLength(1);
  });

  test('UX-98: com "Feito" à vista, a tela não se mexe', async () => {
    posicoes = { ...posicoes, 'alto-do-hoje': [20, 400], 'situacao-do-treino': [58, 30] };
    await abrirApp(as7, { inicial: naQuarta });
    await comecarAMarcar();
    await passar();
    expect(existe('desmarcar')).toBe(true);
    expect(rolagens()).toEqual([]);
  });

  test('CA-160: com movimento reduzido, muda de posição sem percurso', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    await abrirApp(as7, { inicial: naQuarta });
    await comecarAMarcar();
    await passar();
    expect(rolagens()).toEqual([{ y: 30, animated: false }]);
  });

  test('UX-99: quem rola com o dedo antes de a linha encher continua onde está', async () => {
    await abrirApp(as7, { inicial: naQuarta });
    await comecarAMarcar();
    const [hoje] = screen.getAllByTestId('tela-hoje');
    await fireEvent(hoje!.queryAll((no) => 'onScrollBeginDrag' in no.props)[0]!, 'scrollBeginDrag');
    await passar();
    expect(existe('desmarcar')).toBe(true);
    expect(rolagens()).toEqual([]);
  });

  test('quem sai do Hoje antes de a linha encher volta para onde estava', async () => {
    await abrirApp(as7, { inicial: naQuarta });
    await comecarAMarcar();
    await tocar('aba-plano');
    await tocar('aba-hoje');
    expect(rolagens()).toEqual([]);
  });

  test('UX-100: responder um treino sem resposta não rola', async () => {
    const semUm = viver(
      naQuarta,
      QUARTA,
      QUARTA,
      ({ id }) => id !== corridaDe(naQuarta, QUARTA).id,
    );
    await abrirApp('2027-01-21T07:42:00', { inicial: semUm });
    await tocarEm(/^Fiz/);
    expect(rolagens()).toEqual([]);
  });
});

describe('pela folha', () => {
  const naoVouFazer = async () => {
    await tocar('mudar');
    await tocar('opcao-naoVouFazer');
    await tocarEm('Seguir sem esse treino', 50);
    await act(async () => undefined);
    await medirAsLinhas();
    await passar();
  };

  test('DS-70: "Não vou fazer" vai ao alto, numa rolagem só', async () => {
    await abrirApp(as7, { inicial: naQuarta });
    await naoVouFazer();
    expect(existe('confirmacao')).toBe(true);
    expect(rolagens()).toEqual([{ y: 0, animated: true }]);
  });

  test('DS-70: com letra grande, desce o que falta para "Não feito" aparecer', async () => {
    posicoes = { ...posicoes, 'aviso-no-topo': [-30, 276], 'situacao-do-treino': [452, 30] };
    await abrirApp(as7, { inicial: naQuarta });
    await naoVouFazer();
    expect(rolagens()).toEqual([{ y: 82, animated: true }]);
  });

  test('outra mudança confirmada continua indo ao alto', async () => {
    await abrirApp(as7, { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-semanaMaisLeve');
    await tocar('confirmar');
    expect(rolagens()).toEqual([{ y: 0, animated: true }]);
  });
});
