import { describe, expect, it } from '@jest/globals';

import {
  completarRespostas,
  lerDistancia,
  limitesDaData,
  limitesDoInicio,
  mudarRespostas,
  NIVEIS,
  somarDias,
  sugerirMeta,
  sugerirPrazo,
  validarResposta,
  validarSetup,
  type CampoDoSetup,
  type RespostasParciais,
} from '@app-corrida/rules-engine';

import { BASE, completas, HOJE, PLANO_A, PLANO_B } from './apoio';

const erroDe = (campo: CampoDoSetup, mudanca: RespostasParciais) =>
  validarResposta(campo, { ...BASE, ...mudanca }, HOJE)?.codigo ?? null;

describe('validação das respostas', () => {
  it('um setup vazio pede o que é obrigatório, na ordem dos passos', () => {
    expect(validarSetup({}, HOJE).map(({ campo, codigo }) => [campo, codigo])).toEqual([
      ['objetivo', 'obrigatorio'],
      ['distanciaKm', 'obrigatorio'],
      ['nivel', 'obrigatorio'],
      ['corridaMaisLongaKm', 'obrigatorio'],
      ['idade', 'obrigatorio'],
      ['corridasPorSemana', 'obrigatorio'],
      ['inicio', 'obrigatorio'],
    ]);
  });

  it('RN-02: as respostas completas só levam o que o objetivo e o nível usam', () => {
    const comSobras: RespostasParciais = {
      ...PLANO_B,
      objetivo: 'semObjetivo',
      nivel: 'naoPraticante',
      atividades: { natacao: 0, ciclismo: 2 },
    };
    expect(completas(comSobras)).toMatchObject({
      distanciaKm: null,
      dataDoObjetivo: null,
      tempoRecente: null,
      metaSegundos: null,
      corridaMaisLongaKm: null,
      atividades: { ciclismo: 2 },
    });
    expect(Object.keys(completas(comSobras).atividades)).toEqual(['ciclismo']);
  });

  it('RN-03: são quatro níveis, e outro valor não passa', () => {
    expect(NIVEIS).toEqual(['naoPraticante', 'iniciante', 'intermediario', 'avancado']);
    expect(erroDe('nivel', { nivel: 'elite' as never })).toBe('invalido');
  });

  it.each([
    [0, null],
    [100, null],
    [-1, 'foraDaFaixa'],
    [100.1, 'foraDaFaixa'],
    [NaN, 'invalido'],
  ])('RN-04: corrida mais longa de %p km dá %p', (corridaMaisLongaKm, erro) => {
    expect(erroDe('corridaMaisLongaKm', { corridaMaisLongaKm })).toBe(erro);
  });

  it('RN-04: quem não corre não informa a corrida mais longa', () => {
    expect(validarSetup(PLANO_A, PLANO_A.inicio!)).toEqual([]);
  });

  it.each([
    [9, 'foraDaFaixa'],
    [10, null],
    [100, null],
    [101, 'foraDaFaixa'],
    [34.5, 'invalido'],
  ])('RN-05: idade %p dá %p', (idade, erro) => {
    expect(erroDe('idade', { idade })).toBe(erro);
  });

  it('RN-06: de 1 a 7 corridas, de 0 a 7 vezes por atividade e no máximo 14 no total', () => {
    expect(erroDe('corridasPorSemana', { corridasPorSemana: 0 })).toBe('foraDaFaixa');
    expect(erroDe('corridasPorSemana', { corridasPorSemana: 8 })).toBe('foraDaFaixa');
    expect(erroDe('atividades', { atividades: { natacao: 8 } })).toBe('foraDaFaixa');
    expect(erroDe('atividades', { atividades: { tenis: 1 } as never })).toBe('invalido');
    expect(erroDe('atividades', { atividades: { natacao: 7, ciclismo: 3 } })).toBeNull();
    const cheia = { ...BASE, atividades: { natacao: 7, ciclismo: 5 } };
    expect(validarResposta('atividades', cheia, HOJE)).toEqual({
      campo: 'atividades',
      codigo: 'somaAcimaDoLimite',
      excesso: 2,
    });
  });

  it('RN-07: três objetivos; "Outro" não existe', () => {
    expect(erroDe('objetivo', { objetivo: 'outro' as never })).toBe('invalido');
    const semObjetivo: RespostasParciais = { ...BASE, objetivo: 'semObjetivo' };
    expect(validarResposta('distanciaKm', { ...semObjetivo, distanciaKm: 999 }, HOJE)).toBeNull();
  });

  it('RN-08: distância de 1 a 100 km e data do dia seguinte ao início até 52 semanas', () => {
    expect(erroDe('distanciaKm', { distanciaKm: 0.9 })).toBe('foraDaFaixa');
    expect(erroDe('distanciaKm', { distanciaKm: 100 })).toBeNull();
    expect(limitesDaData(HOJE)).toEqual({ min: '2027-01-07', max: '2028-01-05' });
    expect(erroDe('dataDoObjetivo', { dataDoObjetivo: HOJE })).toBe('antesDoInicio');
    expect(erroDe('dataDoObjetivo', { dataDoObjetivo: '2027-01-07' })).toBeNull();
    expect(erroDe('dataDoObjetivo', { dataDoObjetivo: '2028-01-05' })).toBeNull();
    expect(erroDe('dataDoObjetivo', { dataDoObjetivo: '2028-01-06' })).toBe('longeDemais');
    expect(erroDe('dataDoObjetivo', { dataDoObjetivo: '2027-02-31' })).toBe('invalido');
    // Sem início ainda, a conta parte de hoje.
    const semInicio = { ...BASE, inicio: undefined, dataDoObjetivo: HOJE } as RespostasParciais;
    expect(validarResposta('dataDoObjetivo', semInicio, HOJE)?.codigo).toBe('antesDoInicio');
  });

  it('RN-08: em "Melhorar o tempo" a data é obrigatória', () => {
    expect(erroDe('dataDoObjetivo', {})).toBeNull();
    expect(erroDe('dataDoObjetivo', { objetivo: 'melhorarTempo' })).toBe('obrigatorio');
  });

  it.each([
    [1.4, 600, 'foraDaFaixa'],
    [42.3, 9000, 'foraDaFaixa'],
    [5, 749, 'paceImpossivel'],
    [5, 750, null],
    [5, 4500, null],
    [5, 4501, 'paceImpossivel'],
    [5, 0, 'invalido'],
    [5, 1680.5, 'invalido'],
  ])('RN-10: tempo recente de %p km em %p s dá %p', (distanciaKm, segundos, erro) => {
    const tempoRecente = { distanciaKm, segundos };
    expect(erroDe('tempoRecente', { objetivo: 'melhorarTempo', tempoRecente })).toBe(erro);
  });

  it('RN-10: a meta impossível diz qual pace daria', () => {
    const meta = { ...PLANO_B, metaSegundos: 700 };
    expect(validarResposta('metaSegundos', meta, HOJE)).toEqual({
      campo: 'metaSegundos',
      codigo: 'paceImpossivel',
      paceSegKm: 70,
    });
    // Sem distância ainda, não há como conferir.
    expect(validarResposta('metaSegundos', { ...meta, distanciaKm: undefined }, HOJE)).toBeNull();
  });

  it('RN-11: início até 60 dias à frente; data que já passou vira hoje', () => {
    expect(limitesDoInicio(HOJE)).toEqual({ min: HOJE, max: '2027-03-07' });
    expect(erroDe('inicio', { inicio: '2027-03-07' })).toBeNull();
    expect(erroDe('inicio', { inicio: '2027-03-08' })).toBe('longeDemais');
    expect(erroDe('inicio', { inicio: 'hoje' })).toBe('invalido');
    expect(completas({ ...BASE, inicio: '2027-01-02' }, HOJE).inicio).toBe(HOJE);
  });

  it('CA-13: respostas com erro voltam com todos os erros, e nada é gerado', () => {
    const resultado = completarRespostas({ ...BASE, idade: 5, distanciaKm: 0 }, HOJE);
    expect(resultado).toEqual({
      ok: false,
      erro: [
        { campo: 'distanciaKm', codigo: 'foraDaFaixa' },
        { campo: 'idade', codigo: 'foraDaFaixa' },
      ],
    });
  });

  it.each([
    ['21,1', 21.1],
    ['21.1', 21.1],
    [' 5 ', 5],
    ['5,', 5],
    [',5', 0.5],
    ['21,15', null],
    ['', null],
    ['cinco', null],
    ['1e3', null],
  ])('RN-08: o texto %p é lido como %p', (texto, km) => {
    expect(lerDistancia(texto)).toBe(km);
  });
});

describe('prazo sugerido (RN-09)', () => {
  const NIVEL = {
    'Não praticante': { nivel: 'naoPraticante' },
    'Iniciante, 0': { nivel: 'iniciante', corridaMaisLongaKm: 0 },
    'Iniciante, 5 km': { nivel: 'iniciante', corridaMaisLongaKm: 5 },
    'Intermediário, 8 km': { nivel: 'intermediario', corridaMaisLongaKm: 8 },
    'Avançado, 12 km': { nivel: 'avancado', corridaMaisLongaKm: 12 },
  } as const;

  it.each([
    ['Não praticante', [9, 13, 25, 37, 44]],
    ['Iniciante, 0', [5, 9, 21, 33, 40]],
    ['Iniciante, 5 km', [4, 4, 13, 25, 33]],
    ['Intermediário, 8 km', [4, 4, 5, 17, 26]],
    ['Avançado, 12 km', [4, 4, 4, 9, 19]],
  ] as const)('RN-09: tabela de referência, %s', (nome, semanas) => {
    const sugeridas = [3, 5, 10, 21.1, 42.2].map(
      (distanciaKm) =>
        sugerirPrazo({ ...PLANO_A, ...NIVEL[nome], distanciaKm }, HOJE)!.semanasCheias,
    );
    expect(sugeridas).toEqual(semanas);
  });

  it('CA-03: Iniciante com 5 km e 10 km sem data tem 13 semanas cheias, até um domingo', () => {
    const respostas: RespostasParciais = {
      ...BASE,
      nivel: 'iniciante',
      corridaMaisLongaKm: 5,
      corridasPorSemana: 3,
    };
    expect(sugerirPrazo(respostas, HOJE)).toEqual({
      // Quarta: a primeira semana cheia começa em 11/01.
      data: '2027-04-11',
      semanasCheias: 13,
      semanasDeRecuperacao: 0,
      daCaminhada: false,
      aPartirDeKm: 5,
    });
    expect(completas(respostas)).toMatchObject({
      dataDoObjetivo: '2027-04-11',
      dataSugerida: true,
    });
  });

  it('RN-05: com 60 anos ou mais, a descarga vem antes e o prazo cresce', () => {
    const mais = { ...BASE, distanciaKm: 21.1, idade: 60 };
    expect(sugerirPrazo({ ...BASE, distanciaKm: 21.1 }, HOJE)!.semanasCheias).toBe(17);
    expect(sugerirPrazo(mais, HOJE)!.semanasCheias).toBeGreaterThan(17);
    expect(sugerirPrazo({ ...mais, idade: 17 }, HOJE)).toEqual(sugerirPrazo(mais, HOJE));
  });

  it('RN-22: com 1 ou 2 corridas, cada etapa dura 2 semanas', () => {
    const poucas = { ...PLANO_A, distanciaKm: 3, corridasPorSemana: 2 };
    expect(sugerirPrazo(poucas, HOJE)).toMatchObject({ semanasCheias: 18, daCaminhada: true });
  });

  it('P-12: não passa das 52 semanas da RN-08', () => {
    const longe = { ...PLANO_A, corridasPorSemana: 1, distanciaKm: 42.2, idade: 65 };
    const prazo = sugerirPrazo(longe, longe.inicio!)!;
    expect(prazo.semanasCheias).toBe(52);
    expect(prazo.data <= limitesDaData(longe.inicio!).max).toBe(true);
  });

  it('faltando uma resposta, não há sugestão', () => {
    expect(sugerirPrazo({ ...BASE, idade: undefined } as RespostasParciais, HOJE)).toBeNull();
    expect(sugerirPrazo({ ...BASE, corridaMaisLongaKm: 200 }, HOJE)).toBeNull();
  });
});

describe('meta sugerida (RN-10)', () => {
  it('RN-10: 5 km em 28:00 prevê 58:23 em 10 km e sugere 56:50 em 9 semanas (Plano B)', () => {
    expect(sugerirMeta(PLANO_B, HOJE)).toEqual({
      previstoSegundos: 58 * 60 + 23,
      metaSegundos: 56 * 60 + 50,
      menosPrecisa: false,
    });
    expect(completas(PLANO_B)).toMatchObject({ metaSegundos: 3410, metaSugerida: true });
  });

  it('RN-10: o ganho para no máximo do nível', () => {
    const longe = { ...PLANO_B, dataDoObjetivo: '2027-12-19' };
    const ganho = ({ nivel }: RespostasParciais) => {
      const { previstoSegundos, metaSegundos } = sugerirMeta({ ...longe, nivel }, HOJE)!;
      return 1 - metaSegundos! / previstoSegundos;
    };
    expect(ganho({ nivel: 'iniciante' })).toBeCloseTo(0.08, 2);
    expect(ganho({ nivel: 'intermediario' })).toBeCloseTo(0.06, 2);
    expect(ganho({ nivel: 'avancado' })).toBeCloseTo(0.04, 2);
  });

  it('RN-10: avisa quando o objetivo passa de 3 vezes a distância do tempo recente', () => {
    expect(sugerirMeta({ ...PLANO_B, distanciaKm: 15 }, HOJE)!.menosPrecisa).toBe(false);
    expect(sugerirMeta({ ...PLANO_B, distanciaKm: 15.1 }, HOJE)!.menosPrecisa).toBe(true);
  });

  it('RN-10: sem tempo recente não há meta', () => {
    const sem = mudarRespostas(PLANO_B, { tempoRecente: undefined });
    expect(sugerirMeta(sem, HOJE)).toBeNull();
    expect(completas(sem)).toMatchObject({ tempoRecente: null, metaSegundos: null });
    expect(sugerirMeta({ ...PLANO_B, dataDoObjetivo: HOJE }, HOJE)).toBeNull();
  });

  it('P-08: meta que daria um pace acima de 15:00/km não é sugerida', () => {
    const devagar = {
      ...PLANO_B,
      distanciaKm: 42.2,
      dataDoObjetivo: '2027-01-24',
      tempoRecente: { distanciaKm: 1.5, segundos: 1330 },
    };
    expect(sugerirMeta(devagar, HOJE)!.metaSegundos).toBeNull();
    expect(completas(devagar).metaSegundos).toBeNull();
  });
});

describe('mudar respostas (RN-12)', () => {
  it('RN-12: refaz a data sugerida e mantém a escolhida à mão', () => {
    const sugerida = { ...BASE, dataDoObjetivo: '2027-02-14', dataSugerida: true };
    expect(mudarRespostas(sugerida, { distanciaKm: 15 })).not.toHaveProperty('dataDoObjetivo');
    expect(mudarRespostas(sugerida, { atividades: { natacao: 1 } })).toMatchObject({
      dataDoObjetivo: '2027-02-14',
      dataSugerida: true,
    });
    const escolhida = { ...BASE, dataDoObjetivo: '2027-02-14' };
    expect(mudarRespostas(escolhida, { distanciaKm: 15 }).dataDoObjetivo).toBe('2027-02-14');
    // Escolher uma data tira a marca de sugestão.
    expect(mudarRespostas(sugerida, { dataDoObjetivo: '2027-02-21' })).toEqual({
      ...BASE,
      dataDoObjetivo: '2027-02-21',
    });
  });

  it('RN-12: refaz a meta sugerida; a escolhida só cai se a distância muda', () => {
    const sugerida = { ...PLANO_B, metaSegundos: 3410, metaSugerida: true };
    const outroTempo = { tempoRecente: { distanciaKm: 5, segundos: 1500 } };
    expect(mudarRespostas(sugerida, outroTempo)).not.toHaveProperty('metaSegundos');
    expect(mudarRespostas(sugerida, { idade: 40 }).metaSegundos).toBe(3410);
    const escolhida = { ...PLANO_B, metaSegundos: 3300 };
    expect(mudarRespostas(escolhida, outroTempo).metaSegundos).toBe(3300);
    expect(mudarRespostas(escolhida, { distanciaKm: 5 })).not.toHaveProperty('metaSegundos');
  });

  it('responder igual não refaz nada', () => {
    const sugerida = { ...BASE, dataDoObjetivo: '2027-02-14', dataSugerida: true };
    expect(mudarRespostas(sugerida, { distanciaKm: 10 })).toEqual(sugerida);
  });

  it('RN-12: mudar o início leva a data sugerida junto', () => {
    const antes = completas(BASE).dataDoObjetivo!;
    const depois = completas(mudarRespostas(BASE, { inicio: somarDias(HOJE, 7) }), HOJE);
    expect(depois.dataDoObjetivo).toBe(somarDias(antes, 7));
  });
});
