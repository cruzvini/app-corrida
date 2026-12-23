// Contraste dos pares de cor do 3-design.md das entregas 002 e 003, calculado dos tokens (WCAG 2.x). Mudar um tom sem
// refazer a conta derruba este teste.
import { globSync, readFileSync } from 'node:fs';
import { basename } from 'node:path';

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
const CHAOS = ['fundo', 'superficie', 'folha', 'superficieNaFolha'] as const;
const pares: readonly [frente: NomeDaCor, fundos: readonly NomeDaCor[], minimo: number][] = [
  ['texto', CHAOS, TEXTO],
  ['textoSecundario', CHAOS, TEXTO],
  ['traco', CHAOS, TEXTO],
  ['contorno', CHAOS, GRAFICO],
  ['atual', CHAOS, GRAFICO],
  ['sobreAtual', ['atual'], TEXTO],
  ['cor', ['fundo', 'superficie', 'folha', 'topo'], GRAFICO],
  ['sobreCor', ['cor', 'corPressionada'], TEXTO],
  ['sobreTopo', ['topo', 'superficieNoTopo', 'cor'], TEXTO],
  ['sobreTopoSecundario', ['topo', 'superficieNoTopo'], TEXTO],
  ['raia', ['topo'], GRAFICO],
  ['contorno', ['topo'], GRAFICO],
  ['feito', ['fundo', 'superficie', 'folha', 'topo'], GRAFICO],
  ['sobreCor', ['feito'], GRAFICO],
  ['sobreAlerta', ['alerta'], TEXTO],
];

describe.each(Object.entries(cores) as [string, Cores][])('tema %s', (_nome, tema) => {
  it.each(pares)('%s passa sobre %p (mínimo %d)', (frente, fundos, minimo) => {
    for (const fundo of fundos) {
      expect(razao(tema[frente], tema[fundo])).toBeGreaterThanOrEqual(minimo);
    }
  });
});

it('no escuro, o topo quase não se separa do chão: hoje na faixa precisa da borda (DS-04)', () => {
  const { topo, fundo, contorno } = cores.escuro;
  expect(razao(topo, fundo)).toBeLessThan(GRAFICO);
  expect(razao(contorno, fundo)).toBeGreaterThanOrEqual(GRAFICO);
  expect(razao(cores.claro.topo, cores.claro.fundo)).toBeGreaterThanOrEqual(GRAFICO);
});

it('o vermelho da marca não serve para letra: por isso `traco` é outro tom', () => {
  for (const tema of [cores.claro, cores.escuro]) {
    expect(razao(tema.cor, tema.fundo)).toBeLessThan(TEXTO);
  }
});

it('o ícone e a abertura usam as cores do tema (DS-01 e DS-19)', () => {
  const config = readFileSync('apps/mobile/app.json', 'utf8');
  const fundos = [...config.matchAll(/"backgroundColor": "(#\w+)"/g)].map(([, cor]) => cor);
  const { cor, topo } = cores.claro;
  expect(fundos).toEqual([cor, topo, topo]);
});

describe('verde e amarelo (DS-26 a DS-28, ADR 0264)', () => {
  it('têm os valores do Design, iguais nos dois temas, e `risco` não existe mais', () => {
    for (const tema of [cores.claro, cores.escuro]) {
      expect(tema).toMatchObject({ feito: '#0E9448', alerta: '#FFCB2E', sobreAlerta: '#1C191A' });
      expect(tema).not.toHaveProperty('risco');
    }
  });

  it('o verde não passa sobre o vermelho nem sobre o botão do topo, e o amarelo não serve de letra', () => {
    const { feito, cor, superficieNoTopo, alerta, fundo } = cores.claro;
    expect(razao(feito, cor)).toBeLessThan(GRAFICO);
    expect(razao(feito, superficieNoTopo)).toBeLessThan(GRAFICO);
    expect(razao(alerta, fundo)).toBeLessThan(GRAFICO);
  });

  it('os tons antigos não sobraram, e verde e amarelo só aparecem onde o Design deixa', () => {
    const fontes = globSync('apps/mobile/{src,app}/**/*.{ts,tsx}').map((arquivo) => ({
      arquivo: arquivo.replaceAll('\\', '/'),
      texto: readFileSync(arquivo, 'utf8'),
    }));
    const usam = (padrao: RegExp) =>
      fontes.filter(({ texto }) => padrao.test(texto)).map(({ arquivo }) => basename(arquivo));
    expect(usam(/#8A4B00|#FFB74D/i)).toEqual([]);
    expect(usam(/#0E9448|#FFCB2E/i)).toEqual(['cores.ts']);
    expect(usam(/cores\.alerta|'alerta'|"alerta"/).sort()).toEqual([
      'BlocoDeAviso.tsx',
      'MensagemDeErro.tsx',
    ]);
    expect(usam(/cores\.feito|cor="feito"|cor: 'feito'/)).toEqual([]);
  });
});
