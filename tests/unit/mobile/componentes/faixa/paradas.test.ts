// Onde a faixa para (RN-89 e 2-ux.md da entrega 003, "Outras semanas").
import { describe, expect, it } from '@jest/globals';

import {
  emVolta,
  hojeAVista,
  inicioDa,
  maisProxima,
  medirTira,
  semanaDoDia,
  vizinha,
} from '../../../../../apps/mobile/src/componentes/faixa/paradas';

const SEGUNDA = 0;
const QUINTA = 3;
const DOMINGO = 6;

describe('medirTira', () => {
  it('no meio do plano, a tira são as semanas, e a abertura cabe nelas', () => {
    const tira = medirTira(14, 8 * 7 + SEGUNDA);
    expect(tira).toMatchObject({ antes: 0, depois: 0, dias: 98 });
    expect(inicioDa(tira, 'hoje')).toBe(8 * 7 - 3);
  });

  it('nas pontas, completa os três dias de cada lado', () => {
    expect(medirTira(2, SEGUNDA)).toMatchObject({ antes: 3, depois: 0, dias: 17 });
    expect(medirTira(2, 7 + DOMINGO)).toMatchObject({ antes: 0, depois: 3, dias: 17 });
    expect(medirTira(0, 0)).toMatchObject({ antes: 3, depois: 4, dias: 7 });
  });
});

describe('setas', () => {
  it('exemplo do UX: aberta em 26 fev a 4 mar, vai a 1 a 7 mar e depois a 8 a 14', () => {
    const tira = medirTira(14, 8 * 7 + SEGUNDA);
    expect(vizinha(tira, 'hoje', 1)).toBe(8);
    expect(vizinha(tira, 8, 1)).toBe(9);
    expect(vizinha(tira, 'hoje', -1)).toBe(7);
    expect(vizinha(tira, 7, -1)).toBe(6);
  });

  it('na quinta, a abertura é a própria semana, e a seta já vai à seguinte', () => {
    const tira = medirTira(14, 8 * 7 + QUINTA);
    expect(inicioDa(tira, 'hoje')).toBe(inicioDa(tira, 8));
    expect([vizinha(tira, 'hoje', -1), vizinha(tira, 'hoje', 1)]).toEqual([7, 9]);
  });

  it('no limite não há para onde ir', () => {
    const tira = medirTira(3, SEGUNDA);
    expect(vizinha(tira, 'hoje', -1)).toBeNull();
    expect(vizinha(tira, 0, -1)).toBeNull();
    expect(vizinha(tira, 2, 1)).toBeNull();
    const noFim = medirTira(3, 2 * 7 + DOMINGO);
    // Tudo o que há dali em diante já está à vista.
    expect(vizinha(noFim, 'hoje', 1)).toBeNull();
    expect(vizinha(noFim, 'hoje', -1)).toBe(2);
    const semSemanas = medirTira(0, 0);
    expect([vizinha(semSemanas, 'hoje', -1), vizinha(semSemanas, 'hoje', 1)]).toEqual([null, null]);
  });

  it.each([0, 1, 2, 3, 4, 5, 6])(
    'com hoje no dia %d da semana, indo e voltando passa por todas, sem pular nem repetir',
    (diaDaSemana) => {
      const tira = medirTira(6, 2 * 7 + diaDaSemana);
      const caminho = (sentido: -1 | 1) => {
        const paradas: number[] = [];
        for (let p = vizinha(tira, 'hoje', sentido); p !== null; p = vizinha(tira, p, sentido)) {
          paradas.push(p);
        }
        return paradas;
      };
      for (const paradas of [caminho(1), caminho(-1).reverse()]) {
        expect(paradas).toEqual(paradas.map((_, i) => paradas[0]! + i));
      }
      expect(caminho(1).at(-1)).toBe(5);
      expect(caminho(-1).at(-1)).toBe(0);
      // Entre a primeira de um lado e a do outro, nenhum dia fica de fora.
      expect(caminho(1)[0]! - caminho(-1)[0]!).toBeLessThanOrEqual(2);
    },
  );
});

describe('onde o dedo largou', () => {
  const tira = medirTira(14, 8 * 7 + SEGUNDA);
  const abertura = inicioDa(tira, 'hoje');

  it('um arrasto curto volta para a abertura; um maior para na segunda-feira', () => {
    expect(maisProxima(tira, 'hoje', abertura + 1)).toBe('hoje');
    expect(maisProxima(tira, 'hoje', abertura + 2)).toBe(8);
    expect(maisProxima(tira, 'hoje', abertura - 3)).toBe(7);
    expect(maisProxima(tira, 'hoje', 30 * 7)).toBe(13);
  });

  it('vindo de outra semana, para sempre numa segunda-feira', () => {
    expect(maisProxima(tira, 7, abertura)).toBe(8);
    expect(maisProxima(tira, 7, -5)).toBe(0);
  });

  it('sem semanas, só existe a abertura', () => {
    expect(maisProxima(medirTira(0, 0), 'hoje', 2)).toBe('hoje');
  });
});

it('"Voltar a hoje" só faz falta quando hoje não está à vista', () => {
  const tira = medirTira(14, 8 * 7 + SEGUNDA);
  expect(hojeAVista(tira, 'hoje')).toBe(true);
  expect(hojeAVista(tira, 8)).toBe(true);
  expect(hojeAVista(tira, 7)).toBe(false);
  expect(hojeAVista(tira, 9)).toBe(false);
});

it('monta só as semanas perto da tela', () => {
  const tira = medirTira(60, 30 * 7);
  expect(emVolta(tira, 30)).toEqual([29, 30, 31, 32]);
  expect(emVolta(tira, 59)).toEqual([58, 59]);
  expect(emVolta(medirTira(0, 0), 0)).toEqual([]);
  expect(semanaDoDia(medirTira(2, SEGUNDA), 0)).toBe(0);
  expect(semanaDoDia(medirTira(2, SEGUNDA), 99)).toBe(1);
});
