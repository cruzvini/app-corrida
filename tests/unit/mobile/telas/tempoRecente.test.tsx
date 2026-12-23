// O tempo recente: oferta no setup e, com o plano em andamento, informar, corrigir e tirar (RN-67, RN-68,
// CA-53 a CA-55, UX-28 a UX-31).
import * as motor from '@app-corrida/rules-engine';
import type { Estado, RespostasParciais } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { router } from 'expo-router';
import { AccessibilityInfo } from 'react-native';

import { comPlano, corridaDe, PLANO_A, PLANO_B, sem, treinosDe, viver } from '../estado/apoio';
import {
  abrirApp,
  act,
  escrever,
  existe,
  passar,
  reabrirApp,
  screen,
  textoDe,
  tocar,
  tocarEm,
} from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const as7 = (dia: string) => `${dia}T07:42:00`;
const COMPLETAR: RespostasParciais = {
  ...sem(PLANO_B, 'tempoRecente', 'dataDoObjetivo'),
  objetivo: 'completar',
};
const medidas = (estado: Estado) =>
  treinosDe(estado).map(({ data, tipo, distanciaKm }) => [data, tipo, distanciaKm]);

let planoB: Estado;
let semTempo: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, '2027-01-06');
  semTempo = await comPlano(COMPLETAR, '2027-01-06');
});

describe('no setup (S2)', () => {
  const HOJE = as7('2026-12-22');
  async function ateONivel(objetivo = 'completar') {
    const app = await abrirApp(HOJE);
    await tocar(`objetivo-${objetivo}`);
    if (objetivo !== 'semObjetivo') await tocar('distanciaKm-10');
    await tocar('seguir');
    await tocar('nivel-iniciante');
    await escrever('corrida-mais-longa', '5');
    await escrever('idade', '34');
    return app;
  }

  test('CA-54 e UX-28: fechada, a oferta não pede nada; aberta e vazia, não impede de seguir', async () => {
    await ateONivel();
    expect(textoDe('oferta-do-tempo')).toBe(
      'Tenho um tempo recente | Opcional. Com ele, as corridas vêm também com o pace.',
    );
    expect(textoDe('passo-corrida')).toContain('2 de 5');
    const foco = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');
    await tocar('tenho-tempo');
    expect(foco).toHaveBeenCalledTimes(1);
    expect(textoDe('oferta-do-tempo')).toContain(
      'Dos últimos 3 meses, de prova ou de treino em que você correu o mais rápido que conseguia.',
    );
    await tocar('seguir');
    expect(existe('passo-semana')).toBe(true);
    await tocar('seguir');
    await tocar('seguir');
    expect(existe('resposta-tempo')).toBe(false);
  });

  test('pela metade, mostra o erro e a saída; "Seguir sem o tempo" limpa e fecha', async () => {
    await ateONivel('semObjetivo');
    await tocar('tenho-tempo');
    await escrever('tempo', '2800');
    await tocar('seguir');
    expect(textoDe('erro-distancia')).toBe('Escolha a distância do seu tempo.');
    await tocar('distancia-5');
    expect(existe('erro-distancia')).toBe(false);
    await escrever('tempo', '');
    await tocar('seguir');
    expect(textoDe('tempo-erro')).toBe('Informe o tempo ou siga sem ele.');
    await tocar('seguir-sem-tempo');
    expect(existe('tempo')).toBe(false);
    await tocar('seguir');
    expect(existe('passo-semana')).toBe(true);
  });

  test('CA-53: com o tempo, os treinos vêm com pace, e nenhuma tela fala em meta', async () => {
    const { repositorio } = await ateONivel();
    const vistos: string[] = [];
    await tocar('tenho-tempo');
    await tocar('distancia-5');
    await escrever('tempo', '2800');
    vistos.push(textoDe('passo-corrida'));
    // Fechar e reabrir: o tempo continua, com os campos abertos.
    await reabrirApp(HOJE, repositorio);
    expect(screen.getByTestId('tempo').props['value']).toBe('28:00');
    await tocar('seguir');
    await tocar('seguir');
    vistos.push(textoDe('passo-datas'));
    await tocar('seguir');
    expect(textoDe('resposta-tempo')).toBe('Tempo recente | Editar | 5 km em 28:00');
    vistos.push(textoDe('passo-resumo'));
    // UX-31: "Editar" abre a tela do tempo recente, sem contagem e sem meta.
    await tocar('resposta-tempo-editar');
    expect(textoDe('passo-tempo')).toContain('como referência para treinar.');
    expect(textoDe('passo-tempo')).not.toMatch(/ de 5|Não tenho/);
    vistos.push(textoDe('passo-tempo'));
    await tocar('tirar-tempo');
    expect(existe('resposta-tempo')).toBe(false);
    await tocar('resposta-corrida-editar');
    await tocar('tenho-tempo');
    await tocar('distancia-5');
    await escrever('tempo', '2800');
    await tocar('seguir');
    await tocar('montar');
    await tocar('abrir-treino');
    const detalhe = textoDe('tela-detalhe');
    expect(detalhe).toContain('7:20 a 8:10/km');
    expect(detalhe).toContain('6:45 a 7:35/km');
    vistos.push(detalhe);
    await tocar('voltar');
    vistos.push(textoDe('tela-hoje'));
    await tocar('aba-plano');
    vistos.push(textoDe('tela-plano'));
    expect(vistos.join(' ')).not.toMatch(/\bmeta\b/i);
  });

  test('em "Começando do zero" a oferta some e o tempo não conta; outro nível o traz de volta', async () => {
    await ateONivel();
    await tocar('tenho-tempo');
    await tocar('distancia-5');
    await escrever('tempo', '2800');
    await tocar('nivel-naoPraticante');
    expect(existe('oferta-do-tempo')).toBe(false);
    await tocar('nivel-intermediario');
    expect(screen.getByTestId('tempo').props['value']).toBe('28:00');
    await tocar('nivel-naoPraticante');
    await tocar('seguir');
    await tocar('seguir');
    await tocar('seguir');
    expect(existe('resposta-tempo')).toBe(false);
  });

  test('em "Melhorar o tempo", a pergunta continua no passo dela', async () => {
    await ateONivel('melhorarTempo');
    expect(existe('oferta-do-tempo')).toBe(false);
    expect(textoDe('passo-corrida')).toContain('2 de 6');
  });

  test('plano novo depois do concluído, que não passa pelo S2, mostra a linha no resumo', async () => {
    const inicial = viver(
      await comPlano({ ...PLANO_B, objetivo: 'completar' }, '2027-01-06'),
      '2027-01-06',
      '2027-03-14',
    );
    await abrirApp(as7('2027-03-15'), { inicial });
    await tocar('plano-novo');
    await tocar('seguir');
    await tocar('seguir');
    expect(textoDe('resposta-tempo')).toContain('5 km em 28:00');
    await tocar('resposta-tempo-editar');
    await tocar('tirar-tempo');
    expect(textoDe('resposta-tempo')).toContain('Sem tempo recente, treinos por esforço e zona');
    await tocar('resposta-tempo-editar');
    expect(existe('tirar-tempo')).toBe(false);
  });
});

describe('com o plano em andamento', () => {
  const NA_SEMANA_7 = '2027-02-15';

  test('UX-29: do detalhe sem pace ao mesmo treino com pace, e "Desfazer" ali mesmo', async () => {
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    const { repositorio, endereco } = await abrirApp(as7('2027-01-06'), { inicial: semTempo });
    await tocar('abrir-treino');
    const doTreino = endereco();
    expect(textoDe('tela-detalhe')).not.toContain('/km');
    await tocar('adicionar-pace');
    expect(textoDe('passo-tempo')).toContain('Qual é o seu tempo hoje?');
    expect(textoDe('passo-tempo')).not.toMatch(/\bmeta\b|Tirar o tempo|Não tenho/i);
    await tocar('distancia-5');
    await escrever('tempo', '2700');
    await tocarEm('Ver o que muda');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain(
      'O plano continua de onde está, e as corridas que faltam ganham pace. Os dias e as distâncias não mudam.',
    );
    expect(previa).toContain('Tempo recente | Não informado | 5 km em 27:00');
    expect(previa).toContain('Pace do leve | Sem pace | 6:30 a 7:20/km');
    // Ninguém compartilhou um treino com pace: não há o que avisar.
    expect(previa).not.toMatch(/Apple Watch|\bmeta\b/i);
    expect(repositorio.guardado()!.mudancas).toEqual([]);

    await tocarEm('Usar este tempo');
    expect(endereco()).toBe(doTreino);
    expect(textoDe('confirmacao')).toBe(
      'Pronto. O tempo recente agora é 5 km em 27:00. | Desfazer',
    );
    expect(anunciar).toHaveBeenCalledWith(expect.stringMatching(/^Pronto\. O tempo recente agora/));
    expect(textoDe('tela-detalhe')).toContain('6:30 a 7:20/km');
    expect(existe('adicionar-pace')).toBe(false);
    expect(medidas(repositorio.guardado()!)).toEqual(medidas(semTempo));

    await tocarEm('Desfazer');
    await tocar('dialogo-confirmar');
    expect(textoDe('tela-detalhe')).not.toContain('/km');
    expect(existe('adicionar-pace')).toBe(true);
  });

  test('CA-55: na semana 7, com outro tempo, só os paces e a meta mudam', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-02-14');
    const { repositorio, endereco } = await abrirApp(as7(NA_SEMANA_7), { inicial });
    const antes = medidas(repositorio.guardado()!);
    await tocar('aba-perfil');
    expect(textoDe('perfil-tempo-recente')).toBe('Tempo recente | 5 km em 28:00 | Editar');
    await tocarEm('Editar tempo recente');
    // Sem nada mudado, vale a meta do plano, e o aviso de meta puxada não aparece.
    expect(screen.getByTestId('meta').props['value']).toBe('56:50');
    expect(existe('risco-RK-5-metaAgressiva')).toBe(false);
    await tocar('seguir');
    expect(textoDe('recado')).toBe('Você ainda não mudou nada.');
    await escrever('tempo', '2700');
    expect(existe('recado')).toBe(false);
    expect(screen.getByTestId('meta').props['value']).toBe('55:40');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('e as corridas que faltam mudam de pace. Os dias e as distâncias');
    expect(previa).toContain('Pace do leve | 6:45 a 7:35/km | 6:30 a 7:20/km');
    expect(previa).toContain('Meta | 56:50 | 55:40');
    expect(previa).toContain(
      'Treino que você já compartilhou com o Apple Watch fica com o pace antigo.',
    );
    await tocar('confirmar');
    expect(endereco()).toBe('/');
    expect(textoDe('tela-hoje')).toContain('Semana 7 de 10');
    expect(medidas(repositorio.guardado()!)).toEqual(antes);
  });

  test('tirar o tempo: a prévia diz o que se perde, e cancelar o devolve ao campo', async () => {
    const { repositorio } = await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocar('aba-perfil');
    await tocar('perfil-tempo-recente-acao');
    await tocarEm('Tirar o tempo');
    expect(textoDe('tela-o-que-muda')).toContain(
      'as corridas que faltam ficam sem pace, com o esforço e a zona.',
    );
    expect(textoDe('tela-o-que-muda')).toContain('Meta | 56:50 | Sem meta');
    await tocarEm('Cancelar');
    expect(screen.getByTestId('tempo').props['value']).toBe('28:00');
    // Nada mudou: sair não pergunta.
    await tocar('voltar');
    expect(existe('tela-perfil')).toBe(true);

    await tocar('perfil-tempo-recente-acao');
    await tocarEm('Tirar o tempo');
    await tocar('confirmar');
    expect(textoDe('confirmacao')).toContain('Pronto. O tempo recente saiu do plano.');
    expect(repositorio.guardado()!.plano!.respostas).toMatchObject({
      tempoRecente: null,
      metaSegundos: null,
    });
    expect(textoDe('treino-de-hoje-previsto')).toContain('Dá para conversar');
  });

  test('com um tempo digitado, sair pergunta antes de descartar', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: semTempo });
    await tocar('aba-perfil');
    expect(textoDe('perfil-tempo-recente')).toBe('Tempo recente | Não informado | Informar');
    await tocarEm('Informar tempo recente');
    await tocar('distancia-5');
    await escrever('tempo', '2700');
    await tocarEm('Voltar para Perfil');
    expect(textoDe('dialogo-descartar')).toContain('Descartar o que você mudou?');
    await tocarEm('Descartar');
    expect(textoDe('perfil-tempo-recente')).toContain('Não informado');
  });

  test('UX-30: se o longão de pico muda, a prévia diz por quê e não promete que nada muda', async () => {
    const maratona: RespostasParciais = {
      objetivo: 'completar',
      distanciaKm: 42.2,
      nivel: 'iniciante',
      corridaMaisLongaKm: 5,
      idade: 34,
      corridasPorSemana: 3,
      atividades: {},
      inicio: '2027-01-04',
    };
    const inicial = await comPlano(maratona, '2027-01-04');
    await abrirApp(as7('2027-01-04'), { inicial });
    await tocar('abrir-treino');
    await tocar('adicionar-pace');
    await tocar('distancia-5');
    await escrever('tempo', '2800');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('Maior longão | 26 km | 27,5 km');
    expect(previa).toContain('O longão tem um limite de horas, e agora ele usa o seu ritmo.');
    expect(previa).not.toContain('não mudam');
    await tocar('confirmar');
    // O treino que trouxe a pessoa continua lá.
    expect(textoDe('tela-detalhe')).toContain('Pronto. O tempo recente agora é');
  });

  test('na corrida e caminhada, a oferta fica no Perfil, com a nota de quando o pace aparece', async () => {
    const inicial = await comPlano(PLANO_A, '2027-01-04');
    await abrirApp(as7('2027-01-04'), { inicial });
    await tocar('abrir-treino');
    expect(existe('explicacao-da-zona')).toBe(true);
    expect(existe('adicionar-pace')).toBe(false);
    await tocar('voltar');
    await tocar('aba-perfil');
    await tocar('perfil-tempo-recente-acao');
    const NOTA = 'O pace aparece quando os treinos passarem a ser só de corrida.';
    expect(textoDe('passo-tempo')).toContain(NOTA);
    await tocar('distancia-5');
    await escrever('tempo', '3500');
    await tocar('seguir');
    expect(textoDe('tela-o-que-muda')).toContain(`O plano continua de onde está. ${NOTA}`);
  });

  test('"Mudar o plano": a linha está sempre lá, e "Salvar" volta às respostas', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: semTempo });
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    expect(textoDe('folha-de-mudanca')).toContain(
      'Objetivo, nível, tempo recente, corridas por semana e atividades.',
    );
    await tocar('opcao-outrasRespostas');
    expect(textoDe('resposta-tempo')).toContain('Sem tempo recente, treinos por esforço e zona');
    await tocar('resposta-tempo-editar');
    await tocar('distancia-10');
    await escrever('tempo', '5700');
    await tocarEm('Salvar');
    expect(textoDe('resposta-tempo')).toContain('10 km em 57:00');
    // O S2 não repete a oferta: a linha já é ela.
    await tocar('resposta-corrida-editar');
    expect(existe('oferta-do-tempo')).toBe(false);
    await tocar('voltar');
    await tocar('ver-o-que-muda');
    expect(textoDe('tela-o-que-muda')).toContain('ganham pace');
    await tocar('confirmar');
    expect(existe('tela-hoje')).toBe(true);
  });

  test('passar para "Melhorar o tempo" sem ter tempo dá uma saída', async () => {
    const comData = { ...COMPLETAR, dataDoObjetivo: '2027-03-14' };
    await abrirApp(as7('2027-01-06'), { inicial: await comPlano(comData, '2027-01-06') });
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('opcao-outrasRespostas');
    await tocar('resposta-objetivo-editar');
    await tocar('objetivo-melhorarTempo');
    await tocarEm('Salvar');
    expect(existe('passo-tempo')).toBe(true);
    await tocarEm('Não tenho um tempo recente');
    expect(textoDe('resposta-objetivo')).toContain('10 km em menos tempo');
  });

  test('só a meta: o texto não diz que as corridas mudam de pace', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocar('aba-perfil');
    await tocar('perfil-tempo-recente-acao');
    await escrever('meta', '5600');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('O plano continua de onde está. Os dias e as distâncias não mudam.');
    expect(previa).toContain('Meta | 56:50 | 56:00');
    await tocarEm('Usar esta meta');
    expect(textoDe('confirmacao')).toContain('A meta agora é 56:00.');
  });

  test('se o dia vira com a prévia aberta, a conta se refaz e a tela avisa', async () => {
    const { relogio } = await abrirApp('2027-01-06T23:59:00', { inicial: semTempo });
    await tocar('abrir-treino', 500);
    await tocar('adicionar-pace', 500);
    await tocar('distancia-5', 500);
    await escrever('tempo', '2700');
    await tocar('seguir', 500);
    relogio.irPara('2027-01-07T00:00:10');
    await tocar('confirmar', 500);
    expect(textoDe('recado')).toBe('O dia virou. Confira antes de confirmar.');
    await tocar('confirmar');
    expect(existe('confirmacao')).toBe(true);
  });

  test('aberta direto pelo endereço, funciona e volta ao Hoje', async () => {
    const { endereco } = await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await act(async () => router.navigate('/tempo-recente?origem=constructor'));
    await passar();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeOnTheScreen();
    expect(screen.getByTestId('tempo').props['value']).toBe('28:00');
    await tocar('voltar');
    expect(endereco()).toBe('/');
  });

  test('plano concluído: o Perfil só mostra o valor', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-03-14');
    await abrirApp(as7('2027-03-15'), { inicial });
    await tocar('aba-perfil');
    expect(textoDe('perfil-tempo-recente')).toBe('Tempo recente | 5 km em 28:00');
  });
});

test('o treino de uma semana que vem continua aberto quando o tempo muda o pico', async () => {
  const inicial = await comPlano(
    { ...COMPLETAR, distanciaKm: 42.2, corridaMaisLongaKm: 12 },
    '2027-01-06',
  );
  const longe = treinosDe(inicial)
    .filter(({ blocos }) => blocos.length > 0)
    .at(-1)!;
  await abrirApp(as7('2027-01-06'), { inicial });
  await act(async () => router.navigate(`/treino/${longe.id}`));
  await passar();
  await tocar('adicionar-pace');
  await tocar('distancia-5');
  await escrever('tempo', '2200');
  await tocar('seguir');
  await tocar('confirmar');
  expect(existe('confirmacao')).toBe(true);
  expect(motor.diasEntre('2027-01-06', longe.data)).toBeGreaterThan(5);
  expect(corridaDe(inicial, longe.data).id).toBe(longe.id);
});
