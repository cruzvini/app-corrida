import type {
  Descricao,
  MedidaDoPlano,
  MotivoDoAjuste,
  OpcaoDeDia,
  TreinoNoDia,
} from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  apoioDaSituacao,
  apoioDeFazerHoje,
  autoriaDaMudanca,
  avisoDoAjuste,
  botaoDaMudanca,
  chegouAoObjetivo,
  diaDoRegistro,
  diaMudadoFalado,
  diasQueMudam,
  faltam,
  fraseDaMudanca,
  fraseDoAjuste,
  linhasDaDataNova,
  linhasDoPlano,
  marcarComoFeitoFalado,
  metaDoDia,
  notaDaPausa,
  notaDeOnde,
  proximoTreino,
  recusaDeFazerHoje,
  resumoDoConcluido,
  semanaNoFeito,
  textoDaOpcaoDeDia,
  textoDaRecusa,
  textoDoNaoFeito,
  textoDoPlanoPronto,
  tituloDaPreviaDaMudanca,
  tituloDosPendentes,
  treinoComDia,
  treinosDoLado,
} from '../../../../apps/mobile/src/textos';
import { comum, resumo, treino } from './fabrica';

const HOJE = '2027-01-06'; // quarta
const SEXTA = '2027-01-08';
const limiar = resumo('limiar', 8);
const leve = resumo('leve', 5);

describe('frases das mudanças', () => {
  const RITMO = { tipo: 'mudarRitmo', tempo: null, meta: null, data: null } as const;
  const casos: readonly [Descricao, string, string, string][] = [
    [
      { tipo: 'mover', treino: limiar, de: HOJE, para: SEXTA },
      'Limiar 8 km foi de hoje para sexta.',
      'Limiar 8 km vai de hoje para sexta',
      'Mudar para sexta',
    ],
    [
      { tipo: 'trocar', treino: resumo('longao', 9), com: leve, de: SEXTA, para: '2027-01-07' },
      'Longão 9 km e leve 5 km trocaram de dia.',
      'Longão 9 km e leve 5 km trocam de dia',
      'Mudar para amanhã',
    ],
    [
      { tipo: 'tirar', treino: leve, data: SEXTA },
      'Leve 5 km de sexta saiu do plano.',
      'Leve 5 km de sexta sai do plano',
      'Tirar este treino',
    ],
    [
      { tipo: 'encaixar', treino: limiar, de: HOJE, para: SEXTA, noLugarDe: leve },
      'Limiar 8 km passou de hoje para sexta, no lugar de leve 5 km.',
      'Limiar 8 km passa de hoje para sexta, no lugar de leve 5 km',
      'Passar para sexta',
    ],
    [
      { tipo: 'semanaMaisLeve', semana: 3 },
      'A semana 3 ficou mais leve.',
      'A semana 3 fica mais leve',
      'Deixar mais leve',
    ],
    [
      { tipo: 'mudarData', de: '2027-01-10', para: '2027-01-17' },
      'O objetivo passou para 17 jan.',
      'O objetivo passa para 17 jan',
      'Mudar para 17 jan',
    ],
    [
      { ...RITMO, tempo: { de: null, para: { distanciaKm: 5, segundos: 1680 } } },
      'O tempo recente agora é 5 km em 28:00.',
      'O tempo recente passa a ser 5 km em 28:00',
      'Usar este tempo',
    ],
    [
      { ...RITMO, tempo: { de: { distanciaKm: 5, segundos: 1680 }, para: null } },
      'O tempo recente saiu do plano.',
      'O tempo recente sai do plano',
      'Tirar o tempo',
    ],
    [
      { ...RITMO, meta: { de: 3410, para: 3340 } },
      'A meta agora é 55:40.',
      'A meta passa a ser 55:40',
      'Usar esta meta',
    ],
    [
      {
        ...RITMO,
        meta: { de: 3410, para: 3340 },
        data: { de: '2027-01-10', para: '2027-01-17' },
      },
      'A meta agora é 55:40. O objetivo passou para 17 jan.',
      'A meta passa a ser 55:40. O objetivo passa para 17 jan',
      'Confirmar as mudanças',
    ],
    [
      {
        tipo: 'planoNovo',
        objetivo: 'completar',
        distanciaKm: 10,
        data: '2027-03-28',
        metaSegundos: null,
      },
      'Plano novo: 10 km até 28 mar.',
      'Plano novo: 10 km até 28 mar',
      'Confirmar o plano novo',
    ],
    [
      {
        tipo: 'planoNovo',
        objetivo: 'semObjetivo',
        distanciaKm: null,
        data: null,
        metaSegundos: null,
      },
      'Plano novo, sem data final.',
      'Plano novo, sem data final',
      'Confirmar o plano novo',
    ],
    [
      { tipo: 'ajusteDaSemana', motivos: [{ tipo: 'etapaRepetida', feitas: 1, total: 3 }] },
      'Esta semana repete a anterior.',
      'Esta semana repete a anterior',
      'Confirmar o plano novo',
    ],
  ];

  // CA-157: antes de confirmar, no presente; depois, no passado.
  test.each(casos)('%j', (descricao, frase, titulo, botao) => {
    expect(comum(fraseDaMudanca(descricao, HOJE))).toBe(frase);
    expect(comum(tituloDaPreviaDaMudanca(descricao, HOJE))).toBe(titulo);
    expect(comum(botaoDaMudanca(descricao, HOJE))).toBe(botao);
  });

  test('no registro, o dia vai com a data', () => {
    const [mover] = casos[0]!;
    expect(comum(fraseDaMudanca(mover, HOJE, diaDoRegistro(HOJE)))).toBe(
      'Limiar 8 km foi de quarta, 6 jan para sexta, 8 jan.',
    );
  });

  test('o que o plano fez para caber', () => {
    const dia = diaDoRegistro(HOJE);
    expect(
      comum(
        fraseDoAjuste(
          {
            tipo: 'pernaMudouDeDia',
            treino: resumo('inferiores'),
            de: SEXTA,
            para: '2027-01-04',
            antesDe: resumo('longao', 9),
          },
          dia,
        ),
      ),
    ).toBe('Inferiores vai para segunda, 4 jan, para não pesar antes do longão.');
    const virou = { tipo: 'qualidadeVirouLeve', treino: limiar, data: HOJE } as const;
    expect(comum(fraseDoAjuste({ ...virou, motivo: 'puxadosSeguidos' }, dia))).toBe(
      'Limiar de quarta, 6 jan vira leve, com a mesma distância, para não ter dois treinos puxados seguidos.',
    );
    expect(comum(fraseDoAjuste({ ...virou, motivo: 'pernaNaVespera' }, dia))).toMatch(
      /para não ser puxado com as pernas cansadas\.$/,
    );
  });

  test('quem mudou e quando', () => {
    const mudanca = { quando: '2027-01-06T07:42:00-03:00', data: HOJE, automatica: false };
    expect(comum(autoriaDaMudanca(mudanca, HOJE))).toBe('Você mudou, hoje às 7:42');
    expect(comum(autoriaDaMudanca({ ...mudanca, automatica: true }, HOJE))).toBe(
      'Ajuste da semana, quarta, 6 jan',
    );
  });
});

describe('antes e depois', () => {
  const no = (r: typeof leve, situacao: TreinoNoDia['situacao'] = 'previsto') => ({
    ...r,
    situacao,
  });

  test('um dia com dois treinos, um descanso e um que deixou de valer', () => {
    const doisTreinos = [no(leve), no(resumo('inferiores'))];
    expect(comum(treinosDoLado(doisTreinos, SEXTA, HOJE))).toBe('Leve 5 km e inferiores');
    expect(treinosDoLado([], SEXTA, HOJE)).toBe('Descanso');
    expect(treinosDoLado([no(limiar, 'naoFeito')], HOJE, HOJE)).toBe('Descanso');
    expect(treinosDoLado([no(limiar, 'naoFeito')], '2027-01-05', HOJE)).toBe('Não feito');
  });

  test('para o leitor de tela', () => {
    const dia = { data: HOJE, antes: [no(limiar)], depois: [no(limiar, 'naoFeito')] };
    expect(diaMudadoFalado(dia, HOJE)).toBe(
      'Quarta, 6 de janeiro. Antes: limiar, 8 quilômetros. Depois: descanso',
    );
  });

  test('plano inteiro: só o que muda', () => {
    const antes = {
      objetivo: 'completar',
      distanciaKm: 10,
      data: '2027-03-14',
      metaSegundos: null,
      tempoRecente: null,
      paceDoLeve: null,
      semanas: 10,
      maiorLongaoKm: 12,
    } as const;
    const depois = { ...antes, data: '2027-03-28', semanas: 12, maiorLongaoKm: 13 };
    expect(
      linhasDoPlano({ antes, depois }, HOJE, 'mudarData').map((l) =>
        comum(`${l.rotulo}: ${l.antes} > ${l.depois}`),
      ),
    ).toEqual([
      'Data: Domingo, 14 mar > Domingo, 28 mar',
      'Semanas: 10 semanas > 12 semanas',
      'Maior longão: 12 km > 13 km',
    ]);
    expect(linhasDaDataNova({ antes, depois }).map(comum)).toEqual([
      'Plano: 10 para 12 semanas',
      'Maior longão: 12 para 13 km',
    ]);
    expect(linhasDaDataNova({ antes, depois: antes }).map(comum)).toEqual([
      'Plano: 10 semanas, sem mudança',
      'Maior longão: 12 km, sem mudança',
    ]);
    const semData = { ...antes, data: null, semanas: null, maiorLongaoKm: null };
    expect(
      linhasDoPlano({ antes, depois: semData }, HOJE, 'planoNovo').map((l) => l.depois),
    ).toEqual(['Sem data final', 'Sem longão']);
  });

  test('RN-68: com outro tempo recente, o tempo, o pace do leve, a meta e o maior longão', () => {
    const antes = {
      objetivo: 'melhorarTempo',
      distanciaKm: 42.2,
      data: '2027-12-19',
      metaSegundos: null,
      tempoRecente: null,
      paceDoLeve: null,
      semanas: 50,
      maiorLongaoKm: 26,
    } as const;
    const depois = {
      ...antes,
      metaSegundos: 15_000,
      tempoRecente: { distanciaKm: 5, segundos: 1680 },
      paceDoLeve: { rapido: 405, lento: 455 },
      maiorLongaoKm: 29,
    };
    const linhas = (de: MedidaDoPlano, para: MedidaDoPlano) =>
      linhasDoPlano({ antes: de, depois: para }, HOJE, 'mudarRitmo').map((l) =>
        comum(`${l.rotulo}: ${l.antes} > ${l.depois}`),
      );
    expect(linhas(antes, depois)).toEqual([
      'Tempo recente: Não informado > 5 km em 28:00',
      'Pace do leve: Sem pace > 6:45 a 7:35/km',
      'Meta: Sem meta > 4:10:00',
      'Maior longão: 26 km > 29 km',
    ]);
    expect(linhas(depois, { ...depois, metaSegundos: 14_400 })).toEqual([
      'Meta: 4:10:00 > 4:00:00',
    ]);
  });

  test('P-99: semanas até o objetivo, só quando a data muda', () => {
    const medida = {
      objetivo: 'completar',
      distanciaKm: 10,
      data: '2027-03-14',
      metaSegundos: null,
      tempoRecente: null,
      paceDoLeve: null,
      semanas: 10,
      maiorLongaoKm: 12,
    } as const;
    const rotulos = (depois: Partial<MedidaDoPlano>) =>
      linhasDoPlano({ antes: medida, depois: { ...medida, ...depois } }, HOJE, 'planoNovo').map(
        ({ rotulo }) => rotulo,
      );
    expect(rotulos({ data: '2027-03-28', semanas: 12 })).toEqual([
      'Data',
      'Semanas até o objetivo',
    ]);
    // O registro da versão anterior guardou "10 semanas" e "2 semanas" com a mesma data.
    expect(rotulos({ semanas: 2 })).toEqual([]);
  });

  test('P-72 e P-75: quantos dias mudam, e por que a semana continua leve', () => {
    expect(comum(diasQueMudam(0, true))).toBe('Esta semana e a próxima: sem mudança');
    expect(comum(diasQueMudam(1, true))).toBe('Esta semana e a próxima: 1 dia muda');
    expect(comum(diasQueMudam(5, true))).toBe('Esta semana e a próxima: 5 dias mudam');
    expect(comum(diasQueMudam(5, false))).toBe('Primeiras semanas: 5 dias mudam');
    const nota = (dias: number, parada: boolean, comCaminhada: boolean) =>
      comum(notaDaPausa(dias, { parada, comCaminhada }));
    const faz = (dias: number) => `Faz ${dias} dias desde a sua última corrida`;
    expect(nota(16, false, false)).toBe(`${faz(16)}, então esta semana continua sem treino forte.`);
    expect(nota(16, false, true)).toBe(
      `${faz(16)}, então esta semana continua numa etapa anterior.`,
    );
    expect(nota(37, true, false)).toBe(
      `${faz(37)}. Até você recomeçar, os treinos são leves, de 3 km.`,
    );
    expect(nota(37, true, true)).toBe(
      `${faz(37)}. Até você recomeçar, os treinos são de corrida e caminhada.`,
    );
  });
});

describe('avisos do Hoje', () => {
  const aviso = (
    motivos: readonly MotivoDoAjuste[],
    opcoes?: Parameters<typeof avisoDoAjuste>[2],
  ) => {
    const { titulo, texto, ...resto } = avisoDoAjuste(motivos, HOJE, opcoes);
    return { titulo: comum(titulo), texto: comum(texto), ...resto };
  };

  test('28 dias ou mais: propõe recomeçar', () => {
    expect(aviso([{ tipo: 'paradaLonga', dias: 30 }])).toEqual({
      titulo: 'Faz 30 dias desde a sua última corrida',
      texto:
        'O plano antigo ficou puxado para voltar direto. Até você recomeçar, os treinos são leves, de 3 km.',
      acoes: ['recomecar', 'corriENaoMarquei'],
      volta: true,
    });
    expect(aviso([{ tipo: 'paradaLonga', dias: 30 }], { comCaminhada: true }).texto).toMatch(
      /são de corrida e caminhada\.$/,
    );
  });

  test('P-100: com 28 dias ou mais, a data nova não resolve, e o botão dela não aparece', () => {
    const juntos = aviso([
      { tipo: 'paradaLonga', dias: 30 },
      { tipo: 'prazoCurto', data: '2027-03-14' },
    ]);
    expect(juntos.acoes).toEqual(['recomecar', 'corriENaoMarquei']);
    expect(juntos.texto).toMatch(/Com isso, o prazo até 14 mar ficou curto\.$/);
  });

  test('P-100: na corrida e caminhada, o aviso de volta fala da etapa, e não de treino forte', () => {
    const volta = { tipo: 'voltaAosPoucos', dias: 16, longaoKm: null } as const;
    const esperado =
      'Faz 16 dias desde a sua última corrida. Os treinos desta semana voltam para uma etapa anterior.';
    expect(aviso([{ ...volta, etapa: 3 }]).texto).toBe(esperado);
    expect(aviso([{ ...volta, etapa: null }], { comCaminhada: true }).texto).toBe(esperado);
  });

  test('7 a 13 e 14 a 27 dias', () => {
    expect(aviso([{ tipo: 'voltaAosPoucos', dias: 9, longaoKm: null, etapa: null }]).texto).toBe(
      'Faz 9 dias desde a sua última corrida. Esta semana fica sem treino forte.',
    );
    const maior = aviso([{ tipo: 'voltaAosPoucos', dias: 16, longaoKm: 7, etapa: null }], {
      temPendentes: true,
    });
    expect(maior.texto).toBe(
      'Faz 16 dias desde a sua última corrida. Esta semana fica sem treino forte, e o longão, em 7 km. Correu e não marcou? Responda abaixo, e a conta é refeita.',
    );
    expect(maior.acoes).toEqual(['verAntesEDepois', 'entendi']);
  });

  const longaoMenor = {
    tipo: 'longaoMenor',
    data: '2027-01-10',
    deKm: 12,
    paraKm: 8.5,
    maiorCorridaKm: 8,
  } as const;

  test('P-110: numa segunda frase, o longão diz qual é', () => {
    const { titulo, texto } = aviso([
      { tipo: 'voltaAosPoucos', dias: 7, longaoKm: null, etapa: null },
      { ...longaoMenor, deKm: 9 },
    ]);
    expect(titulo).toBe('Semana para voltar aos poucos');
    expect(texto).toBe(
      'Faz 7 dias desde a sua última corrida. Esta semana fica sem treino forte. O longão de domingo passou de 9 para 8,5 km. A sua maior corrida das últimas 4 semanas foi de 8 km, e um salto grande aumenta o risco de lesão.',
    );
  });

  test('P-71: dois longões menores na semana são um aviso só, com os dois dias', () => {
    const deSegunda = { ...longaoMenor, data: '2027-01-04', deKm: 10 };
    const doisMenores = aviso([{ ...longaoMenor, deKm: 13 }, deSegunda]);
    expect(doisMenores.titulo).toBe('Os longões de segunda e domingo ficaram menores');
    expect(doisMenores.texto).toBe(
      'O de segunda passou de 10 para 8,5 km, e o de domingo, de 13 para 8,5 km. A sua maior corrida das últimas 4 semanas foi de 8 km, e um salto grande aumenta o risco de lesão.',
    );
    const depoisDaVolta = aviso([
      { tipo: 'voltaAosPoucos', dias: 7, longaoKm: null, etapa: null },
      deSegunda,
      longaoMenor,
    ]);
    expect(depoisDaVolta.texto).toMatch(
      /treino forte\. O longão de segunda passou de 10 para 8,5 km, e o de domingo, de 12 para 8,5 km\./,
    );
  });

  test('UX-101 e UX-102: o texto novo só vale para o limite que veio de uma leve sem o teto', () => {
    const daLeve = { ...longaoMenor, deKm: 18, paraKm: 12, maiorCorridaKm: 5 };
    const nenhum = 'Você não marcou nenhum longão desse tamanho nas últimas 4 semanas';
    expect(aviso([{ ...daLeve, pelaLeveSemTeto: true }]).texto).toBe(
      `Passou de 18 para 12 km. ${nenhum}, então ele volta por uma distância menor.`,
    );
    // Depois do motivo da pausa, a frase diz qual longão é.
    const comPausa = aviso([
      { tipo: 'voltaAosPoucos', dias: 7, longaoKm: null, etapa: null },
      { ...daLeve, pelaLeveSemTeto: true },
    ]);
    expect(comPausa).toMatchObject({
      titulo: 'Semana para voltar aos poucos',
      texto: `Faz 7 dias desde a sua última corrida. Esta semana fica sem treino forte. O longão de domingo passou de 18 para 12 km. ${nenhum}, então ele volta por uma distância menor.`,
    });
    // Registro salvo antes da regra não diz de onde veio, e abre com o texto que tinha.
    expect(aviso([daLeve]).texto).toContain(
      'A sua maior corrida das últimas 4 semanas foi de 5 km',
    );
  });

  test('longão menor, com prazo curto junto', () => {
    const juntos = aviso([{ tipo: 'prazoCurto', data: '2027-03-14' }, longaoMenor], {
      temPendentes: true,
    });
    expect(juntos).toEqual({
      titulo: 'O longão de domingo ficou menor',
      texto:
        'Passou de 12 para 8,5 km. A sua maior corrida das últimas 4 semanas foi de 8 km, e um salto grande aumenta o risco de lesão. Com isso, o prazo até 14 mar ficou curto.',
      acoes: ['verAntesEDepois', 'entendi', 'mudarData'],
      volta: false,
    });
  });

  test('dois motivos: o título do primeiro e as duas frases', () => {
    const { titulo, texto } = aviso([
      { tipo: 'voltaAosPoucos', dias: 8, longaoKm: null, etapa: 2 },
      { tipo: 'etapaRepetida', feitas: 1, total: 3 },
    ]);
    expect(titulo).toBe('Semana para voltar aos poucos');
    expect(texto).toMatch(/uma etapa anterior\. Você fez 1 de 3 treinos\./);
  });

  test('plano pronto', () => {
    expect(comum(textoDoPlanoPronto(14, '2027-03-28', '2026-12-22'))).toBe(
      '14 semanas, até domingo, 28 mar 2027.',
    );
    expect(comum(textoDoPlanoPronto(4, null, HOJE))).toBe(
      'As próximas 4 semanas já estão no Plano.',
    );
  });
});

describe('dias e recusas', () => {
  const opcao = (mudancas: Partial<OpcaoDeDia>): OpcaoDeDia => ({
    data: SEXTA,
    semanaQueVem: false,
    noDia: [],
    acao: 'livre',
    com: null,
    recusa: null,
    mexeEmOutros: false,
    riscos: [],
    ...mudancas,
  });
  const superiores = { ...resumo('superiores'), situacao: 'previsto' } as const;

  test.each<[Partial<OpcaoDeDia>, string]>([
    [{}, 'Livre'],
    [{ noDia: [superiores] }, 'Tem superiores'],
    [{ acao: 'troca', com: leve }, 'Troca com leve 5 km'],
    [{ acao: 'noLugarDe', com: leve }, 'Entra no lugar de leve 5 km'],
    [{ acao: 'indisponivel', recusa: 'temPuxado' }, 'Já tem treino puxado'],
    [{ acao: 'indisponivel', recusa: 'temMesmaAtividade' }, 'Já tem superiores'],
    [{ acao: 'indisponivel', recusa: 'soNoLugarDeLeve' }, 'Só no lugar de um leve'],
  ])('%j', (mudancas, esperado) => {
    expect(comum(textoDaOpcaoDeDia(opcao(mudancas), resumo('superiores')))).toBe(esperado);
  });

  test('fazer hoje', () => {
    const base = { treino: limiar, de: SEXTA, para: HOJE };
    const apoio = (descricao: Descricao) => comum(apoioDeFazerHoje(descricao, SEXTA, HOJE));
    expect(apoio({ ...base, tipo: 'mover' })).toBe('Vem de sexta para hoje.');
    expect(apoio({ ...base, tipo: 'trocar', com: leve })).toBe('Troca com leve 5 km de hoje.');
    expect(apoio({ ...base, tipo: 'encaixar', noLugarDe: leve })).toBe(
      'Entra no lugar de leve 5 km de hoje.',
    );
    expect(recusaDeFazerHoje('temDuasAtividades', leve)).toBe('Hoje já tem duas atividades.');
    expect(recusaDeFazerHoje('temMesmaAtividade', resumo('natacao'))).toBe('Hoje já tem natação.');
    expect(recusaDeFazerHoje('soNoLugarDeLeve', leve)).toBe('Só no lugar de um leve.');
    expect(textoDaRecusa('semanaJaMaisLeve')).toBe('Esta semana já está mais leve.');
  });
});

describe('Hoje e detalhe', () => {
  const conta = { previstoKm: 23, feitoKm: 12, corridas: 4, corridasFeitas: 2, porTempo: false };
  const proximo = treino({ data: SEXTA });

  test('feito', () => {
    expect(comum(semanaNoFeito(conta))).toBe('Na semana: 2 de 4 corridas, 12 de 23 km.');
    expect(comum(semanaNoFeito({ ...conta, corridasFeitas: 4, feitoKm: 23 }))).toBe(
      'Semana completa: 4 corridas e 23 km.',
    );
    const caminhada = { ...conta, corridas: 3, porTempo: true };
    expect(comum(semanaNoFeito(caminhada))).toBe('Na semana: 2 de 3 corridas.');
    expect(comum(semanaNoFeito({ ...caminhada, corridasFeitas: 3 }))).toBe(
      'Semana completa: 3 corridas.',
    );
    expect(comum(proximoTreino(proximo, HOJE))).toBe('Próximo treino: sexta, leve 5 km');
    expect(comum(treinoComDia(proximo, HOJE))).toBe('Sexta, leve 5 km');
    expect(comum(chegouAoObjetivo(10))).toBe('Você chegou aos 10 km.');
  });

  test('não feito não cobra', () => {
    expect(comum(textoDoNaoFeito(proximo, HOJE))).toBe('Tudo bem. O próximo é sexta, leve 5 km.');
    expect(textoDoNaoFeito(null, HOJE)).toBe('Tudo bem.');
    expect(apoioDaSituacao('naoFeito', false)).toBe('Tudo bem. Não precisa compensar.');
    expect(apoioDaSituacao('pendente', false)).toMatch(/não sabe se você fez/);
    expect(apoioDaSituacao('previsto', true)).toMatch(/^Dá para marcar como feito no dia/);
    expect(apoioDaSituacao('previsto', false)).toBeNull();
  });

  test('objetivo, começo e fim', () => {
    expect(comum(metaDoDia({ metaSegundos: 3410, distanciaKm: 10 }))).toBe(
      'Meta de 56:50, ritmo de 5:41/km',
    );
    expect(metaDoDia({ metaSegundos: null, distanciaKm: 10 })).toBeNull();
    expect(comum(faltam(HOJE, '2027-01-07'))).toBe('Falta 1 dia');
    expect(comum(faltam(HOJE, '2027-01-09'))).toBe('Faltam 3 dias');
    const balanco = { semanas: 13, treinosFeitos: 38, treinos: 46, km: 214 };
    expect(comum(resumoDoConcluido(balanco, 10, false))).toBe(
      'Foram 13 semanas até os 10 km, com 38 de 46 treinos e 214 km.',
    );
    expect(comum(resumoDoConcluido({ ...balanco, semanas: 1 }, 1, true))).toBe(
      'Foi 1 semana até o 1 km, com 38 de 46 treinos.',
    );
  });

  test('P-80: "veio de" nunca é "amanhã", nem "hoje" ou "ontem"', () => {
    const vindoDe = (antes: string) =>
      comum(notaDeOnde(treino({ antes: { ...leve, data: antes } }), HOJE));
    expect(vindoDe('2027-01-07')).toBe('Veio de quinta.');
    expect(vindoDe('2027-01-05')).toBe('Veio de terça.');
    expect(vindoDe('2027-01-15')).toBe('Veio de sexta, 15 jan.');
  });

  test('pendentes e outra atividade', () => {
    expect(tituloDosPendentes(1)).toBe('Você fez este treino?');
    expect(tituloDosPendentes(3)).toBe('Você fez estes treinos?');
    expect(marcarComoFeitoFalado(resumo('superiores'))).toBe('Marcar superiores como feito');
  });
});
