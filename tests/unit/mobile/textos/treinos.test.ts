import { describe, expect, test } from '@jest/globals';

import {
  apoioDaMedida,
  comoFazer,
  linhasDosBlocos,
  medidaDoTreino,
  nomeDoTreino,
  notaDeOnde,
  notaDoQueEra,
  previstoDaSemana,
  progressoDaSemana,
  resumoDaSemanaQueVem,
  rotuloEmTexto,
  tituloDaFase,
  tituloDasAnteriores,
  tituloDaSemana,
  treinoNaFrase,
} from '../../../../apps/mobile/src/textos';
import { bloco, comum, resumo, semana, treino, trote } from './fabrica';

const linhas = (...parametros: Parameters<typeof linhasDosBlocos>) =>
  linhasDosBlocos(...parametros).map(({ nome, valor }) => comum(`${nome} | ${valor}`));

describe('nome e medida do treino', () => {
  test('tipo e medida, em maiúscula no começo e minúscula no meio da frase', () => {
    expect(comum(nomeDoTreino(resumo('leve', 5)))).toBe('Leve 5 km');
    expect(comum(nomeDoTreino(resumo('corridaECaminhada', 3.3, 34)))).toBe(
      'Corrida e caminhada 34 min',
    );
    expect(nomeDoTreino(resumo('superiores'))).toBe('Superiores');
    expect(comum(treinoNaFrase(resumo('limiar', 8)))).toBe('limiar 8 km');
    expect(treinoNaFrase(resumo('iogaOuPilates'))).toBe('ioga ou pilates');
  });

  test('na corrida e caminhada, o tempo vai em destaque e a distância, estimada', () => {
    const caminhada = resumo('corridaECaminhada', 3.3, 34.5);
    expect(medidaDoTreino(caminhada)).toEqual({ numero: '35', unidade: 'min' });
    expect(comum(apoioDaMedida(caminhada))).toBe('cerca de 3,5 km');
    expect(medidaDoTreino(resumo('leve', 8.5, 60))).toEqual({ numero: '8,5', unidade: 'km' });
    expect(medidaDoTreino(resumo('natacao'))).toBeNull();
    expect(apoioDaMedida(resumo('natacao'))).toBeNull();
  });

  test('"Como fazer" muda no longão com final moderado e em outra atividade', () => {
    // P-201: todo longão tem mais de um bloco. O que conta é o esforço.
    const blocos = [bloco({ intensidade: 'bemLeve' }), bloco({})];
    expect(comoFazer({ tipo: 'longao', blocos })).toMatch(/^É o treino mais/);
    const final = [...blocos, bloco({ intensidade: 'moderado' })];
    expect(comoFazer({ tipo: 'longao', blocos: final })).toMatch(/^Vá devagar na parte leve/);
    expect(comoFazer({ tipo: 'ciclismo', blocos: [] })).toMatch(/^O plano só reserva o dia/);
  });
});

describe('linhas dos blocos', () => {
  const pace = { rapido: 405, lento: 455 };

  test('bloco único não repete a distância', () => {
    expect(linhas(treino())).toEqual(['Ritmo | Leve, dá para conversar']);
    expect(linhas({ tipo: 'leve', blocos: [bloco({ distanciaKm: 5, pace })] })).toEqual([
      'Ritmo | 6:45 a 7:35/km',
    ]);
  });

  test('progressivo, com e sem pace', () => {
    const partes = (comPace: boolean) =>
      (['leve', 'moderado', 'forte'] as const).map((intensidade, i) =>
        bloco({ intensidade, distanciaKm: 4 - i, pace: comPace ? pace : null }),
      );
    expect(linhas({ tipo: 'progressivo', blocos: partes(false) })).toEqual([
      'Leve 4 km | Dá para conversar',
      'Moderado 3 km | Frases curtas',
      'Forte 2 km | Só palavras soltas',
    ]);
    expect(linhas({ tipo: 'progressivo', blocos: partes(true) })[1]).toBe(
      'Moderado 3 km | 6:45 a 7:35/km',
    );
  });

  test('repetições viram quatro linhas', () => {
    const blocos = [
      bloco({ papel: 'aquecimento', distanciaKm: 2.8 }),
      bloco({
        papel: 'repeticoes',
        vezes: 3,
        distanciaKm: 0.8,
        intensidade: 'forte',
        recuperacao: trote(0.4, 2),
      }),
      bloco({ papel: 'desaquecimento', distanciaKm: 1 }),
    ];
    expect(linhas({ tipo: 'intervalado', blocos })).toEqual([
      'Aquecimento 2,8 km | Leve',
      '3 × 800 m | Forte',
      'Trote de 400 m entre as repetições | Leve',
      'Desaquecimento 1 km | Leve',
    ]);
  });

  test('uma repetição só não tem trote', () => {
    const blocos = [bloco({ papel: 'repeticoes', distanciaKm: 1, intensidade: 'moderado' })];
    expect(linhas({ tipo: 'ritmoDoObjetivo', blocos })).toEqual(['1 × 1 km | Moderado']);
  });

  test('corrida e caminhada alternada e seguida', () => {
    const caminhada = bloco({ papel: 'caminhada', duracaoMin: 5 });
    const alternada = bloco({
      papel: 'repeticoes',
      vezes: 7,
      duracaoMin: 1.5,
      recuperacao: { ...trote(0, 7), tipo: 'caminhada', distanciaKm: null, duracaoMin: 2 },
    });
    const tipo = 'corridaECaminhada';
    expect(linhas({ tipo, blocos: [caminhada, alternada, caminhada] })).toEqual([
      'Caminhada 5 min | ',
      'Corra 1 min 30, caminhe 2 min, 7 vezes | Leve',
      'Caminhada 5 min | ',
    ]);
    const seguida = [caminhada, bloco({ duracaoMin: 25 }), caminhada];
    expect(linhas({ tipo, blocos: seguida })[1]).toBe('Corrida 25 min | Leve');
  });

  test('objetivo com e sem meta', () => {
    const meta = bloco({ distanciaKm: 10, pace: { rapido: 341, lento: 341 } });
    expect(linhas({ tipo: 'objetivo', blocos: [meta] })).toEqual(['Ritmo da meta | 5:41/km']);
    const semMeta = bloco({ distanciaKm: 10, intensidade: 'moderado' });
    expect(linhas({ tipo: 'objetivo', blocos: [semMeta] })).toEqual([
      'Ritmo | Moderado, frases curtas',
    ]);
    // P-201: em "Completar", o pace é uma faixa de treino, e não meta.
    const comFaixa = { ...semMeta, pace: { rapido: 370, lento: 400 } };
    expect(linhas({ tipo: 'objetivo', blocos: [comFaixa] })).toEqual(['Ritmo | 6:10 a 6:40/km']);
  });
});

describe('treino que mudou', () => {
  const antes = { ...resumo('limiar', 8), data: '2027-01-06' };

  test('diz o que era e de onde veio, só quando mudou', () => {
    const virouLeve = treino({ antes, distanciaKm: 8 });
    expect(comum(notaDoQueEra(virouLeve))).toBe('Era limiar 8 km.');
    expect(notaDeOnde(virouLeve, '2027-01-06')).toBeNull();

    const mudouDeDia = treino({ ...antes, antes, data: '2027-01-08' });
    expect(notaDoQueEra(mudouDeDia)).toBeNull();
    expect(notaDeOnde(mudouDeDia, '2027-01-08')).toBe('Veio de quarta.');
    expect(notaDoQueEra(treino())).toBeNull();
    expect(notaDeOnde(treino(), '2027-01-06')).toBeNull();
  });
});

describe('semanas', () => {
  test.each([
    [{}, 10, 'Semana 3 de 10, fase de base'],
    [{ fase: 'construcao' }, 10, 'Semana 3 de 10, fase de construção'],
    [{ fase: 'especifica' }, 10, 'Semana 3 de 10, fase específica'],
    [{ fase: 'polimento', tipo: 'polimento' }, 10, 'Semana 3 de 10, polimento'],
    [{ numero: 5, tipo: 'descarga' }, 10, 'Semana 5 de 10, de recuperação'],
    [{ numero: 1, tipo: 'recuperacao' }, 7, 'Semana 1 de 7, de recuperação'],
    [{ numero: 10, tipo: 'objetivo', fase: 'polimento' }, 10, 'Semana 10 de 10, a do objetivo'],
    [{ fase: null }, null, 'Semana 3'],
    [{ numero: 4, tipo: 'descarga', fase: null }, null, 'Semana 4, de recuperação'],
  ] as const)('rótulo %#', (mudancas, total, esperado) => {
    expect(comum(rotuloEmTexto({ ...semana(mudancas), total }))).toBe(esperado);
  });

  test('fases com uma, duas e várias semanas', () => {
    expect(comum(tituloDaFase('base', 1, 4).titulo)).toBe('Base, semanas 1 a 4');
    expect(comum(tituloDaFase('especifica', 8, 9).titulo)).toBe('Específica, semanas 8 e 9');
    expect(tituloDaFase('polimento', 10, 10)).toEqual({
      titulo: 'Polimento, semana\u00A010',
      apoio: 'Descansar para chegar bem.',
    });
    // P-70: a base que começa com recuperação diz isso.
    expect(tituloDaFase('base', 1, 4, true).apoio).toBe(
      'Recuperar do último objetivo e voltar a correr mais aos poucos.',
    );
    expect(comum(tituloDasAnteriores(1, 3))).toBe('Semanas anteriores, 1 a 3');
    expect(tituloDasAnteriores(1, 1)).toBe('Semana anterior, 1');
  });

  test('lista do plano inteiro', () => {
    const conta = {
      previstoKm: 27.5,
      feitoKm: 18,
      corridas: 4,
      corridasFeitas: 2,
      porTempo: false,
    };
    expect(comum(tituloDaSemana(semana(), 'atual'))).toBe('Semana 3, 18 a 24 jan, esta semana');
    expect(comum(tituloDaSemana(semana(), 'futura'))).toBe('Semana 3, 18 a 24 jan');
    expect(comum(progressoDaSemana(conta))).toBe('18 de 27,5 km feitos');
    expect(comum(progressoDaSemana({ ...conta, corridas: 3, porTempo: true }))).toBe(
      '2 de 3 treinos feitos',
    );
    expect(
      comum(progressoDaSemana({ ...conta, corridas: 1, corridasFeitas: 0, porTempo: true })),
    ).toBe('0 de 1 treino feito');
    expect(comum(previstoDaSemana(semana({ longaoKm: 9.5 }), conta, null))).toBe(
      '27,5 km, longão de 9,5 km',
    );
    expect(comum(previstoDaSemana(semana({ tipo: 'descarga' }), conta, null))).toBe(
      '27,5 km, longão de 8,5 km, de recuperação',
    );
    expect(comum(previstoDaSemana(semana({ tipo: 'objetivo', longaoKm: null }), conta, null))).toBe(
      '27,5 km, contando o objetivo',
    );
    const leves = semana({ tipo: 'recuperacao', longaoKm: null });
    expect(comum(previstoDaSemana(leves, { ...conta, previstoKm: 20 }, null))).toBe(
      '20 km, de recuperação',
    );
    const de38 = { minutos: 38, objetivoKm: null };
    expect(comum(previstoDaSemana(semana(), { ...conta, corridas: 3 }, de38))).toBe(
      '3 treinos de 38 min',
    );
    expect(comum(resumoDaSemanaQueVem(semana(), conta, null))).toBe(
      '18 a 24 jan. 4 corridas, 27,5 km.',
    );
    expect(comum(resumoDaSemanaQueVem(semana({ tipo: 'objetivo' }), conta, null))).toBe(
      '18 a 24 jan. 4 corridas, 27,5 km, contando o objetivo.',
    );
    const de34 = { minutos: 34.5, objetivoKm: null };
    expect(comum(resumoDaSemanaQueVem(semana(), { ...conta, corridas: 3 }, de34))).toBe(
      '18 a 24 jan. 3 treinos de 35 min.',
    );
  });

  test('P-80: na corrida e caminhada, o objetivo é contado à parte', () => {
    const doObjetivo = semana({ tipo: 'objetivo', etapa: 2 });
    const previsto = (corridas: number, minutos: number | null) =>
      comum(previstoDaSemana(doObjetivo, { previstoKm: 4, corridas }, { minutos, objetivoKm: 1 }));
    expect(previsto(2, 34)).toBe('1 treino de 34 min e o objetivo de 1 km');
    expect(previsto(3, 34)).toBe('2 treinos de 34 min e o objetivo de 1 km');
    expect(previsto(1, null)).toBe('Só o objetivo, de 1 km');
    expect(
      comum(
        resumoDaSemanaQueVem(
          doObjetivo,
          { previstoKm: 4, corridas: 2 },
          { minutos: 34, objetivoKm: 1 },
        ),
      ),
    ).toBe('18 a 24 jan. 1 treino de 34 min e o objetivo de 1 km.');
  });
});
