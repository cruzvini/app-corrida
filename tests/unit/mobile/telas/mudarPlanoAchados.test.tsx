// O que o QA e o Design acharam em "Mudar o plano" na rodada 1, pela tela: P-340 a P-345 e P-360.
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';

import {
  escreverTempo,
  mostrarTempo,
} from '../../../../apps/mobile/src/componentes/entradaDeNumero';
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

const valorDe = (testID: string) => screen.getByTestId(testID).props['value'] as string;
const sairDoCampo = async (testID: string) => {
  await fireEvent(screen.getByTestId(testID), 'blur');
  await passar(20);
};

describe('P-340: a meta é da distância (RN-78, CA-103, UX-63)', () => {
  test('outra distância troca a meta digitada na hora, e é ela que a prévia mostra e o plano grava', async () => {
    const { repositorio } = await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    await escrever('meta', '5500');
    await tocar('distanciaKm-21.1');
    const naTela = valorDe('meta');
    expect(naTela).toMatch(/^2:\d\d:\d\d$/);
    expect(existe('voltar-a-sugestao')).toBe(false);
    expect(textoDe('passo-objetivo')).toContain('Sua meta para 21,1 km');
    await tocar('voltar');
    expect(textoDe('resposta-tempo')).toContain(`Meta de ${naTela}`);
    await tocar('ver-o-que-muda');
    expect(textoDe('previa-Meta')).toContain(naTela);
    await tocar('confirmar');
    const { metaSegundos } = repositorio.guardado()!.plano!.respostas;
    expect(mostrarTempo(escreverTempo(metaSegundos))).toBe(naTela);
  });

  test('de volta a 10 km, a meta é a do plano, e nada mudou', async () => {
    await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    const doPlano = valorDe('meta');
    await escrever('meta', '5500');
    await tocar('distanciaKm-21.1');
    await tocar('distanciaKm-10');
    expect(valorDe('meta')).toBe(doPlano);
    expect(textoDe('efeito-no-plano')).toBe('O plano já está assim. Nada muda.');
  });

  test('em "Outra", sem distância que valha, a meta digitada espera; com uma, sai', async () => {
    await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    await escrever('meta', '5500');
    await tocar('distanciaKm-outra');
    expect(existe('meta')).toBe(false);
    await tocar('distanciaKm-10');
    expect(valorDe('meta')).toBe('55:00');
    await tocar('distanciaKm-outra');
    await escrever('distanciaKm-outra-campo', '0');
    await tocar('distanciaKm-10');
    expect(valorDe('meta')).toBe('55:00');
    await tocar('distanciaKm-outra');
    await escrever('distanciaKm-outra-campo', '12');
    expect(valorDe('meta')).not.toBe('55:00');
  });

  test('o leitor de tela ouve a meta nova uma vez; em "Outra", só ao sair do campo', async () => {
    await abrirMudarOPlano();
    const ditas = () =>
      jest
        .mocked(AccessibilityInfo.announceForAccessibility)
        .mock.calls.map(([frase]) => frase)
        .filter((frase) => frase.startsWith('Sua meta'));
    jest.mocked(AccessibilityInfo.announceForAccessibility).mockClear();
    await tocar('resposta-objetivo');
    await escrever('meta', '5500');
    await tocar('distanciaKm-21.1');
    expect(ditas()).toHaveLength(1);
    expect(ditas()[0]).toMatch(
      /^Sua meta para 21,1 quilômetros, 2 horas, \d+ minutos?( e \d+ segundos?)?\.$/,
    );
    // A que veio do app não é meta perdida.
    await tocar('distanciaKm-10');
    expect(ditas()).toHaveLength(1);
    await escrever('meta', '5500');
    await tocar('distanciaKm-outra');
    await escrever('distanciaKm-outra-campo', '1');
    await escrever('distanciaKm-outra-campo', '12');
    expect(ditas()).toHaveLength(1);
    await sairDoCampo('distanciaKm-outra-campo');
    expect(ditas()).toHaveLength(2);
    expect(ditas()[1]).toMatch(/^Sua meta para 12 quilômetros, 1 hora/);
  });
});

describe('P-345: meta apagada ou incompleta ao sair (RN-78, CA-108, UX-68)', () => {
  test.each([
    ['apagada', ''],
    ['só "5"', '5'],
  ])('%s: a tela única mostra a do plano, sem rodapé, e sair não pergunta', async (_, digitado) => {
    await abrirMudarOPlano();
    const antes = textoDe('resposta-tempo');
    await tocar('resposta-objetivo');
    const doPlano = valorDe('meta');
    await escrever('meta', '55');
    await escrever('meta', digitado);
    await sairDoCampo('meta');
    await tocar('voltar');
    expect(textoDe('resposta-tempo')).toBe(antes);
    expect(existe('efeito-no-plano')).toBe(false);
    expect(existe('ver-o-que-muda')).toBe(false);
    await tocar('resposta-objetivo');
    expect(valorDe('meta')).toBe(doPlano);
    await tocar('voltar');
    await tocar('voltar');
    expect(existe('dialogo-descartar')).toBe(false);
    expect(existe('tela-perfil')).toBe(true);
  });

  test('volta a que ela tinha digitado inteira, e não a sugestão nem o que passou pelo campo', async () => {
    await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    await escrever('meta', '5500');
    await sairDoCampo('meta');
    // Apagando 55:00, o campo passa por 5:50, que para 10 km não é tempo, e por 0:55.
    for (const digitado of ['550', '55', '5', '']) await escrever('meta', digitado);
    await tocar('voltar');
    expect(textoDe('resposta-tempo')).toContain('Meta de 55:00');
    expect(textoDe('efeito-no-plano')).toBe('O plano continua de onde está.');
  });

  test('"Ver o que muda" com o campo vazio cobra a meta', async () => {
    await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    await escrever('meta', '');
    await tocar('seguir');
    expect(existe('tela-o-que-muda')).toBe(false);
    expect(existe('meta-erro')).toBe(true);
  });

  test('na tela do tempo recente, voltar é sair: sem pergunta se só a meta ficou vazia', async () => {
    const { repositorio } = await abrirApp('2027-01-20T07:42:00', { inicial: planoB });
    await tocar('aba-perfil');
    await tocar('perfil-tempo-recente-acao');
    await escrever('meta', '');
    await tocar('voltar');
    expect(existe('dialogo-descartar')).toBe(false);
    expect(existe('tela-perfil')).toBe(true);
    await tocar('perfil-tempo-recente-acao');
    await escrever('tempo', '2700');
    await escrever('meta', '');
    await tocar('voltar');
    expect(existe('dialogo-descartar')).toBe(true);
    expect(repositorio.guardado()!.plano).toEqual(planoB.plano);
  });
});

test('P-360 e DS-47: o risco do prazo vem logo depois da data, e antes do tempo recente', async () => {
  await abrirMudarOPlano('2027-01-25');
  await tocar('resposta-objetivo');
  await tocar('distanciaKm-21.1');
  const tela = textoDe('passo-objetivo');
  const [data, risco, tempo] = ['Data do objetivo', 'Prazo curto', 'Tempo recente'].map((texto) =>
    tela.indexOf(texto),
  );
  expect(data).toBeGreaterThan(-1);
  expect(risco).toBeGreaterThan(data!);
  expect(tempo).toBeGreaterThan(risco!);
});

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
