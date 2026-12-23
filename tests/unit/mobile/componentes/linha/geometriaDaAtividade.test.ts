// O desenho das outras atividades (ADR 0265), nas medidas do 3-design.md da entrega 003.
import { describe, expect, it } from '@jest/globals';

import {
  ALTURA_DA_ATIVIDADE,
  desenharAtividade,
} from '../../../../../apps/mobile/src/componentes/linha/geometriaDaAtividade';
import type { Atividade } from '../../../../../apps/mobile/src/componentes/tipos';

const TODAS: readonly Atividade[] = [
  'musculacao',
  'natacao',
  'ciclismo',
  'funcional',
  'esporteComBola',
  'iogaOuPilates',
];

const numeros = (caminho: string) => (caminho.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe.each([320, 375, 390, 430])('na largura %d', (largura) => {
  it.each(TODAS)('%s tem caminho válido, e a área fecha na base, de borda a borda', (atividade) => {
    const { contorno, area } = desenharAtividade(atividade, largura);
    expect(contorno + area).not.toMatch(/NaN|undefined|Infinity/);
    expect(contorno.startsWith('M0 ')).toBe(true);
    expect(area).toContain(`V${ALTURA_DA_ATIVIDADE}H0Z`);
    expect(Math.max(...numeros(area))).toBeLessThanOrEqual(largura);
  });
});

it('a barra tem duas anilhas de cada lado, centradas nela (seção 2 do Design)', () => {
  const { contorno, pecas } = desenharAtividade('musculacao', 375);
  expect(contorno).toBe('M0 40H375');
  expect(pecas.map(({ x, largura, altura }) => [x, largura, altura])).toEqual([
    [36, 12, 36],
    [53, 14, 68],
    [375 - 67, 14, 68],
    [375 - 48, 12, 36],
  ]);
  for (const { y, altura } of pecas) expect(y + altura / 2).toBe(40);
});

it('as rodas ficam a 52 do meio, apoiadas no chão', () => {
  const { contorno } = desenharAtividade('ciclismo', 390);
  expect(contorno).toContain('M0 70H390');
  // Começam 28 à esquerda do centro.
  expect(contorno).toContain(`M${390 / 2 - 52 - 28} 42a28 28`);
  expect(contorno).toContain(`M${390 / 2 + 52 - 28} 42a28 28`);
});

it('a bola quica três vezes, cada vez mais baixo, e a ioga é uma curva só', () => {
  const topos = [...desenharAtividade('esporteComBola', 400).contorno.matchAll(/Q\S+ (-?\d+)/g)];
  expect(topos.map(([, y]) => Number(y))).toEqual([-42, 2, 34]);
  expect(desenharAtividade('iogaOuPilates', 400).contorno).toBe(
    'M0 70C120 70 112 12 200 12S280 70 400 70',
  );
});
