// Os passos do setup e as respostas de "Mudar o plano", a partir das respostas em construção.
import * as motor from '@app-corrida/rules-engine';
import type { Estado, RespostasParciais } from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  avisosDasRespostas,
  comAtividade,
  comPadroes,
  erroDoTempo,
  errosDoPasso,
  montarDatas,
  montarMeta,
  montarMudarOPlano,
  montarResumo,
  montarSemana,
  passoAtual,
  passosDoSetup,
  passosQueFaltam,
  type Edicao,
} from '../../../../apps/mobile/src/estado';
import { comPlano, comum, contexto, PLANO_B, viver } from './apoio';

const HOJE = '2026-12-22';
const INICIANTE: RespostasParciais = {
  objetivo: 'completar',
  distanciaKm: 10,
  nivel: 'iniciante',
  corridaMaisLongaKm: 5,
  idade: 34,
  corridasPorSemana: 3,
  inicio: HOJE,
};

const linhas = (resumo: ReturnType<typeof montarResumo>) =>
  resumo?.linhas.map(({ rotulo, valor }) => comum(`${rotulo}: ${valor}`));

describe('passos', () => {
  test('UX-04: 5 passos, ou 6 em "Melhorar o tempo"', () => {
    expect(passosDoSetup(undefined)).toHaveLength(5);
    expect(passosDoSetup('semObjetivo')).toHaveLength(5);
    expect(passosDoSetup('melhorarTempo')).toHaveLength(6);
  });

  test('reabre no passo guardado; se ele não existe neste objetivo, no primeiro', () => {
    const inicial = motor.estadoInicial();
    expect(passoAtual(inicial)).toBe('objetivo');
    const em = (respostas: RespostasParciais, passo: string) =>
      passoAtual(motor.guardarRascunho(inicial, { respostas, passo }));
    expect(em({ objetivo: 'completar' }, 'semana')).toBe('semana');
    expect(em({ objetivo: 'completar' }, 'naoExiste')).toBe('objetivo');
    // Fora de "Melhorar o tempo", o tempo recente só se edita a partir do resumo.
    expect(em({ objetivo: 'completar' }, 'tempo')).toBe('resumo');
    expect(em({ objetivo: 'melhorarTempo' }, 'tempo')).toBe('tempo');
  });

  test('o que vem marcado, e o começo que passou vira hoje', () => {
    expect(comPadroes({}, HOJE)).toEqual({ corridasPorSemana: 3, inicio: HOJE });
    expect(comPadroes({ inicio: '2026-12-20', corridasPorSemana: 5 }, HOJE)).toEqual({
      corridasPorSemana: 5,
      inicio: HOJE,
    });
    expect(comPadroes({ inicio: '2026-12-28' }, HOJE).inicio).toBe('2026-12-28');
  });

  test('erros na ordem da tela', () => {
    expect(errosDoPasso('corrida', { idade: 7 }, HOJE).map(({ texto }) => comum(texto))).toEqual([
      'Escolha um nível.',
      'Informe a distância, mesmo que seja 0.',
      'Use uma idade de 10 a 100 anos.',
    ]);
    expect(errosDoPasso('resumo', {}, HOJE)).toEqual([]);
  });

  test('passar para "Melhorar o tempo" pede a data e o tempo', () => {
    const depois = { ...INICIANTE, objetivo: 'melhorarTempo' } as const;
    expect(passosQueFaltam(INICIANTE, depois, HOJE)).toEqual(['datas', 'tempo']);
    expect(passosQueFaltam(depois, { ...depois, dataDoObjetivo: '2027-03-28' }, HOJE)).toEqual([]);
  });

  test('S5: diz qual dos dois falta', () => {
    expect(erroDoTempo(null, null, HOJE)).toEqual({
      campo: 'distancia',
      texto: 'Escolha a distância do seu tempo.',
    });
    expect(erroDoTempo(5, null, HOJE)).toEqual({
      campo: 'tempo',
      texto: 'Informe o tempo ou siga sem ele.',
    });
    expect(comum(erroDoTempo(1, 1680, HOJE)?.texto)).toBe('Use uma distância de 1,5 a 42,2 km.');
    expect(erroDoTempo(5, 28, HOJE)).toEqual({
      campo: 'tempo',
      texto: 'Confira o tempo: daria um pace de 0:06/km.',
    });
    expect(erroDoTempo(5, 1680, HOJE)).toBeNull();
  });
});

describe('datas e meta', () => {
  test('CA-03: a data sugerida já vem marcada, com o motivo', () => {
    const { final, botoes, nota, outraData } = montarDatas(INICIANTE, HOJE);
    expect(comum(final?.escrita)).toBe('Domingo, 28 mar 2027');
    expect(final?.sugestao?.emUso).toBe(true);
    expect(comum(final?.sugestao?.motivo)).toMatch(/^Sugerida: 13 semanas cheias/);
    expect(botoes.map(({ marcado }) => marcado)).toEqual([true, false, false, false, false, false]);
    expect(nota).toMatch(/vai de terça a domingo/);
    expect(outraData).toBeNull();
  });

  test('outra data, outro início e "Melhorar o tempo" sem data', () => {
    const outra = montarDatas(
      { ...INICIANTE, dataDoObjetivo: '2027-05-02', inicio: '2027-01-11' },
      HOJE,
    );
    expect(comum(outra.outraData)).toBe('Segunda, 11 jan 2027');
    expect(outra.nota).toBeNull();
    expect(outra.final).toMatchObject({ data: '2027-05-02', sugestao: { emUso: false } });
    expect(outra.final?.limites.min).toBe('2027-01-12');

    const semData = montarDatas({ ...INICIANTE, objetivo: 'melhorarTempo' }, HOJE).final;
    expect(semData).toMatchObject({ escrita: null, data: null, sugestao: null });
    expect(montarDatas({ ...INICIANTE, objetivo: 'semObjetivo' }, HOJE).final).toBeNull();
  });

  test('meta sugerida, trocada e de volta à sugestão', () => {
    const hoje = '2027-01-06';
    expect(
      montarMeta({ ...PLANO_B, tempoRecente: { distanciaKm: 5, segundos: 28 } }, hoje),
    ).toBeNull();
    const sugerida = montarMeta(PLANO_B, hoje)!;
    expect(sugerida).toMatchObject({ segundos: 3410, trocada: false, previsaoLonge: null });
    expect(comum(sugerida.rotulo)).toBe('Sua meta para 10 km');
    expect(sugerida.nota).toBe('Sugestão: hoje você faria em cerca de 58:23.');
    expect(montarMeta({ ...PLANO_B, metaSegundos: 3300 }, hoje)).toMatchObject({
      segundos: 3300,
      trocada: true,
    });
    const longe = { ...PLANO_B, distanciaKm: 21.1, dataDoObjetivo: '2027-06-06' };
    expect(montarMeta(longe, hoje)?.previsaoLonge).toMatch(/menos precisa/);
  });
});

describe('riscos e resumo', () => {
  test('CA-04: o aviso traz as alternativas prontas para aplicar', () => {
    const respostas: RespostasParciais = {
      ...INICIANTE,
      nivel: 'intermediario',
      distanciaKm: 21.1,
      dataDoObjetivo: '2027-02-21',
    };
    const [aviso] = avisosDasRespostas(respostas, HOJE);
    expect(aviso).toMatchObject({ passo: 'datas' });
    expect(comum(aviso?.titulo)).toBe('Prazo curto para 21,1 km');
    expect(aviso?.botoes).toHaveLength(2);
    expect(comum(aviso?.botoes[0]?.rotulo)).toMatch(/^21,1 km até \d+ \w{3} 2027$/);
    for (const { respostas: novas } of aviso!.botoes) {
      expect(avisosDasRespostas(novas, HOJE).map(({ chave }) => chave)).not.toContain(aviso?.chave);
    }
  });

  test('semana: botões, contadores e o limite de 14', () => {
    const vazia = montarSemana({});
    expect(vazia.botoes.map(({ rotulo }) => rotulo)).toEqual([
      'Musculação',
      'Natação',
      'Ciclismo',
      'Funcional',
      'Esporte com bola',
      'Ioga ou pilates',
    ]);
    expect(vazia.botoes[0]?.atividades).toEqual({ superiores: 1 });
    expect(vazia).toMatchObject({ musculacao: [], outras: [], nota: null });

    const cheia = montarSemana({
      corridasPorSemana: 6,
      atividades: { superiores: 5, natacao: 2 },
    });
    expect(cheia.botoes).toHaveLength(4);
    expect(cheia.musculacao).toMatchObject([
      { nome: 'Superiores', valor: 5, maximo: 6 },
      { nome: 'Inferiores', valor: 0, maximo: 1 },
    ]);
    expect(cheia.outras).toMatchObject([{ tipo: 'natacao', valor: 2, maximo: 3 }]);
    expect(comum(cheia.nota)).toMatch(/^São 13 atividades por semana/);
    // As corridas subiram e passaram do total: dá para tirar, e não para pôr mais.
    const passou = montarSemana({
      corridasPorSemana: 7,
      atividades: { superiores: 7, natacao: 1 },
    });
    expect(passou.outras).toMatchObject([{ valor: 1, maximo: 1 }]);
  });

  test('chegar a 0 tira da lista', () => {
    expect(comAtividade({ natacao: 1, superiores: 2 }, 'natacao', 0)).toEqual({ superiores: 2 });
    expect(comAtividade(undefined, 'ciclismo', 3)).toEqual({ ciclismo: 3 });
  });

  test('resumo do setup', () => {
    expect(linhas(montarResumo(INICIANTE, HOJE))).toEqual([
      'Objetivo: Completar 10 km',
      'Sua corrida hoje: Iniciante, corrida mais longa de 5 km, 34 anos',
      'Semana: 3 corridas',
      'Datas: De hoje, 22 dez, a domingo, 28 mar 2027. São 14 semanas, contando a primeira, que é curta.',
    ]);
    expect(linhas(montarResumo(PLANO_B, HOJE))?.slice(-1)).toEqual([
      'Tempo recente: 5 km em 28:00',
    ]);
    expect(montarResumo({}, HOJE)).toBeNull();
  });

  const edicaoDe = (respostas: RespostasParciais, mudou = false): Edicao => ({
    respostas,
    mudou,
    mexeu: mudou,
    recomecar: false,
    semMarcar: false,
  });
  const linhaDe = (estado: Estado, hoje: string, respostas: RespostasParciais, qual: string) =>
    montarMudarOPlano(estado, contexto(hoje), edicaoDe(respostas))?.linhas.find(
      ({ assunto }) => assunto === qual,
    );

  test('"Mudar o plano": o que valia antes aparece junto do valor novo', async () => {
    const dia = '2027-01-06';
    const estado = await comPlano(PLANO_B, dia);
    const respostas = motor.respostasParaMudar(estado, dia)!;
    const igual = montarMudarOPlano(estado, contexto(dia), edicaoDe(respostas))!;
    expect(igual.linhas.every(({ antes }) => antes === null)).toBe(true);
    expect(igual.linhas.map(({ rotulo, valor }) => comum(`${rotulo}: ${valor}`))).toEqual([
      'Objetivo: 10 km em menos tempo',
      'Data do objetivo: Domingo, 14 mar',
      'Tempo recente e meta: 5 km em 28:00. Meta de 56:50',
      'Corridas e outras atividades: 4 corridas, superiores 2 vezes, inferiores 1 vez',
      'Sua corrida hoje: Intermediário, corrida mais longa de 8 km, 34 anos',
    ]);
    // Os 8 km vieram do setup: ninguém marcou.
    expect(igual.linhas.at(-1)!.nota).toBeNull();
    const depois = viver(estado, dia, '2027-01-24');
    const deAgora = motor.respostasParaMudar(depois, '2027-01-25')!;
    expect(comum(linhaDe(depois, '2027-01-25', deAgora, 'corrida')?.nota)).toBe(
      'É a maior que você marcou nas últimas 4 semanas. Confira.',
    );

    const completar = motor.editarRespostas(estado, respostas, { objetivo: 'completar' }, dia);
    const objetivo = linhaDe(estado, dia, completar, 'objetivo')!;
    expect(objetivo.rotuloDeAcessibilidade).toBe(
      'Objetivo, vai mudar. Depois: completar 10 quilômetros. Antes: 10 quilômetros em menos tempo',
    );
    expect(montarMudarOPlano(motor.estadoInicial(), contexto(HOJE), edicaoDe({}))).toBeNull();
  });

  test('CA-83 e P-270: só a data para 11/04, e a meta à vista é a de antes', async () => {
    const hoje = '2027-02-17';
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', hoje);
    const respostas = motor.respostasParaMudar(estado, hoje)!;
    const comData = { dataDoObjetivo: '2027-04-11' };
    const editadas = motor.editarRespostas(estado, respostas, comData, hoje);
    const tempo = linhaDe(estado, hoje, editadas, 'tempo');
    expect(comum(tempo?.valor)).toBe('5 km em 28:00. Meta de 56:50');
    expect(tempo?.antes).toBeNull();
  });

  test('P-02: antes do início, mostra também quando começa; no dia do objetivo, não quebra', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-04');
    const respostas = motor.respostasParaMudar(estado, '2027-01-04')!;
    expect(linhaDe(estado, '2027-01-04', respostas, 'datas')?.rotulo).toBe('Datas');
    expect(linhaDe(estado, '2027-01-04', respostas, 'data')).toBeUndefined();
    const noDia = '2027-03-14';
    const doDia = motor.respostasParaMudar(estado, noDia)!;
    expect(montarMudarOPlano(estado, contexto(noDia), edicaoDe(doDia))?.linhas).toHaveLength(5);
  });
});
