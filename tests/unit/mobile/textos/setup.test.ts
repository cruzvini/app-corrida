import type { ErroDeResposta, Risco } from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  atividadesEmTexto,
  botaoDaAlternativa,
  botaoDoDiaMelhor,
  corridaDeHoje,
  corridasFaladas,
  dataFinalEmTexto,
  datasEmTexto,
  erroDoSetup,
  fraseDoRisco,
  juntarRiscos,
  motivoDoPrazo,
  notaDaCorrida,
  notaDaMeta,
  notaDaRecuperacao,
  notaDasAtividades,
  notaDoInicio,
  notaDoPrimeiroLongao,
  objetivoEmTexto,
  riscosAceitos,
  rotuloDaMeta,
  semanaEmTexto,
  tempoNoResumo,
  tituloDoRisco,
} from '../../../../apps/mobile/src/textos';
import { comum } from './fabrica';

const HOJE = '2026-12-22';

describe('erros', () => {
  test.each<[ErroDeResposta, string]>([
    [{ campo: 'objetivo', codigo: 'obrigatorio' }, 'Escolha um objetivo.'],
    [{ campo: 'distanciaKm', codigo: 'obrigatorio' }, 'Escolha a distância.'],
    [{ campo: 'distanciaKm', codigo: 'foraDaFaixa' }, 'Use uma distância de 1 a 100 km.'],
    [{ campo: 'nivel', codigo: 'obrigatorio' }, 'Escolha um nível.'],
    [
      { campo: 'corridaMaisLongaKm', codigo: 'obrigatorio' },
      'Informe a distância, mesmo que seja 0.',
    ],
    [{ campo: 'corridaMaisLongaKm', codigo: 'foraDaFaixa' }, 'Use um número de 0 a 100 km.'],
    [{ campo: 'idade', codigo: 'obrigatorio' }, 'Informe a sua idade.'],
    [{ campo: 'idade', codigo: 'invalido' }, 'Use uma idade de 10 a 100 anos.'],
    [
      { campo: 'atividades', codigo: 'somaAcimaDoLimite', excesso: 2 },
      'O limite é de 14 atividades por semana. Tire 2 para continuar.',
    ],
    [{ campo: 'dataDoObjetivo', codigo: 'obrigatorio' }, 'Escolha a data do objetivo.'],
    [
      { campo: 'dataDoObjetivo', codigo: 'antesDoInicio' },
      'A data do objetivo ficou antes do início. Escolha outra.',
    ],
    [
      { campo: 'dataDoObjetivo', codigo: 'longeDemais' },
      'A data do objetivo fica a mais de 52 semanas do início. Escolha outra.',
    ],
    [{ campo: 'tempoRecente', codigo: 'foraDaFaixa' }, 'Use uma distância de 1,5 a 42,2 km.'],
    [{ campo: 'tempoRecente', codigo: 'invalido' }, 'Informe o tempo ou siga sem ele.'],
    [
      { campo: 'tempoRecente', codigo: 'paceImpossivel', paceSegKm: 6 },
      'Confira o tempo: daria um pace de 0:06/km.',
    ],
    [
      { campo: 'metaSegundos', codigo: 'paceImpossivel', paceSegKm: 70 },
      'Confira a meta: daria um pace de 1:10/km.',
    ],
  ])('%j', (erro, esperado) => {
    expect(comum(erroDoSetup(erro))).toBe(esperado);
  });
});

describe('sugestões e notas', () => {
  test('de onde saiu a data', () => {
    const respostas = { distanciaKm: 10, corridasPorSemana: 3, nivel: 'iniciante' } as const;
    const prazo = {
      data: '2027-03-28',
      semanasCheias: 13,
      semanasDeRecuperacao: 0,
      daCaminhada: false,
      aPartirDeKm: 5,
    };
    expect(comum(motivoDoPrazo(prazo, respostas))).toBe(
      'Sugerida: 13 semanas cheias para subir aos poucos a partir de 5 km, com 3 corridas por semana, no nível Iniciante.',
    );
    expect(
      comum(motivoDoPrazo({ ...prazo, daCaminhada: true, aPartirDeKm: null }, respostas)),
    ).toBe(
      'Sugerida: 13 semanas cheias para ir da caminhada até 10 km, com 3 corridas por semana.',
    );
  });

  test('P-70: a data sugerida conta as semanas de recuperação', () => {
    const respostas = { distanciaKm: 10, corridasPorSemana: 4, nivel: 'intermediario' } as const;
    const prazo = {
      data: '2027-08-01',
      semanasCheias: 7,
      semanasDeRecuperacao: 3,
      daCaminhada: false,
      aPartirDeKm: 12,
    };
    expect(comum(motivoDoPrazo(prazo, respostas))).toMatch(
      /^Sugerida: 7 semanas cheias, 3 delas de recuperação, para subir aos poucos a partir de 12 km/,
    );
  });

  test('P-130: a data sugerida diz por que o plano parte de menos que antes', () => {
    const respostas = {
      distanciaKm: 42.2,
      corridasPorSemana: 4,
      nivel: 'intermediario',
      corridaMaisLongaKm: 30,
      depoisDaRecuperacao: true,
    } as const;
    const prazo = {
      data: '2027-11-07',
      semanasCheias: 21,
      semanasDeRecuperacao: 3,
      daCaminhada: false,
      aPartirDeKm: 12,
    };
    const semMotivo =
      'Sugerida: 21 semanas cheias, 3 delas de recuperação, para subir aos poucos a partir de 12 km, com 4 corridas por semana, no nível Intermediário.';
    expect(comum(motivoDoPrazo(prazo, respostas))).toBe(
      `${semMotivo} Voltar direto aos 30 km de antes, logo depois das semanas leves, aumenta o risco de lesão.`,
    );
    const outras = [
      { depoisDaRecuperacao: false },
      { corridaMaisLongaKm: 12.4 },
      { corridaMaisLongaKm: null },
    ];
    for (const mudanca of outras) {
      expect(comum(motivoDoPrazo(prazo, { ...respostas, ...mudanca }))).toBe(semMotivo);
    }
  });

  test('P-70: a nota da recuperação diz quantas semanas e por quê', () => {
    const base = { semanas: 3, distanciaKm: 42.2, daCaminhada: false, ateOObjetivo: false };
    const nota = (mudancas: Partial<typeof base>) =>
      comum(notaDaRecuperacao({ ...base, ...mudancas }));
    const porque = 'para você se recuperar dos 42,2 km.';
    expect(nota({})).toBe(`As 3 primeiras semanas são só de treinos leves, ${porque}`);
    expect(nota({ semanas: 1 })).toBe(`A primeira semana é só de treinos leves, ${porque}`);
    expect(nota({ ateOObjetivo: true })).toBe(`Até lá, os treinos são só leves, ${porque}`);
    expect(nota({ semanas: 2, daCaminhada: true, distanciaKm: 1 })).toBe(
      'As 2 primeiras semanas ficam na etapa em que você está, para você se recuperar do 1 km.',
    );
    expect(nota({ semanas: 1, daCaminhada: true })).toBe(
      `A primeira semana fica na etapa em que você está, ${porque}`,
    );
    expect(nota({ daCaminhada: true, ateOObjetivo: true })).toBe(
      `Até lá, os treinos ficam na etapa em que você está, ${porque}`,
    );
    // Com a semana de entrada curta, as duas notas, sem repetir "leves".
    expect(comum(notaDoInicio('2026-12-23', base))).toBe(
      `Sua primeira semana é curta: vai de quarta a domingo. As 3 primeiras semanas são só de treinos leves, ${porque}`,
    );
    expect(comum(notaDoInicio('2026-12-28', base))).toBe(
      `As 3 primeiras semanas são só de treinos leves, ${porque}`,
    );
  });

  test('P-70: o primeiro longão, quando é menor que a corrida informada', () => {
    expect(comum(notaDoPrimeiroLongao(30, 18))).toBe(
      'O primeiro longão é de 18 km. Correr 30 km uma vez não é o mesmo que correr 30 km toda semana.',
    );
    expect(comum(notaDoPrimeiroLongao(30, 12, true))).toBe(
      'O primeiro longão é de 12 km, porque vem depois da recuperação.',
    );
    expect(notaDoPrimeiroLongao(18.4, 18, true)).toBeNull();
    expect(notaDoPrimeiroLongao(18.4, 18)).toBeNull();
    expect(notaDoPrimeiroLongao(null, 18)).toBeNull();
    expect(notaDoPrimeiroLongao(3, null)).toBeNull();
  });

  test('P-75: a nota de "Sua corrida hoje" diz de onde o plano parte', () => {
    const base = {
      informadaKm: 9,
      primeiroKm: 9,
      historico: { maiorCorridaKm: 9, etapa: null },
      marcada: true,
      comObjetivoFeito: false,
    };
    const nota = (mudancas: Partial<Parameters<typeof notaDaCorrida>[0]>) =>
      comum(notaDaCorrida({ ...base, ...mudancas }));
    expect(nota({})).toBe('É a maior que você marcou nas últimas 4 semanas. Confira.');
    expect(nota({ informadaKm: 30, primeiroKm: 12, comObjetivoFeito: true })).toBe(
      'É a maior que você marcou nas últimas 4 semanas, sem contar o objetivo. Confira. O primeiro longão é de 12 km.',
    );
    expect(nota({ informadaKm: 30, primeiroKm: 12, depoisDaRecuperacao: true })).toBe(
      'É a maior que você marcou nas últimas 4 semanas. Confira. O primeiro longão é de 12 km, porque vem depois da recuperação.',
    );
    const pausa = { dias: 15, km: 6, voltouEtapa: false };
    const parado = { informadaKm: 6, primeiroKm: 6, historico: { ...base.historico, pausa } };
    expect(nota(parado)).toBe(
      'A sua maior corrida marcada foi de 9 km, mas faz 15 dias que você não corre. Por isso o plano parte de 6 km. Se correu nesse tempo, corrija.',
    );
    // Corrigida à mão, vale o que a pessoa disse, e a nota sai.
    expect(
      notaDaCorrida({ ...base, ...parado, informadaKm: 9, primeiroKm: 9, marcada: false }),
    ).toBeNull();
    const naEtapa = {
      maiorCorridaKm: 0,
      etapa: 2,
      pausa: { dias: 15, km: null, voltouEtapa: true },
    };
    expect(nota({ informadaKm: null, primeiroKm: null, historico: naEtapa, marcada: false })).toBe(
      'Faz 15 dias que você não corre. Por isso o plano volta uma etapa.',
    );
  });

  test('notas do setup', () => {
    expect(notaDoInicio('2026-12-28')).toBeNull();
    expect(notaDoInicio('2026-12-23')).toBe(
      'Sua primeira semana é curta: vai de quarta a domingo, só com treinos leves.',
    );
    expect(notaDoInicio('2026-12-27')).toBe(
      'Sua primeira semana tem só o domingo, com um treino leve.',
    );
    expect(notaDasAtividades(6)).toBeNull();
    expect(comum(notaDasAtividades(8))).toMatch(/^São 8 atividades por semana/);
    expect(notaDaMeta({ previstoSegundos: 3503 })).toBe(
      'Sugestão: hoje você faria em cerca de 58:23.',
    );
    expect(comum(rotuloDaMeta(10))).toBe('Sua meta para 10 km');
    expect(corridasFaladas(1)).toBe('1 corrida por semana');
    expect(corridasFaladas(3)).toBe('3 corridas por semana');
  });
});

describe('resumo', () => {
  test('objetivo', () => {
    const base = { distanciaKm: 10, metaSegundos: null };
    expect(comum(objetivoEmTexto({ ...base, objetivo: 'completar' }))).toBe('Completar 10 km');
    expect(comum(objetivoEmTexto({ ...base, objetivo: 'melhorarTempo' }))).toBe(
      '10 km em menos tempo',
    );
    expect(comum(objetivoEmTexto({ ...base, objetivo: 'melhorarTempo', metaSegundos: 3410 }))).toBe(
      '10 km em 56:50',
    );
    expect(
      objetivoEmTexto({ objetivo: 'semObjetivo', distanciaKm: null, metaSegundos: null }),
    ).toBe('Correr com regularidade');
  });

  test('corrida de hoje, semana e tempo', () => {
    expect(comum(corridaDeHoje({ nivel: 'iniciante', corridaMaisLongaKm: 5, idade: 34 }))).toBe(
      'Iniciante, corrida mais longa de 5 km, 34 anos',
    );
    expect(
      comum(corridaDeHoje({ nivel: 'naoPraticante', corridaMaisLongaKm: null, idade: 34 })),
    ).toBe('Começando do zero, 34 anos');
    expect(comum(corridaDeHoje({ nivel: 'avancado', corridaMaisLongaKm: 0, idade: 34 }))).toBe(
      'Avançado, sem corrida nas últimas 4 semanas, 34 anos',
    );
    const atividades = { superiores: 2, inferiores: 1, natacao: 1, ciclismo: 0 };
    expect(comum(semanaEmTexto({ corridasPorSemana: 3, atividades }))).toBe(
      '3 corridas, superiores 2 vezes, inferiores 1 vez e natação 1 vez',
    );
    expect(comum(semanaEmTexto({ corridasPorSemana: 1, atividades: {} }))).toBe('1 corrida');
    expect(comum(atividadesEmTexto({ superiores: 2, inferiores: 1 }))).toBe(
      'Superiores 2, inferiores 1',
    );
    expect(atividadesEmTexto({})).toBe('Nenhuma');
    expect(comum(tempoNoResumo({ distanciaKm: 5, segundos: 1680 }))).toBe('5 km em 28:00');
    expect(tempoNoResumo(null)).toBe('Sem tempo recente, treinos por esforço e zona');
  });

  test('datas contam a semana de entrada', () => {
    const fim = '2027-03-28';
    expect(comum(datasEmTexto({ inicio: HOJE, dataDoObjetivo: fim }, HOJE))).toBe(
      'De hoje, 22 dez, a domingo, 28 mar 2027. São 14 semanas, contando a primeira, que é curta.',
    );
    expect(comum(datasEmTexto({ inicio: '2026-12-28', dataDoObjetivo: fim }, HOJE))).toBe(
      'De segunda, 28 dez, a domingo, 28 mar 2027. São 13 semanas.',
    );
    expect(comum(datasEmTexto({ inicio: HOJE, dataDoObjetivo: '2026-12-26' }, HOJE))).toBe(
      'De hoje, 22 dez, a sábado, 26 dez. É 1 semana.',
    );
    expect(comum(datasEmTexto({ inicio: HOJE, dataDoObjetivo: null }, HOJE))).toBe(
      'A partir de hoje, 22 dez, sem data final',
    );
    expect(comum(dataFinalEmTexto(fim, HOJE))).toBe('Até domingo, 28 mar 2027');
    expect(dataFinalEmTexto(null, HOJE)).toBe('Sem data final');
  });
});

describe('riscos', () => {
  const casos: readonly [Risco, string, string][] = [
    [
      { codigo: 'RK-1', motivo: 'prazoCurto', distanciaKm: 21.1, semanas: 8, data: '2027-02-14' },
      'Prazo curto para 21,1 km',
      'Em 8 semanas não dá para chegar lá subindo aos poucos, e subir rápido aumenta o risco de lesão.',
    ],
    [
      { codigo: 'RK-2', motivo: 'acimaDoNivel', distanciaKm: 30 },
      'Distância grande para agora',
      'Acima de 25 km, o corpo pede mais tempo de corrida do que o seu nível indica.',
    ],
    [
      { codigo: 'RK-2', motivo: 'acimaDaMaratona', distanciaKm: 50 },
      'Distância grande para agora',
      'Passar da maratona pede um preparo que este plano não cobre.',
    ],
    [
      { codigo: 'RK-3', motivo: 'poucasCorridas', distanciaKm: 15, corridas: 2 },
      'Poucas corridas para 15 km',
      'Com 2 por semana, quase tudo fica no longão, e ele pesa mais.',
    ],
    [
      { codigo: 'RK-4', motivo: 'muitasCorridas', corridas: 6 },
      'Pouca recuperação',
      '6 corridas por semana é muito para quem está começando. O corpo se adapta no descanso.',
    ],
    [
      { codigo: 'RK-4', motivo: 'semDiaLivre' },
      'Nenhum dia livre na semana',
      'O corpo se recupera no descanso. Um dia livre já ajuda.',
    ],
    [
      {
        codigo: 'RK-5',
        motivo: 'metaAgressiva',
        previstoSegundos: 3503,
        metaSegundos: 3000,
        semanas: 10,
      },
      'Meta puxada',
      'Sair de 58:23 para 50:00 em 10 semanas é mais do que o plano consegue preparar com segurança.',
    ],
    [
      { codigo: 'RK-6', motivo: 'pernaNaVesperaDoLongao', atividade: 'inferiores' },
      'Pernas cansadas no longão',
      'Com essa combinação, inferiores cai na véspera do longão.',
    ],
    [
      // P-133: a mais de 6 dias, com a data entre vírgulas.
      { codigo: 'RK-7', motivo: 'longaoAcimaDoPasso', data: '2027-01-10', diferencaKm: 5 },
      'Semana puxada',
      'O longão de domingo, 10 jan 2027, fica 5 km maior que qualquer corrida das 4 semanas antes dele.',
    ],
    [
      { codigo: 'RK-7', motivo: 'longaoAcimaDoPasso', data: HOJE, diferencaKm: 0.5 },
      'Semana puxada',
      'O longão de hoje fica 0,5 km maior que qualquer corrida das 4 semanas antes dele.',
    ],
    [
      { codigo: 'RK-7', motivo: 'puxadosSeguidos', dias: ['2026-12-23', '2026-12-24'] },
      'Semana puxada',
      'Amanhã e quinta ficam com treinos puxados seguidos.',
    ],
    [
      {
        codigo: 'RK-7',
        motivo: 'pernaNaVespera',
        data: '2026-12-26',
        atividade: 'inferiores',
        puxado: 'longao',
      },
      'Semana puxada',
      'Inferiores fica na véspera do longão.',
    ],
    [
      { codigo: 'RK-7', motivo: 'longaoAcimaDoPasso', data: '2026-12-27', diferencaKm: 2 },
      'Semana puxada',
      'O longão de domingo fica 2 km maior que qualquer corrida das 4 semanas antes dele.',
    ],
    [
      // P-76: o primeiro já passou, às vezes no plano anterior.
      { codigo: 'RK-7', motivo: 'puxadosSeguidos', dias: ['2026-12-21', '2026-12-22'] },
      'Semana puxada',
      'Ontem já tinha treino puxado, e hoje fica com outro.',
    ],
  ];

  test.each(casos)('%j', (risco, titulo, frase) => {
    expect(comum(tituloDoRisco(risco))).toBe(titulo);
    expect(comum(fraseDoRisco(risco, HOJE))).toBe(frase);
  });

  test('botões das alternativas', () => {
    const botao = (
      ...[alternativa, codigo]: [Parameters<typeof botaoDaAlternativa>[0], Risco['codigo']]
    ) => comum(botaoDaAlternativa(alternativa, { codigo }, HOJE));
    const respostas = {};
    expect(botao({ tipo: 'data', data: '2027-06-06', distanciaKm: 21.1, respostas }, 'RK-1')).toBe(
      '21,1 km até 6 jun 2027',
    );
    expect(
      botao({ tipo: 'distancia', data: '2027-03-14', distanciaKm: 12, respostas }, 'RK-1'),
    ).toBe('12 km até 14 mar 2027');
    expect(
      botao({ tipo: 'distancia', data: '2027-03-14', distanciaKm: 21.1, respostas }, 'RK-2'),
    ).toBe('Mudar para 21,1 km');
    expect(botao({ tipo: 'corridas', corridas: 3, respostas }, 'RK-3')).toBe('Correr 3 vezes');
    expect(botao({ tipo: 'atividade', atividade: 'natacao', respostas }, 'RK-4')).toBe(
      'Tirar 1 de natação',
    );
    expect(botao({ tipo: 'meta', metaSegundos: 3410, respostas }, 'RK-5')).toBe('Usar 56:50');
    expect(botaoDoDiaMelhor('2026-12-25', HOJE)).toBe('Fazer na sexta');
  });

  test('riscos do mesmo título viram um aviso só', () => {
    const semanaPuxada = casos.slice(-4, -1).map(([risco]) => risco);
    const juntos = juntarRiscos(semanaPuxada, HOJE);
    expect(juntos).toHaveLength(1);
    expect(comum(juntos[0]?.frase)).toMatch(/seguidos\. Inferiores fica .* antes dele\.$/);
  });

  test('riscos aceitos no Plano', () => {
    expect(riscosAceitos([])).toBeNull();
    expect(comum(riscosAceitos([casos[0]![0], casos[3]![0]]))).toBe(
      'Você seguiu com: prazo curto para 21,1 km e poucas corridas para 15 km.',
    );
  });
});
