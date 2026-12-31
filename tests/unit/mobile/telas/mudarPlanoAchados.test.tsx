// O que o QA e o Design acharam em "Mudar o plano" na rodada 1, pela tela: P-340 a P-345 e P-360.
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';

import {
  escreverTempo,
  mostrarTempo,
} from '../../../../apps/mobile/src/componentes/entradaDeNumero';
import { comPlano, comum, PLANO_B, viver } from '../estado/apoio';
import {
  abrirApp,
  escrever,
  existe,
  fireEvent,
  passar,
  screen,
  textoDe,
  tocar,
  tocarEm,
} from './apoio';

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

async function escolherData(ano: number, mes: number, dia: number) {
  await fireEvent(
    screen.getByTestId('calendario'),
    'onValueChange',
    { nativeEvent: {} },
    new Date(ano, mes - 1, dia, 12),
  );
  await passar();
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
        .mocked(AccessibilityInfo.announceForAccessibilityWithOptions)
        .mock.calls.map(([frase]) => frase)
        .filter((frase) => frase.startsWith('Sua meta'));
    jest.mocked(AccessibilityInfo.announceForAccessibilityWithOptions).mockClear();
    await tocar('resposta-objetivo');
    await escrever('meta', '5500');
    await tocar('distanciaKm-21.1');
    expect(ditas()).toHaveLength(1);
    expect(ditas()[0]).toMatch(
      /^Sua meta para 21,1 quilômetros, 2 horas, \d+ minutos?( e \d+ segundos?)?\.$/,
    );
    // Na fila: a frase do rodapé, que muda no mesmo toque, não a cala, nem ela à frase.
    expect(jest.mocked(AccessibilityInfo.announceForAccessibilityWithOptions)).toHaveBeenCalledWith(
      ditas()[0]!,
      { queue: true },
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
    await passar(200);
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

  // Passa enquanto o defeito existe. Corrigida a P-370, trocar por `test`.
  test.failing('P-370: incompleta, com "Outra" aberta, volta a última válida', async () => {
    await abrirMudarOPlano();
    await tocar('resposta-objetivo');
    const doPlano = valorDe('meta');
    await escrever('meta', '59');
    await tocar('distanciaKm-outra');
    await tocar('voltar');
    await tocar('resposta-objetivo');
    await tocar('distanciaKm-10');
    expect(valorDe('meta')).toBe(doPlano);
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

describe('P-341: a folha que não salvou não fecha (RN-81, CA-104, UX-64)', () => {
  const NAO_SALVOU = 'Não consegui salvar. Tente de novo.';
  /** Do passo que confirma: falha duas vezes, com a escolha à vista, e depois conclui. */
  async function falharEConcluir(
    { controle, guardado }: Awaited<ReturnType<typeof abrirMudarOPlano>>['repositorio'],
    escolha: string,
    botao = 'confirmar',
  ) {
    const antes = guardado()!;
    controle.falharAoGravar = true;
    for (let i = 0; i < 2; i++) {
      await tocar(botao);
      const folha = textoDe('folha-de-mudanca');
      expect(folha).toContain(escolha);
      // No rodapé: depois do que rola e antes dos botões.
      expect(textoDe('rolagem-da-folha')).not.toContain(NAO_SALVOU);
      expect(folha.indexOf(NAO_SALVOU)).toBeGreaterThan(-1);
      expect(folha.indexOf(NAO_SALVOU)).toBeLessThan(folha.lastIndexOf(textoDe(botao)));
      // Um aviso só, e o plano é o de antes.
      expect(existe('nao-salvou')).toBe(false);
      expect(guardado()!).toEqual(antes);
    }
    controle.falharAoGravar = false;
    await tocar(botao);
    expect(existe('folha-de-mudanca')).toBe(false);
    expect(guardado()!.mudancas).toHaveLength(antes.mudancas.length + 1);
    expect(textoDe('tela-hoje')).toContain('Pronto.');
  }
  const escolherOnzeDeAbril = () => escolherData(2027, 4, 11);

  test('só a data', async () => {
    const { repositorio } = await abrirMudarOPlano();
    await tocar('resposta-data');
    await escolherOnzeDeAbril();
    await falharEConcluir(repositorio, 'Mudar para 11 abr');
    expect(repositorio.guardado()!.plano!.respostas.dataDoObjetivo).toBe('2027-04-11');
  });

  test('a semana mais leve', async () => {
    const { repositorio } = await abrirMudarOPlano();
    await tocar('semana-mais-leve');
    await falharEConcluir(repositorio, '30%');
  });

  test('"Mudar treino", aberta do Hoje: não vou fazer', async () => {
    const { repositorio } = await abrirApp('2027-01-20T07:42:00', { inicial: planoB });
    await tocar('mudar');
    await tocar('opcao-naoVouFazer');
    await falharEConcluir(repositorio, 'Dá para encaixar na sexta', 'outra-saida');
  });

  test('escolher outra data tira o aviso, e cancelar deixa tudo como era', async () => {
    const { repositorio } = await abrirMudarOPlano();
    await tocar('resposta-data');
    await escolherOnzeDeAbril();
    repositorio.controle.falharAoGravar = true;
    await tocar('confirmar');
    expect(existe('folha-nao-salvou')).toBe(true);
    await escolherData(2027, 4, 18);
    expect(existe('folha-nao-salvou')).toBe(false);
    await tocarEm('Cancelar');
    expect(existe('folha-de-mudanca')).toBe(false);
    expect(textoDe('resposta-data')).toContain('Domingo, 14 mar');
  });
});

describe('P-342: plano concluído não se muda (RN-80, CA-105, UX-65)', () => {
  const DEPOIS = '2027-03-15';
  const comecarPeloPerfil = async (hoje = DEPOIS) => {
    const app = await abrirApp(`${hoje}T07:42:00`, { inicial: planoB });
    await tocar('aba-perfil');
    expect(textoDe('perfil-mudar-o-plano')).toBe('Montar um plano novo');
    expect(textoDe('tela-perfil')).not.toContain('Mudar o plano');
    expect(existe('perfil-tempo-recente-acao')).toBe(false);
    await tocar('perfil-mudar-o-plano');
    return app;
  };

  test.each(['completar', 'melhorarTempo', 'semObjetivo'])(
    'do Perfil, com o objetivo "%s", chega ao plano novo, e o concluído fica no histórico',
    async (objetivo) => {
      const { repositorio } = await comecarPeloPerfil();
      expect(existe('passo-objetivo')).toBe(true);
      const concluido = repositorio.guardado()!.plano!;
      await tocar(`objetivo-${objetivo}`);
      await tocar('seguir');
      // Em "Melhorar o tempo", quem começa escolhe a data (RN-08).
      if (objetivo === 'melhorarTempo') {
        await tocar('escolher-data');
        await escolherData(2027, 6, 13);
        await tocarEm('Usar esta data');
      }
      for (let i = 0; i < 4 && !existe('montar'); i++) await tocar('seguir');
      await tocar('montar', 3000);
      const { plano, anteriores } = repositorio.guardado()!;
      expect(plano!.respostas.objetivo).toBe(objetivo);
      expect(anteriores).toHaveLength(1);
      expect(anteriores[0]!.semanas).toEqual(concluido.semanas);
    },
  );

  test('"Fechar" no primeiro passo deixa o concluído igual', async () => {
    const { repositorio } = await comecarPeloPerfil();
    const antes = repositorio.guardado()!;
    await tocar('objetivo-semObjetivo');
    expect(textoDe('voltar')).toBe('Fechar');
    await tocar('voltar');
    const { plano, anteriores, rascunho } = repositorio.guardado()!;
    expect({ plano, anteriores, rascunho }).toEqual({
      plano: antes.plano,
      anteriores: antes.anteriores,
      rascunho: null,
    });
    expect(existe('passo-objetivo')).toBe(false);
  });

  test('no dia do objetivo ainda se muda; se o dia vira com a tela aberta, ela fecha no Hoje', async () => {
    const { relogio, endereco } = await abrirMudarOPlano('2027-03-14');
    await tocar('resposta-semana');
    await tocar('corridas-3');
    expect(existe('passo-semana')).toBe(true);
    relogio.irPara(`${DEPOIS}T00:00:05`);
    await tocar('seguir');
    expect(endereco()).toBe('/');
    expect(existe('plano-concluido')).toBe(true);
    expect(existe('dialogo-descartar')).toBe(false);
  });
});

describe('P-343: o motivo acompanha a data trocada (RN-78, CA-106, UX-66)', () => {
  const MOTIVO =
    /14 mar, a data que o seu plano tem, fica antes do começo do plano novo\. Esta é a sugerida\./;

  test('trocando só as corridas: na tela única, na prévia e na tela do objetivo, a mesma frase', async () => {
    const hoje = '2027-03-14';
    // O objetivo já está feito: o plano novo só pode começar amanhã, depois dele.
    await abrirApp(`${hoje}T07:42:00`, { inicial: viver(planoB, '2027-01-20', hoje) });
    await tocar('aba-perfil');
    await tocar('perfil-mudar-o-plano');
    expect(textoDe('resposta-data')).not.toMatch(MOTIVO);
    await tocar('resposta-semana');
    await tocar('corridas-3');
    await tocar('seguir');
    expect(textoDe('previa-Data')).toMatch(MOTIVO);
    expect(comum(screen.getByTestId('previa-Data').props['accessibilityLabel'])).toContain(
      '14 de março, a data que o seu plano tem, fica antes do começo do plano novo.',
    );
    await tocar('mudar-outra-coisa');
    expect(textoDe('resposta-data')).toMatch(MOTIVO);
    expect(comum(screen.getByTestId('resposta-data').props['accessibilityLabel'])).toContain(
      'fica antes do começo do plano novo',
    );
    await tocar('resposta-objetivo');
    expect(textoDe('data-do-objetivo')).toMatch(MOTIVO);
    // Escolher outra data tira o motivo.
    await tocar('data-do-objetivo-acao');
    await escolherData(2027, 6, 13);
    await tocarEm('Usar esta data');
    await tocar('voltar');
    expect(textoDe('resposta-data')).toContain('Domingo, 13 jun');
    expect(textoDe('resposta-data')).not.toMatch(MOTIVO);
  });

  test('antes do início, a linha "Datas" também diz', async () => {
    const inicial = await comPlano({ ...PLANO_B, dataDoObjetivo: '2027-01-10' }, '2027-01-04');
    await abrirApp('2027-01-04T07:42:00', { inicial });
    await tocar('aba-perfil');
    await tocar('perfil-mudar-o-plano');
    await tocar('resposta-datas');
    await tocar('outro-inicio');
    await escolherData(2027, 1, 11);
    await tocarEm('Usar esta data');
    await tocar('voltar');
    expect(textoDe('resposta-datas')).toMatch(
      /10 jan, a data que o seu plano tem, fica antes do começo/,
    );
  });
});
