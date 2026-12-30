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

  it('pede 8 depois da seta e do número, e 12 depois de um nome sem seta (DS-71)', () => {
    expect(escolherVaga({ nome: nome(FEITO + 8) }, LARGURA, FEITO)).toBe('nome');
    expect(escolherVaga({ nome: nome(FEITO + 7) }, LARGURA, FEITO)).toBe('propria');
    expect(escolherVaga({ nome: linha(FEITO + 12) }, LARGURA, FEITO)).toBe('nome');
    expect(escolherVaga({ nome: linha(FEITO + 11) }, LARGURA, FEITO)).toBe('propria');
    const comMedida = (livre: number) =>
      escolherVaga({ nome: nome(0), medida: linha(livre) }, LARGURA, NAO_FEITO);
    expect(comMedida(NAO_FEITO + 8)).toBe('medida');
    expect(comMedida(NAO_FEITO + 7)).toBe('propria');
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

  it('em qualquer largura, nunca encosta no vizinho, e só desce quando não cabe', () => {
    const DURACAO_EMBAIXO = { y: 112, height: 21 };
    for (let livreNoNome = 0; livreNoNome <= 200; livreNoNome += 1) {
      for (let livreNaMedida = 0; livreNaMedida <= 200; livreNaMedida += 4) {
        for (const daSituacao of [FEITO, NAO_FEITO, 1.5 * NAO_FEITO]) {
          for (const comDuracao of [false, true]) {
            const linhas = {
              nome: nome(livreNoNome),
              medida: linha(livreNaMedida, { height: 96 }),
              ...(comDuracao ? { duracao: linha(200, DURACAO_EMBAIXO) } : null),
            };
            const caberia = {
              nome: livreNoNome >= daSituacao + 8,
              medida: livreNaMedida >= daSituacao + 8,
              duracao: comDuracao,
              propria: true,
            };
            const esperada = (['nome', 'medida', 'duracao', 'propria'] as const).find(
              (vaga) => caberia[vaga],
            );
            // Um `expect` por combinação custa caro: só o que errar chega a ele.
            const vaga = escolherVaga(linhas, LARGURA, daSituacao);
            if (vaga !== esperada) {
              expect({ livreNoNome, livreNaMedida, daSituacao, vaga }).toEqual({ vaga: esperada });
            }
          }
        }
      }
    }
  });
});
