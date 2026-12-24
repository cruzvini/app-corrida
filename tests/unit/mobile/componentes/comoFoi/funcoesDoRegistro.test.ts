// O que a folha "Como foi?" pergunta e entrega (2-ux.md da entrega 003, seção 2).
import { describe, expect, it } from '@jest/globals';

import {
  aoTocarEmSalvar,
  contaDesde,
  oQueMudou,
  temMudanca,
} from '../../../../../apps/mobile/src/componentes/comoFoi/funcoesDoRegistro';

const contar = (texto: string) => texto.trim().length;
const VAZIO = { comentario: null, grupos: [] };
const COMENTADO = { comentario: 'Bom', grupos: ['costas'] };

describe('aoTocarEmSalvar', () => {
  const tocar = (
    salvo: { comentario: string | null; grupos: readonly string[] },
    texto: string,
    grupos: readonly string[] = [],
    comGrupos = false,
  ) => aoTocarEmSalvar(salvo, { texto, grupos }, { limite: 5, contar, comGrupos });

  it.each([
    ['texto novo', tocar(VAZIO, 'Oi'), 'salvar'],
    ['passou do limite', tocar(VAZIO, 'Oi, tudo'), 'encurtar'],
    ['no limite', tocar(VAZIO, 'cinco'), 'salvar'],
    ['corrida só com espaços', tocar(VAZIO, '   '), 'escrever'],
    ['limpou um comentário salvo', tocar(COMENTADO, ' ', ['costas'], true), 'perguntar'],
    ['musculação só com grupos', tocar(VAZIO, '', ['costas'], true), 'salvar'],
    [
      'musculação que tirou todos',
      tocar({ ...COMENTADO, comentario: null }, '', [], true),
      'salvar',
    ],
    ['musculação sem nada', tocar(VAZIO, '', [], true), 'fechar'],
    ['nada mudou', tocar(COMENTADO, 'Bom', ['costas'], true), 'fechar'],
  ])('%s', (_caso, obtido, esperado) => {
    expect(obtido).toBe(esperado);
  });
});

it('entrega só o que mudou: o motor recusa grupos em corrida', () => {
  const mudou = (texto: string, grupos: readonly string[]) =>
    oQueMudou(COMENTADO, { texto, grupos }, { contar });
  expect(mudou('Bom', ['costas'])).toEqual({});
  expect(mudou('Ruim', ['costas'])).toEqual({ comentario: 'Ruim' });
  expect(mudou('  ', ['costas'])).toEqual({ comentario: null });
  expect(mudou('Bom', [])).toEqual({ grupos: [] });
  expect(temMudanca({ grupos: [] })).toBe(true);
  expect(temMudanca({})).toBe(false);
});

it('o contador aparece a partir de 400', () => {
  expect(contaDesde(500)).toBe(400);
});
