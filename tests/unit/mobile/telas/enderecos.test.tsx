// O que chega pelo endereço, que qualquer link pode montar (P-92 e P-93).
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { router, type Href } from 'expo-router';

import configuracao from '../../../../apps/mobile/app.json';
import { comPlano, corridaDe, PLANO_B } from '../estado/apoio';
import { abrirApp, act, existe, passar, screen } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const HOJE = '2027-01-06T07:42:00';
let inicial: Estado;
beforeAll(async () => {
  inicial = await comPlano(PLANO_B, '2027-01-06');
});

async function irPara(endereco: string) {
  await act(async () => router.navigate(endereco as Href));
  await passar();
}

describe('endereço', () => {
  test.each(['__proto__', 'constructor', 'toString', 'nada'])(
    'P-92: origem "%s" abre a tela, com "Voltar"',
    async (origem) => {
      await abrirApp(HOJE, { inicial });
      await irPara(`/mudancas?origem=${origem}`);
      expect(existe('tela-mudancas')).toBe(true);
      expect(screen.getByRole('button', { name: 'Voltar' })).toBeOnTheScreen();
      const { id } = corridaDe(inicial, '2027-01-08');
      await irPara(`/treino/${id}?origem=${origem}`);
      expect(existe('tela-detalhe')).toBe(true);
      await irPara(`/mudar-plano?origem=${origem}`);
      expect(existe('tela-mudar-plano')).toBe(true);
    },
  );

  test('P-93: endereço que não existe volta ao Hoje', async () => {
    const { endereco } = await abrirApp(HOJE, { inicial });
    await irPara('/nao-existe');
    expect(existe('tela-hoje')).toBe(true);
    expect(endereco()).toBe('/');
  });

  test('P-93: sem plano, endereço que não existe leva ao setup', async () => {
    await abrirApp(HOJE);
    await irPara('/nao-existe');
    expect(existe('passo-objetivo')).toBe(true);
  });

  test('P-93: o mapa de rotas do framework fica fora do app', () => {
    expect(configuracao.expo.plugins).toContainEqual(['expo-router', { sitemap: false }]);
  });
});
