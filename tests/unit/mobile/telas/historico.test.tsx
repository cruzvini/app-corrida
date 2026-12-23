// O que passou continua à vista, e o aviso só vale enquanto o plano está como ele diz (CA-37, CA-38,
// CA-41 e UX-13, UX-14).
import * as motor from '@app-corrida/rules-engine';
import type { Estado, Pedido, RespostasParciais, Treino } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { comPlano, contexto, corridaDe, PLANO_A, PLANO_B, treinosDe, viver } from '../estado/apoio';
import { abrirApp, escrever, existe, screen, textoDe, tocar, tocarEm } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const as7 = (dia: string) => `${dia}T07:42:00`;

function certo<T>(resultado: motor.Resultado<T, unknown>): T {
  if (!resultado.ok) throw new Error(String(resultado.erro));
  return resultado.valor;
}

function aplicar(estado: Estado, pedido: Pedido, hoje: string): Estado {
  const previa = certo(motor.prever(estado, pedido, contexto(hoje)));
  return certo(motor.aplicar(estado, previa, contexto(hoje)));
}

async function trocarDePlano(
  estado: Estado,
  mudanca: RespostasParciais,
  hoje: string,
): Promise<Estado> {
  const respostas = motor.mudarRespostas(motor.respostasParaMudar(estado, hoje)!, mudanca);
  const plano = (await comPlano(respostas, hoje)).plano!;
  return aplicar(estado, { tipo: 'planoNovo', plano }, hoje);
}

let planoB: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, '2027-01-06');
});

describe('semanas anteriores (P-73)', () => {
  test('UX-13: um treino marcado no plano trocado se abre em 3 toques e se desmarca', async () => {
    const marcado = viver(planoB, '2027-01-06', '2027-01-26');
    const trocado = await trocarDePlano(marcado, { corridasPorSemana: 3 }, '2027-01-27');
    const inicial = viver(trocado, '2027-01-27', '2027-02-03');
    const { repositorio } = await abrirApp(as7('2027-02-04'), { inicial });
    await tocar('aba-plano');
    expect(textoDe('semanas-anteriores')).toContain('Semanas anteriores, desde 6 jan');
    await tocar('semanas-anteriores');
    const lista = textoDe('semanas-que-passaram');
    // Do mais novo ao mais antigo, com a semana da troca uma vez em cada plano.
    expect(lista).toMatch(
      /^Este plano \| 27 a 31 jan\. .* feitos \| Semana 1, 27 a 31 jan \| .* \| 10 km em 56:50 \| 6 a 26 jan\. .* \| Semana 4, 25 a 26 jan \| .* \| Semana 3, .* \| Semana 1, 6 a 10 jan/,
    );
    const antigo = planoB.plano!.id;
    await tocar(`semana-${antigo}-1`);
    const leve = corridaDe(planoB, '2027-01-06');
    await tocar(`linha-2027-01-06-${leve.id}`);
    const detalhe = textoDe('tela-detalhe');
    // Só a data: "semana 1 de 10" não quer dizer mais nada no plano de hoje.
    expect(detalhe).toContain('Quarta, 6 jan');
    expect(detalhe).not.toContain('Semana 1');
    expect(existe('acao-mudar')).toBe(false);
    await tocar('acao-desmarcar');
    expect(existe('acao-outroDia')).toBe(false);
    expect(corridaDe(repositorio.guardado()!, '2027-01-06').situacao).toBe('previsto');
    await tocar('acao-fiz');
    expect(corridaDe(repositorio.guardado()!, '2027-01-06').situacao).toBe('feito');
  });

  test('na semana da troca, o plano novo ainda não tem título, e os dias dos dois ficam juntos', async () => {
    const marcado = viver(planoB, '2027-01-06', '2027-01-26');
    const inicial = await trocarDePlano(marcado, { corridasPorSemana: 3 }, '2027-01-27');
    await abrirApp(as7('2027-01-27'), { inicial });
    await tocar('aba-plano');
    expect(textoDe('esta-semana')).toMatch(/Seg \| 25 \|.*Feito.*Qua \| 27/);
    await tocar('semanas-anteriores');
    expect(textoDe('semanas-que-passaram')).not.toContain('Este plano');
    expect(textoDe('semanas-que-passaram')).toContain('10 km em 56:50');
  });

  test('semana que passou com o app fechado não abre, e a nota diz por quê', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-20');
    await abrirApp(as7('2027-02-17'), { inicial });
    await tocar('aba-plano');
    await tocar('semanas-anteriores');
    expect(textoDe('semanas-que-passaram')).toContain(
      'Semana que não abre passou com o app fechado e não tem treinos para marcar.',
    );
    expect(screen.queryByRole('button', { name: /^Semana 5,/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Semana 1,/ })).toBeOnTheScreen();
  });

  test('plano concluído: as semanas dele já estão abertas, e as do plano de antes, recolhidas', async () => {
    const marcado = viver(planoB, '2027-01-06', '2027-01-19');
    const trocado = await trocarDePlano(marcado, { corridasPorSemana: 3 }, '2027-01-20');
    const inicial = viver(trocado, '2027-01-20', '2027-03-14');
    await abrirApp(as7('2027-03-15'), { inicial });
    await tocar('aba-plano');
    expect(textoDe('semanas-anteriores')).toContain('desde 6 jan');
    expect(textoDe('tela-plano')).toContain('Semana 1, 20 a 24 jan');
    await tocar('semanas-anteriores');
    expect(textoDe('semanas-que-passaram')).toMatch(/^10 km em 56:50/);
  });
});

/** Todos os longões até 07/02 perdidos: na virada, o de domingo baixa. */
function semLongoes(): Estado {
  const semMarcar = viver(planoB, '2027-01-06', '2027-02-07', ({ tipo }) => tipo !== 'longao');
  return treinosDe(semMarcar)
    .filter(({ tipo, data }) => tipo === 'longao' && data <= '2027-02-07')
    .reduce((estado, { id }) => {
      const resposta = motor.marcarNaoFeito(estado, id, contexto('2027-02-07'));
      return resposta.ok ? resposta.valor : estado;
    }, semMarcar);
}

describe('o aviso vale enquanto o plano está como ele diz (P-74)', () => {
  test('a distância do aviso é a do longão previsto; com plano novo, ele some', async () => {
    const { repositorio } = await abrirApp(as7('2027-02-08'), { inicial: semLongoes() });
    const previsto = corridaDe(repositorio.guardado()!, '2027-02-14').distanciaKm;
    expect(textoDe('aviso-da-semana')).toContain(`para ${String(previsto).replace('.', ',')} km`);
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('resposta-semana');
    await tocar('corridas-3');
    await tocar('seguir');
    await tocar('confirmar');
    expect(textoDe('confirmacao')).toContain('Pronto. Plano novo');
    expect(existe('aviso-da-semana')).toBe(false);
    // O registro continua contando o que aconteceu.
    await tocar('aba-plano');
    await tocar('mudancas-no-plano');
    expect(textoDe('tela-mudancas')).toContain('O longão de domingo, 14 fev ficou menor.');
  });

  test('tirar o longão que ele cita também o tira', async () => {
    const inicial = motor.abrirODia(semLongoes(), contexto('2027-02-08'));
    const { id } = corridaDe(inicial, '2027-02-14');
    const semEle = aplicar(inicial, { tipo: 'tirar', treinoId: id, encaixar: false }, '2027-02-08');
    await abrirApp(as7('2027-02-08'), { inicial: semEle });
    expect(existe('aviso-da-semana')).toBe(false);
  });
});

test('P-71: dois longões na mesma semana baixam os dois, num aviso só', async () => {
  // Longões perdidos desde 07/02, e o de 21/02 passado para a segunda, a mesma semana do de 28.
  const correu = ({ tipo, data }: Treino) => data <= '2027-01-31' || tipo !== 'longao';
  const antes = viver(planoB, '2027-01-06', '2027-02-20', correu);
  const { id } = corridaDe(antes, '2027-02-21');
  const inicial = aplicar(antes, { tipo: 'mover', treinoId: id, para: '2027-02-22' }, '2027-02-20');
  const { repositorio } = await abrirApp(as7('2027-02-22'), { inicial });
  const aviso = textoDe('aviso-da-semana');
  expect(aviso).toContain('Os longões de hoje e domingo ficaram menores');
  expect(aviso).toContain(
    'O de hoje passou de 10 para 9,5 km, e o de domingo, de 11 para 9,5 km. A sua maior corrida das últimas 4 semanas foi de 9 km',
  );
  for (const dia of ['2027-02-22', '2027-02-28']) {
    expect(corridaDe(repositorio.guardado()!, dia)).toMatchObject({
      tipo: 'longao',
      distanciaKm: 9.5,
    });
  }
});

describe('"Corri e não marquei" (P-84)', () => {
  test('com o app aberto toda semana, leva às semanas anteriores, para marcar', async () => {
    const correu = viver(planoB, '2027-01-06', '2027-01-20');
    const inicial = viver(correu, '2027-01-21', '2027-02-19', () => false);
    await abrirApp(as7('2027-02-19'), { inicial });
    expect(textoDe('aviso-da-semana')).toContain('Faz 30 dias desde a sua última corrida');
    expect(textoDe('aviso-da-semana')).not.toContain('Mudar a data');
    await tocarEm('Corri e não marquei');
    expect(textoDe('semanas-que-passaram')).toMatch(/^Semana 6, 8 a 14 fev/);
  });

  test('com o app fechado, pergunta a corrida mais longa, e o plano novo tira o aviso', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-20');
    const { repositorio, endereco } = await abrirApp(as7('2027-02-19'), { inicial });
    await tocarEm('Corri e não marquei');
    expect(textoDe('passo-corrida')).toContain(
      'O app ficou fechado, e essas semanas não têm treinos para marcar. Diga qual foi a sua corrida mais longa',
    );
    // Com o teclado aberto, o apoio sai da tela: a ajuda do campo repete o motivo (P-120).
    expect(textoDe('passo-corrida')).toContain(
      'Sem parar para caminhar. Essas semanas não têm treinos para marcar, e o plano se refaz com esta distância.',
    );
    expect(textoDe('passo-corrida')).not.toContain('É a base do plano');
    expect(screen.getByTestId('corrida-mais-longa')).toHaveProp('value', '');
    // Voltar sai para o Hoje, sem mudar nada: em branco, direto; com algo digitado, pergunta antes.
    await tocar('voltar');
    expect(endereco()).toBe('/');
    expect(existe('dialogo-descartar')).toBe(false);
    await tocarEm('Corri e não marquei');
    await escrever('corrida-mais-longa', '9');
    await tocar('voltar');
    await tocarEm('Descartar');
    expect(endereco()).toBe('/');

    await tocarEm('Corri e não marquei');
    await escrever('corrida-mais-longa', '9');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('corrida mais longa de 9 km');
    // Ela acabou de dizer que correu.
    expect(previa).not.toContain('que você não corre');
    await tocar('confirmar');
    expect(endereco()).toBe('/');
    expect(existe('aviso-da-semana')).toBe(false);
    expect(repositorio.guardado()!.plano!.respostas.corridaMaisLongaKm).toBe(9);
  });

  test('começando do zero, o apoio diz como contar que já corre', async () => {
    const inicial = viver(await comPlano(PLANO_A, '2027-01-04'), '2027-01-04', '2027-01-13');
    await abrirApp(as7('2027-02-19'), { inicial });
    await tocarEm('Corri e não marquei');
    expect(textoDe('passo-corrida')).toContain('escolha Iniciante e diga qual foi');
    expect(existe('corrida-mais-longa')).toBe(false);
  });
});
