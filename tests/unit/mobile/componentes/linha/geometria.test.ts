// Geometria da linha do treino (ADR 0242): extremos que o Design conferiu só em desenho, e a
// igualdade com o script do protótipo.
import { describe, expect, it } from '@jest/globals';

import {
  ALTURA_DO_ESFORCO,
  caminhoArredondado,
  caminhoDaMarca,
  desenharLinha,
  desenharSilhueta,
  escalaDaSemana,
  passoDosNumeros,
  pontosDoTreino,
  pontosDoVolume,
  semanaTemNumero,
  simplificar,
  tamanhoTotal,
  type Ponto,
} from '../../../../../apps/mobile/src/componentes/linha/geometria';
import type { Esforco, Trecho } from '../../../../../apps/mobile/src/componentes/tipos';

const trecho = (esforco: Esforco, tamanho: number): Trecho => ({ esforco, tamanho });
const repetir = (vezes: number, forte: Trecho, descanso: Trecho): Trecho[] =>
  Array.from({ length: vezes }, (_, i) => (i < vezes - 1 ? [forte, descanso] : [forte])).flat();

const LEVE_1 = [trecho('leve', 1)];
const LONGAO_32 = [trecho('leve', 32)];
const OITO_DE_400 = [
  trecho('leve', 2),
  ...repetir(8, trecho('forte', 0.4), trecho('leve', 0.2)),
  trecho('leve', 1),
];
/** 8 × (1 min de corrida + 2 min de caminhada), com 5 min de caminhada antes e depois. */
const CORRIDA_E_CAMINHADA = [
  trecho('caminhada', 5),
  ...repetir(8, trecho('leve', 1), trecho('caminhada', 2)),
  trecho('caminhada', 7),
];

const LARGURAS = [320, 375, 390, 430];
const GRANDE = { margem: 20, rampa: 14 };

const xs = (pontos: readonly Ponto[]) => pontos.map(([x]) => x);
const ys = (pontos: readonly Ponto[]) => pontos.map(([, y]) => y);
const numerosDe = (caminho: string) => (caminho.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
/** Quantas vezes a linha chega à altura do forte e sai dela. */
const picos = (pontos: readonly Ponto[], altura: number) =>
  ys(pontos).filter((y, i, todos) => y === altura && todos[i - 1] !== altura).length;

describe('pontosDoTreino', () => {
  it('sobe do chão, corre na altura do esforço e volta ao chão num treino de um bloco', () => {
    expect(pontosDoTreino(LEVE_1, 390, 100, GRANDE)).toEqual([
      [0, 0],
      [20, 0],
      [34, 36],
      [356, 36],
      [370, 0],
      [390, 0],
    ]);
  });

  it.each([
    ['1 km', LEVE_1],
    ['32 km', LONGAO_32],
    ['8 × 400 m', OITO_DE_400],
    ['8 × (1 + 2 min)', CORRIDA_E_CAMINHADA],
  ])('nunca anda para trás nem sai da tela: %s', (_nome, trechos) => {
    for (const largura of LARGURAS) {
      const pontos = pontosDoTreino(trechos, largura, 98, GRANDE);
      const posicoes = xs(pontos);
      expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
      expect(posicoes.at(0)).toBe(0);
      expect(posicoes.at(-1)).toBe(largura);
      expect(Math.max(...ys(pontos))).toBeLessThanOrEqual(98);
    }
  });

  it('mostra as 8 repetições de 400 m, com o trote embaixo entre elas', () => {
    const pontos = pontosDoTreino(OITO_DE_400, 390, 98, GRANDE);
    expect(picos(pontos, 98)).toBe(8);
  });

  it('mostra as 8 corridas da corrida e caminhada', () => {
    const pontos = pontosDoTreino(CORRIDA_E_CAMINHADA, 390, 100, GRANDE);
    expect(picos(pontos, ALTURA_DO_ESFORCO.leve * 100)).toBe(8);
  });

  it('não faz degrau entre trechos vizinhos do mesmo esforço', () => {
    const junto = pontosDoTreino([trecho('leve', 2), trecho('leve', 3)], 390, 100, GRANDE);
    expect(ys(junto)).toEqual([0, 0, 36, 36, 0, 0]);
  });

  it('ignora trecho sem tamanho', () => {
    const comZero = [trecho('forte', 0), ...LEVE_1, trecho('moderado', 0)];
    expect(pontosDoTreino(comZero, 390, 100, GRANDE)).toEqual(
      pontosDoTreino(LEVE_1, 390, 100, GRANDE),
    );
  });
});

describe('caminhoArredondado', () => {
  it('começa e termina nos pontos dados e arredonda os cantos do meio', () => {
    const caminho = caminhoArredondado(
      [
        [0, 0],
        [20, 0],
        [20, 20],
      ],
      30,
      5,
    );
    expect(caminho).toBe('M0 30L15 30Q20 30 20 25L20 10');
  });

  it('não arredonda mais que metade do lado vizinho', () => {
    const caminho = caminhoArredondado(
      [
        [0, 0],
        [4, 0],
        [4, 40],
      ],
      40,
      7,
    );
    expect(caminho).toBe('M0 40L2 40Q4 40 4 38L4 0');
  });
});

describe('desenharLinha', () => {
  it('ocupa só a altura do maior esforço: um leve é baixo, e um intervalado, alto', () => {
    expect(desenharLinha(LEVE_1, 390, 98).altura).toBeCloseTo(10 + 0.36 * 98);
    expect(desenharLinha(OITO_DE_400, 390, 98).altura).toBe(108);
    expect(desenharLinha(OITO_DE_400, 390, 132).altura).toBe(142);
  });

  it('desenha 1 km e 32 km do mesmo jeito: a largura é a da tela', () => {
    expect(desenharLinha(LEVE_1, 390, 98)).toEqual(desenharLinha(LONGAO_32, 390, 98));
  });

  it('afina o traço quando os trechos ficam estreitos, sem passar de 4 a 8', () => {
    expect(desenharLinha(LONGAO_32, 390, 98).traco).toBe(8);
    const de400 = desenharLinha(OITO_DE_400, 390, 98).traco;
    expect(de400).toBeLessThan(8);
    expect(de400).toBeGreaterThanOrEqual(4);
    expect(desenharLinha(OITO_DE_400, 320, 98).traco).toBeLessThanOrEqual(de400);
    const vinteDe200 = repetir(20, trecho('forte', 0.2), trecho('leve', 0.1));
    expect(desenharLinha(vinteDe200, 320, 98).traco).toBe(4);
  });

  it.each(LARGURAS)('fica dentro da largura %i, com todos os números finitos', (largura) => {
    for (const trechos of [LEVE_1, LONGAO_32, OITO_DE_400, CORRIDA_E_CAMINHADA]) {
      const { contorno, area } = desenharLinha(trechos, largura, 98);
      expect(contorno).not.toMatch(/NaN|Infinity/);
      expect(Math.max(...numerosDe(area))).toBeLessThanOrEqual(Math.max(largura, 108));
      expect(Math.min(...numerosDe(area))).toBeGreaterThanOrEqual(0);
    }
  });

  it('fecha a área pela base, para a cor encostar no que vem embaixo', () => {
    const { area, altura } = desenharLinha(OITO_DE_400, 390, 98);
    expect(area.endsWith(`L390 ${altura}L0 ${altura}Z`)).toBe(true);
  });

  it('não quebra sem trechos', () => {
    const { contorno, traco } = desenharLinha([], 390, 98);
    expect(contorno).not.toMatch(/NaN|Infinity/);
    expect(traco).toBe(8);
  });
});

describe('simplificar', () => {
  it('mostra no máximo 3 repetições em tamanho pequeno', () => {
    const simples = simplificar(OITO_DE_400);
    expect(simples.filter(({ esforco }) => esforco === 'forte')).toHaveLength(3);
    expect(simples.at(0)?.esforco).toBe('leve');
    expect(simples.at(-1)?.esforco).toBe('leve');
  });

  it('faz 3 ondas na corrida e caminhada', () => {
    const simples = simplificar(CORRIDA_E_CAMINHADA);
    expect(simples.map(({ esforco }) => esforco)).toEqual([
      'caminhada',
      'leve',
      'caminhada',
      'leve',
      'caminhada',
      'leve',
      'caminhada',
    ]);
  });

  it('mantém 2 repetições quando são só 2', () => {
    const duas = [
      trecho('leve', 2),
      ...repetir(2, trecho('moderado', 2), trecho('leve', 0.5)),
      trecho('leve', 1),
    ];
    expect(simplificar(duas).filter(({ esforco }) => esforco === 'moderado')).toHaveLength(2);
  });

  it('devolve igual o treino sem repetição', () => {
    const progressivo = [trecho('leve', 4), trecho('moderado', 2.5), trecho('forte', 1.5)];
    expect(simplificar(progressivo)).toBe(progressivo);
    expect(simplificar(LEVE_1)).toBe(LEVE_1);
    expect(simplificar([])).toEqual([]);
  });
});

describe('desenharSilhueta', () => {
  const largura = (trechos: readonly Trecho[], porKm = 4) =>
    desenharSilhueta(trechos, 24, { porKm }).largura - 2;

  it('tem largura proporcional à distância, com um mínimo', () => {
    expect(largura([trecho('leve', 10)])).toBe(40);
    expect(largura([trecho('leve', 5)])).toBe(20);
    expect(largura(LEVE_1)).toBe(12);
  });

  it('dá mais espaço a treino com blocos e a repetições', () => {
    expect(largura([trecho('leve', 3), trecho('moderado', 1)])).toBe(28);
    expect(largura(OITO_DE_400)).toBe(36);
  });

  it('usa a largura pedida na corrida e caminhada', () => {
    expect(desenharSilhueta(CORRIDA_E_CAMINHADA, 24, { largura: 36 }).largura).toBe(38);
  });

  it('fecha a forma dentro da altura e da largura', () => {
    for (const trechos of [LEVE_1, LONGAO_32, OITO_DE_400, CORRIDA_E_CAMINHADA]) {
      const desenho = desenharSilhueta(trechos, 28, { porKm: 2 });
      expect(desenho.caminho).toMatch(/Z$/);
      expect(desenho.caminho).not.toMatch(/NaN|Infinity/);
      expect(Math.min(...numerosDe(desenho.caminho))).toBeGreaterThanOrEqual(1);
      expect(Math.max(...numerosDe(desenho.caminho))).toBeLessThanOrEqual(
        Math.max(desenho.largura, desenho.altura) - 1,
      );
    }
  });

  it('P-112: justa, tem a altura do desenho; a escala entre os treinos não muda', () => {
    const justa = (trechos: readonly Trecho[]) => desenharSilhueta(trechos, 28, { porKm: 2 }, true);
    const altura = (trechos: readonly Trecho[]) => {
      const { caminho } = desenharSilhueta(trechos, 28, { porKm: 2 });
      const ys = numerosDe(caminho).filter((_, i) => i % 2 === 1);
      return 28 - Math.min(...ys) + 1;
    };
    for (const trechos of [LEVE_1, LONGAO_32, OITO_DE_400, CORRIDA_E_CAMINHADA]) {
      const desenho = justa(trechos);
      expect(desenho.altura).toBeCloseTo(altura(trechos), 1);
      const ys = numerosDe(desenho.caminho).filter((_, i) => i % 2 === 1);
      // Meio traço de cada lado: o desenho enche a caixa e não sai dela.
      expect(Math.min(...ys)).toBeCloseTo(1, 1);
      expect(Math.max(...ys)).toBeCloseTo(desenho.altura - 1, 1);
    }
    expect(justa(LEVE_1).altura).toBeLessThan(justa(OITO_DE_400).altura);
  });

  it('não desenha nada sem trechos', () => {
    expect(desenharSilhueta([], 24, { porKm: 4 }, true).altura).toBe(24);
    expect(desenharSilhueta([], 24, { porKm: 4 }).caminho).toBe('');
  });
});

describe('escalaDaSemana', () => {
  const naFaixa = { porKm: 4, larguraMaxima: 46 };

  it('fica em 4 por km enquanto a maior corrida couber', () => {
    expect(escalaDaSemana([7, 10], naFaixa)).toBe(4);
    expect(escalaDaSemana([], naFaixa)).toBe(4);
  });

  it('encolhe a semana inteira para a maior corrida caber', () => {
    const escala = escalaDaSemana([7, 32], naFaixa);
    expect(escala * 32).toBeCloseTo(46);
  });
});

describe('pontosDoVolume', () => {
  const medida = { largura: 350, altura: 120, maximo: 30, total: 2 };

  it('faz um degrau por semana, do chão ao chão', () => {
    expect(pontosDoVolume([15, 30], medida)).toEqual([
      [0, 0],
      [0, 60],
      [172.5, 60],
      [177.5, 120],
      [350, 120],
      [350, 0],
    ]);
  });

  it('deixa as pontas abertas no plano concluído', () => {
    const pontos = pontosDoVolume([15, 30], { ...medida, aberto: true, rampa: 10 });
    expect(pontos.at(0)).toEqual([0, 60]);
    expect(pontos.at(-1)).toEqual([350, 120]);
    expect(pontos.at(1)).toEqual([170, 60]);
  });

  it('o feito para na semana atual, na mesma escala do previsto', () => {
    const pontos = pontosDoVolume([15], medida);
    expect(pontos.at(-1)).toEqual([175, 0]);
  });

  it('cabe de 4 a 52 semanas, sem voltar para trás', () => {
    for (const total of [4, 26, 52]) {
      const semanas = Array.from({ length: total }, (_, i) => 10 + (i % 4) * 3);
      const posicoes = xs(pontosDoVolume(semanas, { ...medida, maximo: 19, total }));
      expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
      expect(posicoes.at(-1)).toBeCloseTo(350);
    }
  });

  it('não quebra sem volume', () => {
    expect(pontosDoVolume([], medida)).toEqual([]);
    expect(pontosDoVolume([0, 0], { ...medida, maximo: 0 })).toEqual([]);
  });
});

describe('números das semanas', () => {
  it('mostra todos quando cabem, e pula quando encostariam', () => {
    expect(passoDosNumeros(10, 35)).toBe(1);
    expect(passoDosNumeros(26, 13.4)).toBe(2);
    expect(passoDosNumeros(27, 13)).toBe(4);
    expect(passoDosNumeros(52, 6.7)).toBe(4);
    expect(passoDosNumeros(10, 35, 2)).toBe(2);
  });

  it('sempre mostra a semana atual e afasta os vizinhos dela', () => {
    const mostradas = Array.from({ length: 52 }, (_, i) => i + 1).filter((_, i) =>
      semanaTemNumero(i, 4, 26),
    );
    expect(mostradas).toContain(27);
    expect(mostradas).not.toContain(24);
    expect(mostradas).not.toContain(28);
    expect(mostradas).toContain(20);
    expect(mostradas).toContain(32);
  });

  it('no plano concluído, segue só o passo', () => {
    expect(semanaTemNumero(3, 4, null)).toBe(true);
    expect(semanaTemNumero(4, 4, null)).toBe(false);
  });
});

describe('caminhoDaMarca', () => {
  it('vai até a borda em qualquer largura', () => {
    expect(numerosDe(caminhoDaMarca(430)).at(-2)).toBe(436);
    expect(numerosDe(caminhoDaMarca(320)).at(-2)).toBe(396);
  });
});

describe('tamanhoTotal', () => {
  it('soma os trechos', () => {
    expect(tamanhoTotal(OITO_DE_400)).toBeCloseTo(7.6);
  });
});
