// Defeitos que o QA achou em "Mudar o plano", pela tela. `test.failing` passa enquanto o defeito existe e
// quebra quando ele é corrigido: aí, vira `test`.
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, expect, jest, test } from '@jest/globals';

import { comPlano, PLANO_B, viver } from '../estado/apoio';
import { abrirApp, escrever, existe, fireEvent, passar, screen, textoDe, tocar } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

let planoB: Estado;
beforeAll(async () => {
  planoB = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-19');
});

async function abrirMudarOPlano(hoje = '2027-01-20') {
  const app = await abrirApp(`${hoje}T07:42:00`, { inicial: planoB });
  await tocar('aba-perfil');
  await tocar('perfil-mudar-o-plano');
  return app;
}

test.failing(
  'P-340: com outra distância, o campo da meta mostra a sugestão que será gravada',
  async () => {
    await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    await escrever('meta', '5500');
    await tocar('distanciaKm-21.1');
    const naTela = screen.getByTestId('meta').props['value'];
    await tocar('seguir');
    expect(textoDe('previa-Meta')).toContain(String(naTela));
  },
);

test.failing('P-341: a data que não salvou avisa no Hoje', async () => {
  const { repositorio } = await abrirMudarOPlano();
  await tocar('resposta-data');
  await fireEvent(
    screen.getByTestId('calendario'),
    'onValueChange',
    { nativeEvent: {} },
    new Date(2027, 3, 11, 12),
  );
  await passar();
  repositorio.controle.falharAoGravar = true;
  await tocar('confirmar');
  expect(existe('tela-hoje')).toBe(true);
  expect(existe('nao-salvou')).toBe(true);
});

test.failing('P-342: com o plano concluído, "Mudar o plano" não é um beco sem saída', async () => {
  await abrirMudarOPlano('2027-03-15');
  // Ou o Perfil leva ao plano novo, como o Plano faz, ou a data tem como ser escolhida.
  if (!existe('tela-mudar-plano')) return;
  await tocar('resposta-semana');
  await tocar('corridas-3');
  await tocar('seguir');
  expect(existe('tela-o-que-muda') || existe('data-do-objetivo-acao')).toBe(true);
});
