// Em que linha do Hoje "Feito" e "Não feito" entram (ADR 0274), com as larguras que o Design mediu no
// app em 375: 335 entre as margens, 71 para "Feito" e 110 para "Não feito".
import { describe, expect, it } from '@jest/globals';

import {
  escolherVaga,
  type Linha,
} from '../../../../../apps/mobile/src/componentes/situacao/vagas';

const LARGURA = 335;
const FEITO = 71;
const NAO_FEITO = 110;

/** Uma linha com `livre` pontos depois do que está escrito. */
const linha = (livre: number, extra: Partial<Linha> = {}): Linha => ({
  x: 0,
  y: 0,
  width: LARGURA - livre,
  height: 54,
  ...extra,
});
const nome = (livre: number) => linha(livre, { comSeta: true });

describe('escolherVaga', () => {
  it.each([
    ['Corrida e caminhada', 120, 'nome', 'nome'],
    ['Natação', 134, 'nome', 'nome'],
    ['Funcional', 107, 'nome', 'medida'],
    ['Superiores', 83, 'nome', 'medida'],
    ['Ioga ou pilates', 2, 'medida', 'medida'],
  ] as const)('%s, com %d livres', (_, livre, feito, naoFeito) => {
    const linhas = { nome: nome(livre), medida: linha(175) };
    expect(escolherVaga(linhas, LARGURA, FEITO)).toBe(feito);
    expect(escolherVaga(linhas, LARGURA, NAO_FEITO)).toBe(naoFeito);
  });

  it('pede 8 depois da seta e 12 depois de um texto (DS-62)', () => {
    expect(escolherVaga({ nome: nome(FEITO + 8) }, LARGURA, FEITO)).toBe('nome');
    expect(escolherVaga({ nome: nome(FEITO + 7) }, LARGURA, FEITO)).toBe('propria');
    expect(escolherVaga({ nome: linha(FEITO + 12) }, LARGURA, FEITO)).toBe('nome');
    expect(escolherVaga({ nome: linha(FEITO + 11) }, LARGURA, FEITO)).toBe('propria');
  });

  it('no nome que quebra, conta de onde a última palavra começa', () => {
    const palavra = { y: 0, width: 150, height: 54, comSeta: true };
    expect(escolherVaga({ nome: { ...palavra, x: 0 } }, LARGURA, FEITO)).toBe('nome');
    expect(escolherVaga({ nome: { ...palavra, x: 140 } }, LARGURA, FEITO)).toBe('propria');
  });

  it('usa o espaço da duração só quando ela está embaixo do número', () => {
    const medida = linha(100, { height: 96 });
    const comDuracao = (y: number) =>
      escolherVaga(
        { nome: nome(50), medida, duracao: linha(200, { y, height: 21 }) },
        LARGURA,
        NAO_FEITO,
      );
    expect(comDuracao(112)).toBe('duracao');
    // Ao lado do número, é a mesma linha: não há outro espaço.
    expect(comDuracao(80)).toBe('propria');
  });

  it('outra atividade com letra grande abre uma linha só para ela', () => {
    expect(escolherVaga({ nome: nome(5), medida: linha(20) }, LARGURA, FEITO)).toBe('propria');
  });

  it('espera o nome ser medido', () => {
    expect(escolherVaga({}, LARGURA, FEITO)).toBeNull();
    expect(escolherVaga({ medida: linha(200) }, LARGURA, FEITO)).toBeNull();
  });
});
