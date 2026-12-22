// Contraste dos pares de cor do 3-design.md, calculado dos tokens (WCAG 2.x). Mudar um tom sem
// refazer a conta derruba este teste.
import { describe, expect, it } from '@jest/globals';

import { cores, type Cores, type NomeDaCor } from '../../../../apps/mobile/src/tema/cores';

const canais = (hex: string) =>
  [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
const luminancia = (hex: string) => {
  const [r = 0, g = 0, b = 0] = canais(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const razao = (a: string, b: string) => {
  const [maior = 0, menor = 0] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (maior + 0.05) / (menor + 0.05);
};

const TEXTO = 4.5;
const GRAFICO = 3;
const pares: readonly [frente: NomeDaCor, fundos: readonly NomeDaCor[], minimo: number][] = [
  ['texto', ['fundo', 'superficie', 'folha', 'superficieNaFolha', 'marcada'], TEXTO],
  ['textoSecundario', ['fundo', 'superficie', 'folha', 'marcada'], TEXTO],
  ['traco', ['fundo', 'superficie', 'folha'], TEXTO],
  ['sobreCor', ['cor', 'corPressionada'], TEXTO],
  ['sobreCorSecundario', ['cor'], TEXTO],
  ['risco', ['fundo', 'superficie', 'folha', 'superficieNaFolha', 'marcada'], TEXTO],
  ['contorno', ['fundo', 'superficie', 'marcada'], GRAFICO],
  ['cor', ['fundo', 'superficie', 'folha', 'marcada'], GRAFICO],
];

describe.each(Object.entries(cores) as [string, Cores][])('tema %s', (_nome, tema) => {
  it.each(pares)('%s passa sobre %p (mínimo %d)', (frente, fundos, minimo) => {
    for (const fundo of fundos) {
      expect(razao(tema[frente], tema[fundo])).toBeGreaterThanOrEqual(minimo);
    }
  });
});
