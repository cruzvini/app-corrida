// Raias do detalhe (ADR 0253): cada treino da tabela de exemplos de Produto e os extremos, com os
// caminhos iguais aos do protótipo da entrega 002, em 375 de largura.
import { describe, expect, it } from '@jest/globals';

import {
  ALTURA_DAS_RAIAS,
  alturaNaRaia,
  desenharRaias,
  raiasUsadas,
  temRaias,
} from '../../../../../apps/mobile/src/componentes/linha/geometriaDasRaias';
import type { Trecho } from '../../../../../apps/mobile/src/componentes/tipos';
import * as exemplos from '../../../../../apps/mobile/src/galeria/exemplos';

const EM_375 = { inicio: 126, fim: 353 };
const COM_LETRA_GRANDE = { inicio: 48, fim: 353 };
const FEITO = { ...EM_375, borda: 375 };

const desenhar = ({ trechos }: exemplos.Corrida, medidas = EM_375) =>
  desenharRaias(trechos, medidas);
const numerosDe = (caminho: string) => (caminho.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const xs = (caminho: string) => numerosDe(caminho).filter((_, i) => i % 2 === 0);
const ys = (caminho: string) => numerosDe(caminho).filter((_, i) => i % 2 === 1);

/** O mesmo caminho, a menos do arredondamento da última casa. */
function esperarCaminhos(obtidos: readonly string[], esperados: readonly string[]) {
  const forma = (d: string) => d.replace(/[\d.]+/g, '#');
  expect(obtidos.map(forma)).toEqual(esperados.map(forma));
  const numeros = esperados.flatMap(numerosDe);
  obtidos.flatMap(numerosDe).forEach((n, i) => {
    expect(Math.abs(n - numeros[i]!)).toBeLessThan(0.15);
  });
}

const alturas = (corrida: exemplos.Corrida) => new Set(desenhar(corrida).grossos.flatMap(ys));

describe('alturaNaRaia', () => {
  it('é o centro da raia, e a zona 1 ou 2 corre na divisa das duas', () => {
    expect([5, 4, 3, 2, 1].map(alturaNaRaia)).toEqual([14, 42, 70, 98, 126]);
    expect(alturaNaRaia(1.5)).toBe(112);
    expect(ALTURA_DAS_RAIAS).toBe(141);
  });
});

describe('como no protótipo', () => {
  it('leve de 2 km: entra na divisa e fica na raia 2, sem descida no fim', () => {
    esperarCaminhos(desenhar(exemplos.leve2).grossos, [
      'M126 112L168.8 112Q175.8 112 180.7 107.1L184.8 102.9Q189.8 98 196.8 98L353 98',
    ]);
  });

  it('leve de 8 km: patamar na raia 2, com entrada e saída', () => {
    esperarCaminhos(desenhar(exemplos.leve(8)).grossos, [
      'M126 112L140.4 112Q147.4 112 152.3 107.1L156.4 102.9Q161.4 98 168.4 98L325.9 98Q332.9 98 337.4 103.3L342.1 108.9Q344.8 112 348.9 112L353 112',
    ]);
  });

  it('longão com final moderado e progressivo: escada, com a descida no fim', () => {
    esperarCaminhos(desenhar(exemplos.longaoComFinal).grossos, [
      'M126 112L132.8 112Q139.6 112 144.5 107.2L148.7 102.9Q153.6 98 160.6 98L266.8 98Q273.8 98 276.9 91.7L284.6 76.3Q287.8 70 294.8 70L331.3 70Q338.3 70 339.8 76.9L346.4 109.1Q347 112 350 112L353 112',
    ]);
    esperarCaminhos(desenhar(exemplos.progressivo).grossos, [
      'M126 112L149.8 112Q156.8 112 161.8 107.1L165.9 102.9Q170.8 98 177.8 98L206.6 98Q213.6 98 216.7 91.7L224.5 76.3Q227.6 70 234.6 70L282.2 70Q289.2 70 292.4 63.7L300.1 48.3Q303.2 42 310.2 42L320.1 42Q327.1 42 328.5 48.9L339.9 106.2Q341.1 112 347 112L353 112',
    ]);
  });

  it('limiar: três patamares na raia 4, ligados por trote fino', () => {
    const { grossos, finos, traco, tracoFino } = desenhar(exemplos.limiar);
    esperarCaminhos(grossos, [
      'M126 112L157.4 112Q164.4 112 169.3 107.1L173.5 102.9Q178.4 98 185.4 98L202.8 98Q209.8 98 211.5 91.2L222.1 48.8Q223.8 42 230.8 42L244.1 42',
      'M257.6 42L281.9 42',
      'M295.5 42L308.7 42Q315.7 42 317.1 48.9L328.4 105.1Q329.7 112 336.7 112L353 112',
    ]);
    esperarCaminhos(finos, [
      'M244.1 42L249.2 110.5Q249.3 112 250.8 112L250.8 112Q252.4 112 252.5 110.5L257.6 42',
      'M281.9 42L287.1 110.5Q287.2 112 288.7 112L288.7 112Q290.2 112 290.3 110.5L295.5 42',
    ]);
    expect({ traco, tracoFino }).toEqual({ traco: 8, tracoFino: 3 });
  });

  it('com a letra grande, a mesma linha ocupa o lugar dos nomes', () => {
    expect(desenhar(exemplos.limiar, COM_LETRA_GRANDE).grossos[1]).toBe('M223.8 42L258.5 42');
  });

  it('ritmo do objetivo: o trote largo tem fundo chato de 7', () => {
    esperarCaminhos(desenhar(exemplos.ritmo).finos, [
      'M236.5 42L246.8 108.5Q247.3 112 250.8 112L250.8 112Q254.3 112 254.9 108.5L265.2 42',
    ]);
  });

  it('dia do objetivo: uma linha reta na raia dele (DS-12)', () => {
    expect(desenhar(exemplos.objetivo).grossos).toEqual(['M126 42L353 42']);
  });

  it('corrida e caminhada: uma linha só, em ondas entre as raias 1 e 2', () => {
    const { grossos, finos, traco } = desenhar(exemplos.caminhada);
    expect(grossos).toHaveLength(1);
    expect(finos).toEqual([]);
    expect(traco).toBe(4.1);
    // Oito picos na raia 2.
    expect(grossos[0]!.match(/Q[\d.]+ 98 [\d.]+ 98L/g)).toHaveLength(8);
    expect(grossos[0]).toMatch(/^M126 126L149.6 126Q156.6 126 158 119.1L162.1 98.5/);
  });

  it('corrida contínua: patamar na raia 2, com caminhada na 1', () => {
    esperarCaminhos(desenhar(exemplos.continua).grossos, [
      'M126 126L144.4 126Q151.4 126 154.6 119.7L162.3 104.3Q165.4 98 172.4 98L306.6 98Q313.6 98 316.7 104.3L324.4 119.7Q327.6 126 334.6 126L353 126',
    ]);
  });
});

describe('extremos', () => {
  it('8 × 400 m: oito repetições contáveis, com vão entre elas (DS-11)', () => {
    const { grossos, finos, traco, tracoFino } = desenhar(exemplos.oitoDe400);
    expect(grossos).toHaveLength(8);
    expect(finos).toHaveLength(7);
    expect({ traco, tracoFino }).toEqual({ traco: 7, tracoFino: 2.6 });
    grossos.slice(1).forEach((d, i) => {
      // As pontas são redondas: cada uma avança meio traço.
      expect(xs(d)[0]! - Math.max(...xs(grossos[i]!))).toBeGreaterThan(traco);
    });
  });

  it('longão de 32 km: o desaquecimento curto não afina o traço', () => {
    expect(desenhar(exemplos.leve(32)).traco).toBe(8);
  });

  it('muitas repetições curtas param em 4, e o fino não passa de 2 para baixo', () => {
    const trechos = Array.from({ length: 30 }, (): Trecho[] => [
      { esforco: 'muitoForte', tamanho: 0.2, zona: { de: 5, ate: 5 }, papel: 'repeticao' },
      { esforco: 'bemLeve', tamanho: 0.1, zona: null, papel: 'trote' },
    ]).flat();
    const { traco, tracoFino } = desenharRaias(trechos.slice(0, -1), EM_375);
    expect({ traco, tracoFino }).toEqual({ traco: 4, tracoFino: 2 });
  });

  it.each(exemplos.TREINOS)('%s: dentro das raias, sem andar para trás', (_nome, corrida) => {
    for (const medidas of [EM_375, FEITO, COM_LETRA_GRANDE, { inicio: 126, fim: 298 }]) {
      const { grossos, finos, area } = desenharRaias(corrida.trechos, medidas);
      for (const d of [...grossos, ...finos]) {
        const posicoes = xs(d);
        expect(d).not.toMatch(/NaN|Infinity/);
        expect(posicoes).toEqual([...posicoes].sort((a, b) => a - b));
        expect(Math.min(...ys(d))).toBeGreaterThanOrEqual(14);
        expect(Math.max(...ys(d))).toBeLessThanOrEqual(126);
      }
      expect(area).toMatch(/Z$/);
    }
  });

  it('sem trechos, não desenha nada', () => {
    expect(desenharRaias([], EM_375)).toMatchObject({ grossos: [], finos: [], area: '' });
    expect(desenharRaias([{ esforco: 'leve', tamanho: 0 }], EM_375).grossos).toEqual([]);
  });
});

describe('feito', () => {
  it('a linha segue até a borda da tela, e a área fecha embaixo das raias, sem cobrir os rótulos', () => {
    const { grossos, area } = desenhar(exemplos.objetivo, FEITO);
    expect(grossos).toEqual(['M126 42L375 42']);
    expect(area).toBe('M126 42L375 42L375 141L126 141Z');
  });

  it('o trote também limita a área: entre as repetições não há cor', () => {
    const { area } = desenhar(exemplos.intervalado, FEITO);
    expect(area).toContain('L239.7 14L239.7 14L246.5 109.4Q246.6 112 249.2 112');
    expect(area.match(/M/g)).toHaveLength(1);
  });

  it('cada bloco fica na raia da zona dele (DS-10)', () => {
    expect(alturas(exemplos.progressivo)).toContain(42);
    expect(alturas(exemplos.progressivo)).toContain(70);
    expect(alturas(exemplos.intervalado)).toContain(14);
    expect(alturas(exemplos.leve(8))).toContain(112);
  });
});

describe('raiasUsadas e temRaias', () => {
  const usadas = ({ trechos }: exemplos.Corrida) => [...raiasUsadas(trechos)].sort();

  it('"1 a 2" acende as duas, e o trote, nenhuma', () => {
    expect(usadas(exemplos.leve(8))).toEqual([1, 2]);
    expect(usadas(exemplos.progressivo)).toEqual([1, 2, 3, 4]);
    expect(usadas(exemplos.objetivo)).toEqual([4]);
    const soTrote: Trecho = {
      esforco: 'bemLeve',
      tamanho: 1,
      zona: { de: 1, ate: 1 },
      papel: 'trote',
    };
    expect(raiasUsadas([soTrote]).size).toBe(0);
    expect(temRaias([soTrote])).toBe(false);
  });

  it('todo treino novo tem raias; treino antigo, sem zona, e outra atividade, não', () => {
    for (const [, { trechos }] of exemplos.TREINOS) expect(temRaias(trechos)).toBe(true);
    expect(temRaias(exemplos.antigo.trechos)).toBe(false);
    expect(temRaias([])).toBe(false);
  });
});
