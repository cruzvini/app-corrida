import type { Descricao, MotivoDoAjuste, OpcaoDeDia, TreinoNoDia } from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  apoioDaSituacao,
  apoioDeFazerHoje,
  autoriaDaMudanca,
  avisoDoAjuste,
  botaoDaMudanca,
  chegouAoObjetivo,
  comecoDoPlano,
  diaDoRegistro,
  diaMudadoFalado,
  faltam,
  fraseDaMudanca,
  fraseDoAjuste,
  linhasDaDataNova,
  linhasDoPlano,
  marcarComoFeitoFalado,
  metaDoDia,
  proximoTreino,
  recusaDeFazerHoje,
  resumoDoConcluido,
  semanaNoFeito,
  textoDaOpcaoDeDia,
  textoDaRecusa,
  textoDoNaoFeito,
  textoDoPlanoPronto,
  tituloDaMudanca,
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
  const casos: readonly [Descricao, string, string][] = [
    [
      { tipo: 'mover', treino: limiar, de: HOJE, para: SEXTA },
      'Limiar 8 km foi de hoje para sexta.',
      'Mudar para sexta',
    ],
    [
      { tipo: 'trocar', treino: resumo('longao', 9), com: leve, de: SEXTA, para: '2027-01-07' },
      'Longão 9 km e leve 5 km trocaram de dia.',
      'Mudar para amanhã',
    ],
    [
      { tipo: 'tirar', treino: leve, data: SEXTA },
      'Leve 5 km de sexta saiu do plano.',
      'Tirar este treino',
    ],
    [
      { tipo: 'encaixar', treino: limiar, de: HOJE, para: SEXTA, noLugarDe: leve },
      'Limiar 8 km passou de hoje para sexta, no lugar de leve 5 km.',
      'Passar para sexta',
    ],
    [{ tipo: 'semanaMaisLeve', semana: 3 }, 'A semana 3 ficou mais leve.', 'Deixar mais leve'],
    [
      { tipo: 'mudarData', de: '2027-01-10', para: '2027-01-17' },
      'O objetivo passou para 17 jan.',
      'Mudar para 17 jan',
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
      'Confirmar o plano novo',
    ],
    [
      { tipo: 'ajusteDaSemana', motivos: [{ tipo: 'etapaRepetida', feitas: 1, total: 3 }] },
      'Esta semana repete a anterior.',
      'Confirmar o plano novo',
    ],
  ];

  test.each(casos)('%j', (descricao, frase, botao) => {
    expect(comum(fraseDaMudanca(descricao, HOJE))).toBe(frase);
    expect(comum(tituloDaMudanca(descricao, HOJE))).toBe(frase.slice(0, -1));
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
      semanas: 10,
      maiorLongaoKm: 12,
    } as const;
    const depois = { ...antes, data: '2027-03-28', semanas: 12, maiorLongaoKm: 13 };
    expect(
      linhasDoPlano({ antes, depois }, HOJE).map((l) =>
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
      'Esta semana: sem mudança',
    ]);
    expect(linhasDaDataNova({ antes, depois: antes }).map(comum)).toEqual([
      'Plano: 10 semanas, sem mudança',
      'Maior longão: 12 km, sem mudança',
      'Esta semana: sem mudança',
    ]);
    const semData = { ...antes, data: null, semanas: null, maiorLongaoKm: null };
    expect(linhasDoPlano({ antes, depois: semData }, HOJE).map((l) => l.depois)).toEqual([
      'Sem data final',
      'Sem fim marcado',
      'Sem longão',
    ]);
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

  test('7 a 13 e 14 a 27 dias', () => {
    expect(aviso([{ tipo: 'voltaAosPoucos', dias: 9, longaoKm: null, etapa: null }]).texto).toBe(
      'Faz 9 dias desde a sua última corrida. Os treinos fortes desta semana viraram leves.',
    );
    const maior = aviso([{ tipo: 'voltaAosPoucos', dias: 16, longaoKm: 7, etapa: null }], {
      temPendentes: true,
    });
    expect(maior.texto).toBe(
      'Faz 16 dias desde a sua última corrida. Os treinos fortes viraram leves, e o longão ficou em 7 km. Correu e não marcou? Responda abaixo, e a conta é refeita.',
    );
    expect(maior.acoes).toEqual(['verAntesEDepois', 'entendi']);
  });

  test('longão menor, com prazo curto junto', () => {
    const longaoMenor = {
      tipo: 'longaoMenor',
      data: '2027-01-10',
      deKm: 12,
      paraKm: 8.5,
      maiorCorridaKm: 8,
    } as const;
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
      { tipo: 'voltaAosPoucos', dias: 8, longaoKm: null, etapa: null },
      { tipo: 'etapaRepetida', feitas: 1, total: 3 },
    ]);
    expect(titulo).toBe('Semana para voltar aos poucos');
    expect(texto).toMatch(/viraram leves\. Você fez 1 de 3 treinos\./);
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
    expect(comum(comecoDoPlano('2027-01-11', HOJE))).toBe('Seu plano começa segunda, 11 jan');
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

  test('pendentes e outra atividade', () => {
    expect(tituloDosPendentes(1)).toBe('Você fez este treino?');
    expect(tituloDosPendentes(3)).toBe('Você fez estes treinos?');
    expect(marcarComoFeitoFalado(resumo('superiores'))).toBe('Marcar superiores como feito');
  });
});
