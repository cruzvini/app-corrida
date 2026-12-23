// O setup pela tela: do primeiro toque ao primeiro treino (CA-01 a CA-04, CA-09 e CA-13).
import { afterEach, describe, expect, jest, test } from '@jest/globals';

import { comum, sem, PLANO_B, comPlano, viver } from '../estado/apoio';
import {
  abrirApp,
  escrever,
  existe,
  passar,
  reabrirApp,
  screen,
  textoDe,
  tocar,
  tocarEm,
} from './apoio';

const HOJE = '2026-12-22T07:42:00';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function responderAte(passo: 'semana' | 'datas' | 'resumo', nivel = 'iniciante') {
  await tocar('objetivo-completar');
  await tocar('distanciaKm-10');
  await tocar('seguir');
  await tocar(`nivel-${nivel}`);
  if (nivel !== 'naoPraticante') await escrever('corrida-mais-longa', '5');
  await escrever('idade', '34');
  await tocar('seguir');
  if (passo === 'semana') return;
  await tocar('seguir');
  if (passo === 'datas') return;
  await tocar('seguir');
}

describe('setup', () => {
  test('CA-01: sem plano, abre no setup, e nenhum passo pede nome, peso, lesão ou conta', async () => {
    const { endereco } = await abrirApp(HOJE);
    expect(endereco()).toBe('/setup');
    const vistos = [textoDe('passo-objetivo')];
    await tocar('objetivo-completar');
    await tocar('distanciaKm-10');
    await tocar('seguir');
    vistos.push(textoDe('passo-corrida'));
    await tocar('nivel-naoPraticante');
    await escrever('idade', '34');
    await tocar('seguir');
    vistos.push(textoDe('passo-semana'));
    await tocar('seguir');
    vistos.push(textoDe('passo-datas'));
    await tocar('seguir');
    vistos.push(textoDe('passo-resumo'));
    expect(vistos.join(' ')).not.toMatch(/nome|peso|lesã|e-mail|senha|strava|piu/i);
    // P-90, CA-40: o que o app diz dos dados, antes de pedir qualquer um.
    expect(vistos[0]).toContain('O app não envia os seus dados');
    expect(vistos[0]).toContain('cópia de segurança');
  });

  test('UX-02 e CA-09: chega ao primeiro treino em 10 toques e dois números', async () => {
    await abrirApp(HOJE);
    await tocar('objetivo-completar');
    await tocar('distanciaKm-10');
    await tocar('seguir');
    await tocar('nivel-iniciante');
    // Tocar em cada um dos dois campos também conta.
    await escrever('corrida-mais-longa', '5');
    await escrever('idade', '34');
    await tocar('seguir');
    await tocar('seguir');
    await tocar('seguir');
    await tocar('montar');
    expect(existe('tela-hoje')).toBe(true);
    expect(textoDe('treino-de-hoje-previsto')).toContain('Leve');
    expect(textoDe('plano-pronto')).toContain('Seu plano está pronto');
  });

  test('CA-02: fechar em cada passo e reabrir volta ao mesmo passo, com as respostas', async () => {
    let { repositorio } = await abrirApp(HOJE);
    await responderAte('semana');
    ({ repositorio } = await reabrirApp(HOJE, repositorio));
    expect(existe('passo-semana')).toBe(true);
    await tocar('corridas-4');
    ({ repositorio } = await reabrirApp(HOJE, repositorio));
    expect(screen.getByTestId('corridas-4')).toBeChecked();
    await tocar('voltar');
    expect(screen.getByTestId('idade').props['value']).toBe('34');
    expect(screen.getByTestId('corrida-mais-longa').props['value']).toBe('5');
  });

  test('CA-03: a data sugerida vem marcada, com 13 semanas e o motivo', async () => {
    await abrirApp(HOJE);
    await responderAte('datas');
    const tela = textoDe('passo-datas');
    expect(tela).toContain('Domingo, 28 mar 2027');
    expect(tela).toContain(
      'Sugerida: 13 semanas cheias para subir aos poucos a partir de 5 km, com 3 corridas por semana, no nível Iniciante.',
    );
  });

  test('"Continuar" sem resposta mostra o erro, e ele some quando o valor vale', async () => {
    await abrirApp(HOJE);
    await tocar('seguir');
    expect(textoDe('erro-objetivo')).toBe('Escolha um objetivo.');
    await tocar('objetivo-completar');
    expect(existe('erro-objetivo')).toBe(false);
    await tocar('seguir');
    expect(textoDe('erro-distanciaKm')).toBe('Escolha a distância.');
    await tocar('distanciaKm-outra');
    await escrever('distanciaKm-outra-campo', '150');
    expect(textoDe('distanciaKm-outra-campo-erro')).toContain('Use uma distância de 1 a 100 km.');
    await escrever('distanciaKm-outra-campo', '12,5');
    expect(existe('distanciaKm-outra-campo-erro')).toBe(false);
    await tocar('seguir');

    await tocar('seguir');
    expect(textoDe('erro-nivel')).toBe('Escolha um nível.');
    await tocar('nivel-iniciante');
    // O campo que acabou de abrir não nasce com erro.
    expect(existe('corrida-mais-longa-erro')).toBe(false);
    await tocar('seguir');
    expect(textoDe('corrida-mais-longa-erro')).toContain('Informe a distância, mesmo que seja 0.');
    expect(textoDe('idade-erro')).toContain('Informe a sua idade.');
  });

  test('CA-04: prazo curto avisa com alternativas, deixa seguir e fica no resumo e no Plano (CA-05)', async () => {
    const respostas = {
      ...sem(PLANO_B, 'tempoRecente', 'atividades'),
      objetivo: 'completar',
      distanciaKm: 21.1,
      corridaMaisLongaKm: 5,
      inicio: '2026-12-28',
      dataDoObjetivo: '2027-02-21',
    } as const;
    const { repositorio } = await abrirApp(HOJE);
    await responderAte('datas', 'intermediario');
    await screen.unmount();
    // A data escolhida no calendário do sistema, que o Jest não abre.
    const guardado = repositorio.guardado()!;
    const comData = { ...guardado, rascunho: { respostas, passo: 'datas' } };
    jest.restoreAllMocks();
    await abrirApp(HOJE, { inicial: comData });

    const aviso = textoDe('risco-RK-1-prazoCurto');
    expect(aviso).toContain('Prazo curto para 21,1 km');
    expect(aviso).toMatch(/21,1 km até \d+ \w+ 2027.*\d+ km até 21 fev 2027/);
    expect(textoDe('passo-datas')).toContain('Dá para continuar assim. Fica anotado no Plano.');
    await tocar('seguir');
    expect(textoDe('pontos-de-atencao')).toContain('Prazo curto para 21,1 km');
    await tocar('montar');
    await tocar('aba-plano');
    expect(textoDe('tela-plano')).toContain('Você seguiu com: prazo curto para 21,1 km.');
  });

  test('a alternativa do aviso troca a resposta, e o aviso some', async () => {
    await abrirApp(HOJE);
    await responderAte('semana', 'naoPraticante');
    await tocar('corridas-6');
    expect(textoDe('risco-RK-4-muitasCorridas')).toContain('Pouca recuperação');
    await tocarEm(/^Correr 5/);
    expect(existe('risco-RK-4-muitasCorridas')).toBe(false);
    expect(screen.getByTestId('corridas-5')).toBeChecked();
  });

  test('outras atividades entram por botão, contam e saem ao chegar a zero', async () => {
    await abrirApp(HOJE);
    await responderAte('semana');
    await tocarEm('Adicionar Musculação');
    expect(textoDe('passo-semana')).toContain('Treino que inclui pernas conta em inferiores.');
    await tocar('vezes-superiores-diminuir');
    expect(existe('vezes-superiores')).toBe(false);
    await tocarEm('Adicionar Natação');
    for (let i = 0; i < 3; i++) await tocar('vezes-natacao-aumentar');
    expect(textoDe('passo-semana')).toContain(
      'São 7 atividades por semana, então algum dia pode ter duas.',
    );
  });

  test('"Melhorar o tempo": 6 passos, tempo digitado e meta sugerida (UX-04)', async () => {
    const respostas = { ...sem(PLANO_B, 'tempoRecente'), inicio: '2027-01-06' };
    const inicial = {
      ...(await comPlano(PLANO_B, '2027-01-06')),
      plano: null,
      rascunho: { respostas, passo: 'tempo' },
    };
    await abrirApp('2027-01-06T07:42:00', { inicial });
    expect(textoDe('passo-tempo')).toContain('5 de 6');
    await tocar('seguir');
    expect(textoDe('erro-distancia')).toBe('Escolha a distância do seu tempo.');
    await tocar('distancia-5');
    await tocar('seguir');
    expect(textoDe('tempo-erro')).toContain('Informe o tempo ou siga sem ele.');
    await escrever('tempo', '030');
    expect(textoDe('tempo-erro')).toContain('Confira o tempo: daria um pace de 0:06/km.');
    await escrever('tempo', '2800');
    expect(screen.getByTestId('tempo').props['value']).toBe('28:00');
    expect(screen.getByTestId('meta').props['value']).toBe('56:50');
    expect(textoDe('passo-tempo')).toContain('Sugestão: hoje você faria em cerca de 58:23.');

    await escrever('meta', '5000');
    expect(textoDe('risco-RK-5-metaAgressiva')).toContain('Meta puxada');
    await tocarEm(/^Usar 56:50/);
    expect(screen.getByTestId('meta').props['value']).toBe('56:50');
    await escrever('meta', '1140');
    await tocar('seguir');
    expect(textoDe('meta-erro')).toContain('Confira a meta: daria um pace de 1:10/km.');
    await tocar('voltar-a-sugestao');
    await tocar('seguir');
    expect(textoDe('resposta-objetivo')).toContain('10 km em 56:50');
  });

  test('editar pelo resumo: salva e volta; o que falta vem em seguida; voltar não salva', async () => {
    await abrirApp(HOJE);
    await responderAte('resumo');
    await tocar('resposta-semana-editar');
    expect(textoDe('passo-semana')).not.toContain(' de 5');
    await tocar('corridas-2');
    await tocar('voltar');
    expect(textoDe('resposta-semana')).toContain('3 corridas');
    await tocar('resposta-semana-editar');
    await tocar('corridas-2');
    await tocarEm('Salvar');
    expect(textoDe('resposta-semana')).toContain('2 corridas');

    await tocar('resposta-objetivo-editar');
    await tocar('objetivo-melhorarTempo');
    await tocarEm('Salvar');
    // A data e o tempo nunca foram perguntados. A data sugerida deixou de valer.
    expect(existe('passo-datas')).toBe(true);
    await tocar('seguir');
    expect(textoDe('erro-dataDoObjetivo')).toBe('Escolha a data do objetivo.');
    await tocar('voltar');
    expect(existe('passo-objetivo')).toBe(true);
    await tocar('voltar');
    expect(comum(textoDe('resposta-objetivo'))).toContain('Completar 10 km');
  });

  test('CA-13: se o plano não sai, as respostas ficam e dá para tentar de novo', async () => {
    let falhar = true;
    const falha = { ok: false, erro: 'provedor' } as const;
    const { gerarPlano } = jest
      .requireActual<typeof import('../../../../apps/mobile/src/estado/motor')>(
        '../../../../apps/mobile/src/estado/motor',
      )
      .dependenciasDoApp();
    await abrirApp(HOJE, {
      gerarPlano: async (...pedido) => (falhar ? falha : gerarPlano(...pedido)),
    });
    await responderAte('resumo');
    await tocar('montar');
    expect(textoDe('falha-ao-montar')).toContain('Não consegui montar o plano');
    expect(textoDe('resposta-objetivo')).toContain('Completar 10 km');
    falhar = false;
    await tocarEm('Tentar de novo');
    expect(existe('tela-hoje')).toBe(true);
  });

  test('montagem demorada: o botão diz o que faz e não aceita outro toque', async () => {
    let soltar: () => void = () => undefined;
    let pedidos = 0;
    await abrirApp(HOJE, {
      gerarPlano: () => {
        pedidos++;
        return new Promise((resolver) => {
          soltar = () => resolver({ ok: false, erro: 'provedor' });
        });
      },
    });
    await responderAte('resumo');
    await tocar('montar', 100);
    expect(textoDe('montar')).toBe('Montar meu plano');
    await passar(400);
    expect(textoDe('montar')).toBe('Montando seu plano');
    await tocar('montar');
    expect(pedidos).toBe(1);
    soltar();
    await passar();
    expect(textoDe('montar')).toBe('Tentar de novo');
  });

  test('CA-21: plano novo depois do concluído vem com as respostas e pergunta só o que mudou', async () => {
    const inicial = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-03-14');
    await abrirApp('2027-03-15T07:42:00', { inicial });
    expect(textoDe('plano-concluido')).toContain('Foram 10 semanas até os 10 km');
    await tocar('plano-novo');
    expect(textoDe('passo-objetivo')).toContain('1 de 4');
    expect(textoDe('passo-objetivo')).not.toContain('Poucas perguntas');
    expect(screen.getByTestId('objetivo-melhorarTempo')).toBeChecked();
    await tocarEm(/Fechar/);
    expect(existe('plano-concluido')).toBe(true);

    await tocar('plano-novo');
    await tocar('objetivo-completar');
    await tocar('distanciaKm-21.1');
    await tocar('seguir');
    expect(existe('passo-datas')).toBe(true);
    await tocar('seguir');
    expect(textoDe('resposta-corrida')).toContain('Intermediário, corrida mais longa de');
    await tocar('montar');
    expect(textoDe('tela-hoje')).toContain('Semana 1 de');
  });
});
