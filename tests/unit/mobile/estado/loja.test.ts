// A loja com o motor de verdade: o que a pessoa faz, a virada do dia e o que acontece quando não
// salva.
import { gerarPlano, provedorLocal } from '@app-corrida/ai-provider';
import * as motor from '@app-corrida/rules-engine';
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';

import {
  criarRepositorioLocal,
  type Armazenamento,
} from '../../../../apps/mobile/src/dados/repositorioLocal';
import { TOQUE_DUPLO_MS } from '../../../../apps/mobile/src/toqueDuplo';
import {
  comPlano,
  corridaDe,
  montarLoja,
  PLANO_B,
  repositorioNaMemoria,
  respirar,
  sem,
  treinosDe,
  viver,
} from './apoio';

// Sem fuso: vale a hora do aparelho em qualquer lugar em que o teste rode.
const MANHA = 'T07:42:00';

/** Passa o tempo do toque duplo. */
const depoisDoToque = () => jest.advanceTimersByTime(TOQUE_DUPLO_MS);

beforeEach(() => jest.useFakeTimers({ doNotFake: ['setImmediate'] }) && undefined);
afterEach(() => jest.useRealTimers() && undefined);

async function aberta(...parametros: Parameters<typeof montarLoja>) {
  const tudo = montarLoja(...parametros);
  await tudo.acoes.abrir();
  return tudo;
}

/** Plano B aberto na quarta, 06/01/2027, primeiro dia. */
const comPlanoB = async (hoje = '2027-01-06', ate = hoje) =>
  aberta(`${ate}${MANHA}`, { inicial: await comPlano(PLANO_B, hoje) });

describe('abrir', () => {
  test('na primeira vez, sem plano e sem gravar nada', async () => {
    const { retrato, repositorio } = montarLoja(`2026-12-22${MANHA}`);
    expect(retrato().carga).toBe('abrindo');
    const { retrato: depois } = await aberta(`2026-12-22${MANHA}`);
    expect(depois()).toMatchObject({ carga: 'pronto', estado: motor.estadoInicial(), erro: null });
    expect(repositorio.controle.gravacoes).toBe(0);
  });

  test('falha de leitura, tentar de novo e apagar tudo', async () => {
    const inicial = await comPlano(PLANO_B, '2027-01-06');
    const { acoes, retrato, repositorio } = montarLoja(`2027-01-06${MANHA}`, { inicial });
    repositorio.controle.falharAoLer = true;
    await acoes.abrir();
    expect(retrato().carga).toBe('falhou');
    expect(acoes.marcarFeito(corridaDe(inicial, '2027-01-06').id)).toEqual({
      ok: false,
      erro: 'repetido',
    });
    // Nada é gravado por cima do que não foi lido.
    expect(repositorio.guardado()).toEqual(inicial);

    repositorio.controle.falharAoLer = false;
    await acoes.abrir();
    expect(retrato()).toMatchObject({ carga: 'pronto', estado: inicial });

    repositorio.controle.falharAoLer = true;
    await acoes.abrir();
    await acoes.apagarTudo();
    expect(retrato()).toMatchObject({ carga: 'pronto', estado: motor.estadoInicial() });
    expect(repositorio.guardado()).toBeNull();
  });

  test('CA-74: se a conta do dia quebra, aparece a falha, e apagar funciona', async () => {
    const inicial = await comPlano(PLANO_B, '2027-01-06');
    const quebrar = () => {
      throw new TypeError('estragado');
    };
    const { acoes, retrato, repositorio } = await aberta(`2027-01-06${MANHA}`, {
      inicial,
      motor: { ...motor, abrirODia: quebrar },
    });
    expect(retrato().carga).toBe('falhou');
    // Nunca apaga sozinho.
    expect(repositorio.guardado()).toEqual(inicial);
    expect((await acoes.apagarTudo()).ok).toBe(true);
    expect(retrato()).toMatchObject({ carga: 'pronto', estado: motor.estadoInicial() });
    expect(repositorio.guardado()).toBeNull();
  });

  test('CA-74: se a própria leitura quebra, também', async () => {
    const repositorio = {
      ...repositorioNaMemoria(),
      ler: async () => {
        throw new TypeError('estragado');
      },
    };
    expect((await aberta(`2027-01-06${MANHA}`, { repositorio })).retrato().carga).toBe('falhou');
  });

  test('CA-19: 30 dias depois, a virada acontece ao abrir e é gravada', async () => {
    const { retrato, repositorio } = await comPlanoB('2027-01-06', '2027-02-06');
    await respirar();
    expect(retrato().estado.mudancas[0]?.automatica).toBe(true);
    expect(repositorio.guardado()).toEqual(retrato().estado);
  });
});

describe('setup', () => {
  test('CA-02: respostas e passo voltam depois de fechar o app', async () => {
    const { acoes, repositorio } = await aberta(`2026-12-22${MANHA}`);
    acoes.responder({ objetivo: 'completar' });
    acoes.responder({ distanciaKm: 10 });
    acoes.irParaOPasso('corrida');
    acoes.irParaOPasso('corrida');
    await respirar();

    const reaberta = await aberta(`2026-12-23${MANHA}`, { inicial: repositorio.guardado() });
    expect(reaberta.retrato().estado.rascunho).toEqual({
      passo: 'corrida',
      respostas: {
        objetivo: 'completar',
        distanciaKm: 10,
        corridasPorSemana: 3,
        inicio: '2026-12-22',
      },
    });
  });

  test('montar o plano: valida, ativa e apaga o rascunho', async () => {
    const { acoes, retrato, repositorio } = await aberta(`2027-01-06${MANHA}`);
    const semRespostas = await acoes.montarPlano();
    if (semRespostas.ok || semRespostas.erro.tipo !== 'respostas')
      throw new Error('Era para faltar.');
    expect(semRespostas.erro.erros.map(({ campo }) => campo)).toEqual([
      'objetivo',
      'distanciaKm',
      'nivel',
      'corridaMaisLongaKm',
      'idade',
    ]);
    acoes.trocarRespostas(PLANO_B);

    const [primeira, segunda] = [acoes.montarPlano(), acoes.montarPlano()];
    expect(retrato().montando).toBe(true);
    expect(await segunda).toEqual({ ok: false, erro: { tipo: 'repetido' } });
    expect(await primeira).toEqual({ ok: true, valor: null });
    await respirar();

    const { estado, montando } = retrato();
    expect(montando).toBe(false);
    expect(estado.rascunho).toBeNull();
    expect(estado.plano?.semanas).toHaveLength(10);
    expect(repositorio.guardado()).toEqual(estado);
  });

  test('setup sem mexer nas corridas nem no início: 3 por semana, de hoje (RN-11)', async () => {
    const { acoes, retrato, relogio } = await aberta(`2026-12-22${MANHA}`);
    const outras = sem(PLANO_B, 'corridasPorSemana', 'inicio', 'dataDoObjetivo', 'tempoRecente');
    acoes.responder({ ...outras, objetivo: 'completar' });
    relogio.irPara(`2026-12-24${MANHA}`);
    expect(await acoes.montarPlano()).toEqual({ ok: true, valor: null });
    expect(retrato().estado.plano?.respostas).toMatchObject({
      corridasPorSemana: 3,
      inicio: '2026-12-24',
    });
  });

  test.each([
    ['o provedor não responde', async () => ({ ok: false, erro: 'provedor' }) as const],
    ['o provedor quebra', () => Promise.reject(new Error('5 km em 28:00'))],
  ])('CA-13: %s, e as respostas continuam lá', async (_, gerarPlano) => {
    const { acoes, retrato } = await aberta(`2027-01-06${MANHA}`, { gerarPlano });
    acoes.trocarRespostas(PLANO_B);
    expect(await acoes.montarPlano()).toEqual({ ok: false, erro: { tipo: 'falha' } });
    expect(retrato()).toMatchObject({ montando: false, estado: { plano: null } });
    expect(retrato().estado.rascunho?.respostas).toEqual(PLANO_B);
  });

  test('CA-21: plano novo depois do concluído, com as respostas preenchidas', async () => {
    const { acoes, retrato } = await comPlanoB('2027-01-06', '2027-03-15');
    acoes.comecarPlanoNovo('objetivo');
    const { rascunho } = retrato().estado;
    expect(rascunho).toMatchObject({ passo: 'objetivo', respostas: { distanciaKm: 10 } });
    expect(rascunho?.respostas.dataDoObjetivo).toBeUndefined();
    acoes.descartarRascunho();
    acoes.descartarRascunho();
    expect(retrato().estado.rascunho).toBeNull();
  });
});

describe('marcar', () => {
  test('CA-14: marca e desmarca na hora, e continua depois de fechar', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, '2027-01-06');
    expect(acoes.marcarFeito(id)).toEqual({ ok: true, valor: { desfez: false } });
    expect(corridaDe(retrato().estado, '2027-01-06').situacao).toBe('feito');
    await respirar();
    expect(corridaDe(repositorio.guardado()!, '2027-01-06').situacao).toBe('feito');

    depoisDoToque();
    expect(acoes.desmarcar(id).ok).toBe(true);
    await respirar();
    expect(corridaDe(repositorio.guardado()!, '2027-01-06').situacao).toBe('previsto');
  });

  test('CA-15: treino futuro é recusado, e nada muda', async () => {
    const { acoes, retrato } = await comPlanoB();
    const antes = retrato();
    const { id } = corridaDe(antes.estado, '2027-01-08');
    expect(acoes.marcarFeito(id)).toEqual({ ok: false, erro: 'treinoFuturo' });
    expect(retrato()).toBe(antes);
  });

  test('toque duplo: o segundo não desmarca', async () => {
    const { acoes, retrato } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, '2027-01-06');
    acoes.marcarFeito(id);
    expect(acoes.desmarcar(id)).toEqual({ ok: false, erro: 'repetido' });
    expect(corridaDe(retrato().estado, '2027-01-06').situacao).toBe('feito');
    // Outro treino pode ser marcado em seguida.
    const outra = treinosDe(retrato().estado).find(
      ({ data, blocos }) => data === '2027-01-06' && blocos.length === 0,
    )!;
    expect(acoes.marcarFeito(outra.id).ok).toBe(true);
  });

  test('pendente respondido fica na lista até sair da tela', async () => {
    const { acoes, retrato } = await comPlanoB('2027-01-06', '2027-01-07');
    const { id } = corridaDe(retrato().estado, '2027-01-06');
    expect(acoes.marcarNaoFeito(id).ok).toBe(true);
    expect(retrato().respondidos).toEqual([id]);
    depoisDoToque();
    acoes.marcarFeito(id);
    expect(retrato().respondidos).toEqual([id]);
    acoes.sairDaTela();
    const saiu = retrato();
    expect(saiu.respondidos).toEqual([]);
    acoes.sairDaTela();
    expect(retrato()).toBe(saiu);
  });
});

describe('mudar', () => {
  test('CA-29: prever não muda nem grava nada', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    const antes = retrato();
    const treinoId = corridaDe(antes.estado, '2027-01-06').id;
    expect(acoes.prever({ tipo: 'mover', treinoId, para: '2027-01-07' }).ok).toBe(true);
    await respirar();
    expect(retrato()).toBe(antes);
    expect(repositorio.controle.gravacoes).toBe(0);
  });

  test('CA-28: aplicar mostra a confirmação, e desfazer volta ao que era', async () => {
    const { acoes, retrato } = await comPlanoB();
    const { plano } = retrato().estado;
    const treinoId = corridaDe(retrato().estado, '2027-01-06').id;
    const previa = acoes.prever({ tipo: 'mover', treinoId, para: '2027-01-07' });
    if (!previa.ok) throw new Error(previa.erro);

    const aplicando = acoes.aplicar(previa.valor);
    expect(await acoes.aplicar(previa.valor)).toEqual({ ok: false, erro: 'repetido' });
    expect(await aplicando).toEqual({ ok: true, valor: retrato().confirmacao });
    expect(retrato().estado.mudancas).toHaveLength(1);

    depoisDoToque();
    expect(acoes.desfazer()).toEqual({ ok: true, valor: null });
    expect(retrato().confirmacao).toBeNull();
    expect(retrato().estado.plano).toEqual(plano);
  });

  test('CA-23: tirar um leve de hoje fica registrado; de ontem, é só a marcação', async () => {
    const { acoes, retrato } = await comPlanoB('2027-01-06', '2027-01-08');
    const { estado } = retrato();
    const deHoje = await acoes.naoFazer(corridaDe(estado, '2027-01-08').id);
    expect(deHoje).toEqual({ ok: true, valor: retrato().estado.mudancas[0]?.id });
    expect(await acoes.naoFazer(corridaDe(estado, '2027-01-06').id)).toEqual({
      ok: true,
      valor: null,
    });
    expect(retrato().estado.mudancas).toHaveLength(1);
    expect(await acoes.naoFazer('nao-existe')).toEqual({ ok: false, erro: 'treinoNaoExiste' });
  });

  test('marcar como feito o que tinha saído desfaz a mudança junto (RN-47)', async () => {
    const { acoes, retrato } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, '2027-01-06');
    await acoes.naoFazer(id);
    expect(acoes.marcarFeito(id)).toEqual({ ok: true, valor: { desfez: true } });
    depoisDoToque();
    acoes.desmarcar(id);
    await acoes.naoFazer(id);
    depoisDoToque();
    expect(acoes.voltarParaOPlano(id)).toEqual({ ok: true, valor: null });
    expect(corridaDe(retrato().estado, '2027-01-06').situacao).toBe('previsto');
  });

  test('se o dia vira com a folha aberta, a prévia não vale mais', async () => {
    const { acoes, retrato, relogio } = await comPlanoB();
    const treinoId = corridaDe(retrato().estado, '2027-01-08').id;
    const previa = acoes.prever({ tipo: 'mover', treinoId, para: '2027-01-07' });
    if (!previa.ok) throw new Error(previa.erro);
    relogio.irPara('2027-01-07T00:00:05');
    expect(await acoes.aplicar(previa.valor)).toEqual({ ok: false, erro: 'previaVencida' });
    expect(retrato().contexto.hoje).toBe('2027-01-07');
    expect(retrato().estado.mudancas).toHaveLength(0);
  });
});

describe('mudar o plano', () => {
  test('sem mudar nada, avisa; só a data mantém o plano; outra resposta monta um novo', async () => {
    const { acoes, retrato } = await comPlanoB();
    expect(await acoes.preverEdicao()).toEqual({
      ok: false,
      erro: { tipo: 'recusa', motivo: 'nadaMudou' },
    });
    acoes.comecarEdicao();
    expect(retrato().edicao?.mudou).toBe(false);
    expect(await acoes.preverEdicao()).toMatchObject({ erro: { motivo: 'nadaMudou' } });

    acoes.editar({ dataDoObjetivo: '2027-03-28' });
    expect(retrato().edicao?.mudou).toBe(true);
    const soAData = await acoes.preverEdicao();
    expect(soAData).toMatchObject({ ok: true, valor: { descricao: { tipo: 'mudarData' } } });

    acoes.editar({ corridasPorSemana: 3 });
    const planoNovo = await acoes.preverEdicao();
    if (!planoNovo.ok) throw new Error(JSON.stringify(planoNovo.erro));
    expect(planoNovo.valor.descricao.tipo).toBe('planoNovo');
    // Até aqui, nada mudou.
    expect(retrato().estado.mudancas).toHaveLength(0);

    expect((await acoes.aplicar(planoNovo.valor)).ok).toBe(true);
    expect(retrato().edicao).toBeNull();
    expect(retrato().estado.plano?.respostas.corridasPorSemana).toBe(3);
  });

  test('CA-55: tempo recente e meta mantêm o plano, e a data escolhida pelo app não muda', async () => {
    const { acoes, retrato } = await comPlanoB();
    acoes.comecarEdicao();
    acoes.editar({ tempoRecente: { distanciaKm: 5, segundos: 27 * 60 } });
    expect(retrato().edicao?.mudou).toBe(true);
    const previa = await acoes.preverEdicao();
    if (!previa.ok) throw new Error(JSON.stringify(previa.erro));
    expect(previa.valor).toMatchObject({ descricao: { tipo: 'mudarRitmo', meta: null }, dias: [] });

    expect((await acoes.aplicar(previa.valor)).ok).toBe(true);
    const { edicao, estado } = retrato();
    expect(edicao).toBeNull();
    expect(estado.anteriores).toEqual([]);
    expect(estado.plano?.respostas.tempoRecente?.segundos).toBe(27 * 60);

    acoes.comecarEdicao();
    acoes.editar({ tempoRecente: { distanciaKm: 5, segundos: 60 } });
    expect(await acoes.preverEdicao()).toMatchObject({
      erro: { tipo: 'respostas', erros: [{ campo: 'tempoRecente' }] },
    });
  });

  test('P-303: trocar o objetivo mantém a data, e a alternativa de um aviso não a leva embora', async () => {
    const respostas = { ...sem(PLANO_B, 'dataDoObjetivo'), objetivo: 'completar' } as const;
    const inicial = await comPlano(respostas, '2027-01-06');
    const { acoes, retrato } = await aberta(`2027-01-06${MANHA}`, { inicial });
    const { dataDoObjetivo } = inicial.plano!.respostas;
    acoes.comecarEdicao();
    acoes.editar({ objetivo: 'melhorarTempo' });
    expect(retrato().edicao?.respostas).toMatchObject({ dataDoObjetivo, dataSugerida: true });
    acoes.editar({ corridasPorSemana: 7 });
    const alternativa = motor
      .avisosDoSetup(retrato().edicao!.respostas, '2027-01-06')
      .flatMap(({ alternativas }) => alternativas)
      .find(({ tipo }) => tipo === 'corridas');
    acoes.trocarEdicao(alternativa!.respostas);
    expect(retrato().edicao?.respostas).toMatchObject({ corridasPorSemana: 6, dataDoObjetivo });
    acoes.editar({ objetivo: 'completar', corridasPorSemana: 4 });
    expect(retrato().edicao?.mudou).toBe(false);
  });

  test('resposta inválida volta como erro do campo', async () => {
    const { acoes } = await comPlanoB();
    acoes.comecarEdicao();
    acoes.editar({ idade: 7 });
    expect(await acoes.preverEdicao()).toMatchObject({
      erro: { tipo: 'respostas', erros: [{ campo: 'idade', codigo: 'foraDaFaixa' }] },
    });
    acoes.editar({ idade: 34, dataDoObjetivo: '2028-12-31' });
    expect(await acoes.preverEdicao()).toMatchObject({
      erro: { tipo: 'respostas', erros: [{ campo: 'dataDoObjetivo', codigo: 'longeDemais' }] },
    });
  });

  test('CA-19: recomeçar do ponto de hoje monta outro plano mesmo sem mudar resposta', async () => {
    const { acoes, retrato } = await comPlanoB('2027-01-06', '2027-02-06');
    acoes.comecarEdicao({ recomecar: true });
    expect(retrato().edicao?.respostas.corridaMaisLongaKm).toBe(0);
    expect(await acoes.preverEdicao()).toMatchObject({
      ok: true,
      valor: { descricao: { tipo: 'planoNovo' } },
    });
  });

  test('o dia vira durante a edição: o plano novo começa no dia novo', async () => {
    const { acoes, retrato, relogio } = await comPlanoB();
    acoes.comecarEdicao();
    acoes.editar({ corridasPorSemana: 3 });
    relogio.irPara(`2027-01-07${MANHA}`);
    acoes.conferirODia();
    expect(retrato().edicao?.respostas).toMatchObject({
      corridasPorSemana: 3,
      inicio: '2027-01-07',
    });
    expect((await acoes.preverEdicao()).ok).toBe(true);
    acoes.descartarEdicao();
    acoes.descartarEdicao();
    expect(retrato().edicao).toBeNull();
    acoes.editar({ idade: 40 });
    expect(retrato().edicao).toBeNull();
  });
});

describe('quando não salva', () => {
  test('a tela volta atrás e expõe o erro, que some na próxima ação', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, '2027-01-06');
    repositorio.controle.falharAoGravar = true;
    acoes.marcarFeito(id);
    expect(corridaDe(retrato().estado, '2027-01-06').situacao).toBe('feito');
    await respirar();
    expect(corridaDe(retrato().estado, '2027-01-06').situacao).toBe('previsto');
    expect(retrato()).toMatchObject({ erro: 'gravacao', respondidos: [] });

    repositorio.controle.falharAoGravar = false;
    depoisDoToque();
    acoes.marcarFeito(id);
    expect(retrato().erro).toBeNull();
    await respirar();
    expect(repositorio.guardado()).toEqual(retrato().estado);
  });

  test('P-341: uma mudança que falha não chega à tela, e quem confirmou fica sabendo', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB('2027-01-06', '2027-01-08');
    const antes = retrato();
    repositorio.controle.falharAoGravar = true;
    const deHoje = corridaDe(antes.estado, '2027-01-08').id;
    const dePassado = corridaDe(antes.estado, '2027-01-06').id;
    const recusa = { ok: false, erro: 'gravacao' };
    expect(await acoes.naoFazer(deHoje)).toEqual(recusa);
    expect(await acoes.naoFazer(dePassado)).toEqual(recusa);
    expect(retrato()).toEqual(antes);
    repositorio.controle.falharAoGravar = false;
    expect((await acoes.naoFazer(deHoje)).ok).toBe(true);
    expect(retrato().estado.mudancas).toHaveLength(1);
  });

  test('o erro some quando a pessoa sai da tela', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    repositorio.controle.falharAoGravar = true;
    acoes.marcarFeito(corridaDe(retrato().estado, '2027-01-06').id);
    await respirar();
    expect(retrato().erro).toBe('gravacao');
    acoes.dispensarErro();
    acoes.dispensarErro();
    expect(retrato().erro).toBeNull();
  });

  test('só a gravação mais nova decide', async () => {
    const { loja, acoes, retrato, repositorio } = await comPlanoB();
    const { estado } = retrato();
    repositorio.controle.falharAoGravar = true;
    acoes.marcarFeito(corridaDe(estado, '2027-01-06').id);
    repositorio.controle.falharAoGravar = false;
    await acoes.naoFazer(corridaDe(estado, '2027-01-08').id);
    await respirar();
    expect(loja.retrato().erro).toBeNull();
    expect(corridaDe(repositorio.guardado()!, '2027-01-06').situacao).toBe('feito');
  });

  test('a virada do dia que não salva fica na tela, sem erro', async () => {
    const { acoes, retrato, repositorio, relogio } = await comPlanoB();
    repositorio.controle.falharAoGravar = true;
    relogio.irPara(`2027-01-11${MANHA}`);
    acoes.conferirODia();
    const virado = retrato().estado;
    await respirar();
    expect(retrato()).toMatchObject({ erro: null, estado: virado });
    expect(virado.emCurso?.segunda).toBe('2027-01-11');
  });
});

describe('dia, avisos e apagar', () => {
  test('CA-20: o dia vira, e a confirmação e os respondidos somem', async () => {
    const { loja, acoes, retrato, relogio } = await comPlanoB();
    const ouvinte = jest.fn();
    const parar = loja.ouvir(ouvinte);
    acoes.conferirODia();
    expect(ouvinte).not.toHaveBeenCalled();
    await acoes.naoFazer(corridaDe(retrato().estado, '2027-01-06').id);
    relogio.irPara('2027-01-07T00:00:00');
    acoes.conferirODia();
    expect(retrato()).toMatchObject({
      contexto: { hoje: '2027-01-07' },
      confirmacao: null,
      respondidos: [],
    });
    parar();
    ouvinte.mockClear();
    acoes.dispensarAviso('aviso');
    expect(ouvinte).not.toHaveBeenCalled();
    expect(retrato().estado.dispensados).toEqual(['aviso']);
  });

  test('CA-32: apagar tira do aparelho e da tela, e continua assim ao reabrir', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    acoes.comecarEdicao();
    expect(await acoes.apagarTudo()).toEqual({ ok: true, valor: null });
    expect(retrato()).toMatchObject({ edicao: null, estado: motor.estadoInicial() });
    await respirar();
    expect(repositorio.guardado()).toBeNull();
  });

  test('uma ação feita enquanto apaga não traz nada de volta', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, '2027-01-06');
    const apagar = acoes.apagarTudo();
    expect(acoes.marcarFeito(id)).toEqual({ ok: false, erro: 'repetido' });
    await apagar;
    await respirar();
    expect(repositorio.guardado()).toBeNull();
  });

  /** O disco de verdade não responde na hora: é nesse intervalo que uma gravação entrava na fila. */
  function discoLento(inicial: Estado | null) {
    let texto = inicial && JSON.stringify(inicial);
    const demorar = () => new Promise((resolver) => setImmediate(resolver));
    const repositorio = criarRepositorioLocal(motor.lerEstado, {
      getItem: async () => demorar().then(() => texto),
      setItem: async (_: string, novo: string) => {
        await demorar();
        texto = novo;
      },
      removeItem: async () => {
        await demorar();
        texto = null;
      },
    } as Armazenamento);
    return { repositorio, guardado: () => texto };
  }
  const esperarODisco = async () => {
    for (let i = 0; i < 20; i++) await new Promise((resolver) => setImmediate(resolver));
  };

  test('P-91: tentar abrir de novo enquanto apaga não traz o plano de volta', async () => {
    const { repositorio, guardado } = discoLento(await comPlano(PLANO_B, '2027-01-06'));
    // Na segunda, a semana virou, e abrir também grava: era essa gravação que ficava depois do apagar.
    const { acoes, retrato } = montarLoja(`2027-01-11${MANHA}`, { repositorio });
    const apagar = acoes.apagarTudo();
    void acoes.abrir();
    expect((await apagar).ok).toBe(true);
    await esperarODisco();
    expect(retrato()).toMatchObject({ carga: 'pronto', estado: motor.estadoInicial() });
    expect(guardado()).toBeNull();
  });

  test('P-91: o plano que termina de montar enquanto apaga não é guardado', async () => {
    const { repositorio, guardado } = discoLento(null);
    let soltar: () => void = () => undefined;
    const { acoes, retrato } = await aberta(`2027-01-06${MANHA}`, {
      repositorio,
      gerarPlano: async (respostas, contexto) => {
        await new Promise<void>((resolver) => (soltar = resolver));
        return gerarPlano(provedorLocal, respostas, contexto);
      },
    });
    acoes.trocarRespostas(PLANO_B);
    const montar = acoes.montarPlano();
    await esperarODisco();
    const apagar = acoes.apagarTudo();
    soltar();
    expect((await apagar).ok).toBe(true);
    expect((await montar).ok).toBe(false);
    await esperarODisco();
    expect(retrato()).toMatchObject({ montando: false, estado: motor.estadoInicial() });
    expect(guardado()).toBeNull();
  });

  test('se não apagou, o plano continua e o erro aparece', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    repositorio.controle.falharAoApagar = true;
    acoes.marcarFeito(corridaDe(retrato().estado, '2027-01-06').id);
    expect((await acoes.apagarTudo()).ok).toBe(false);
    await respirar();
    expect(retrato().erro).toBe('gravacao');
    expect(repositorio.guardado()).toEqual(retrato().estado);
  });

  test('um plano inteiro vivido cabe no caminho de gravar e ler', async () => {
    const inicial = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-03-14');
    const { retrato } = await aberta(`2027-03-14${MANHA}`, { inicial });
    expect(retrato().carga).toBe('pronto');
    expect(retrato().estado).toEqual(inicial);
  });
});

describe('gravar antes de mostrar (RN-84 e 1.7 do 2-ux.md da 003)', () => {
  const HOJE = '2027-01-06';
  /** Repositório que só responde quando o teste deixa. */
  function comEspera(inicial: Estado) {
    const memoria = repositorioNaMemoria(inicial);
    const esperando: (() => void)[] = [];
    return {
      memoria,
      soltar: async () => {
        esperando.splice(0).forEach((seguir) => seguir());
        await respirar();
      },
      repositorio: {
        ...memoria,
        gravar: async (estado: Estado) => {
          await new Promise<void>((resolver) => esperando.push(resolver));
          return memoria.gravar(estado);
        },
      },
    };
  }

  test('o registro só aparece depois de salvo, e falhar não deixa rastro', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, HOJE);
    acoes.marcarFeito(id);
    await respirar();
    const antes = retrato().estado;
    repositorio.controle.falharAoGravar = true;
    expect(await acoes.salvarRegistro(id, { comentario: 'Perna pesada' })).toBe(false);
    expect(retrato()).toMatchObject({ estado: antes, erro: null });
    repositorio.controle.falharAoGravar = false;
    expect(await acoes.salvarRegistro(id, { comentario: 'Perna pesada' })).toBe(true);
    expect(motor.registroDoTreino(retrato().estado, id).comentario).toBe('Perna pesada');
    expect(repositorio.guardado()).toEqual(retrato().estado);
    // O que o motor recusa também não salva, e o mesmo registro de novo não grava.
    expect(await acoes.salvarRegistro('nao-existe', { comentario: 'x' })).toBe(false);
    const { gravacoes } = repositorio.controle;
    expect(await acoes.salvarRegistro(id, { comentario: 'Perna pesada' })).toBe(true);
    expect(repositorio.controle.gravacoes).toBe(gravacoes);
  });

  test('outra marcação enquanto salva não perde nem o registro nem a marcação', async () => {
    const inicial = viver(await comPlano(PLANO_B, HOJE), HOJE, HOJE);
    const { repositorio, soltar, memoria } = comEspera(inicial);
    const { acoes, retrato } = await aberta(`${HOJE}${MANHA}`, { inicial, repositorio });
    const [corrida, outra] = motor.treinosDoDia(inicial, HOJE).map(({ id }) => id);
    const salvando = acoes.salvarRegistro(corrida!, { comentario: 'Leve mesmo' });
    acoes.desmarcar(outra!);
    await soltar();
    expect(await salvando).toBe(true);
    await soltar();
    const { estado } = retrato();
    expect(motor.registroDoTreino(estado, corrida!).comentario).toBe('Leve mesmo');
    expect(motor.treinosDoDia(estado, HOJE)[1]!.situacao).toBe('previsto');
    expect(memoria.guardado()).toEqual(estado);
  });

  test('a marcação que falhou no meio não deixa a tela diferente do disco', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    const { id } = corridaDe(retrato().estado, HOJE);
    repositorio.controle.falharAoGravar = true;
    acoes.marcarFeito(id);
    const salvando = acoes.salvarRegistro(id, { comentario: 'Leve mesmo' });
    repositorio.controle.falharAoGravar = false;
    await salvando;
    await respirar();
    expect(repositorio.guardado()).toEqual(retrato().estado);
  });

  test('apagar tudo enquanto salva: o registro não volta', async () => {
    const inicial = viver(await comPlano(PLANO_B, HOJE), HOJE, HOJE);
    const { repositorio, soltar } = comEspera(inicial);
    const { acoes, retrato } = await aberta(`${HOJE}${MANHA}`, { inicial, repositorio });
    const salvando = acoes.salvarRegistro(corridaDe(inicial, HOJE).id, { comentario: 'x' });
    await acoes.apagarTudo();
    await soltar();
    expect(await salvando).toBe(false);
    expect(retrato().estado).toEqual(motor.estadoInicial());
  });

  test('a prévia do plano só vale se salvou', async () => {
    const { acoes, retrato, repositorio } = await comPlanoB();
    acoes.comecarEdicao();
    acoes.editar({ dataDoObjetivo: '2027-03-28' });
    const prevista = await acoes.preverEdicao();
    if (!prevista.ok) throw new Error(prevista.erro.tipo);
    const antes = retrato().estado;
    repositorio.controle.falharAoGravar = true;
    expect(await acoes.aplicar(prevista.valor)).toEqual({ ok: false, erro: 'gravacao' });
    expect(retrato()).toMatchObject({ estado: antes, confirmacao: null });
    expect(retrato().edicao).not.toBeNull();
    repositorio.controle.falharAoGravar = false;
    const aplicada = await acoes.aplicar(prevista.valor);
    expect(aplicada).toEqual({ ok: true, valor: retrato().estado.mudancas[0]!.id });
    expect(retrato()).toMatchObject({ edicao: null, confirmacao: aplicada.ok && aplicada.valor });
  });
});
