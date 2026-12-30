import type { Bloco, Treino, Zona } from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  apoioDaMedida,
  comoFazer,
  esforcoDoDia,
  explicacaoDaZona,
  linhasNoDetalhe,
  linhasNoHoje,
  medidaDoTreino,
  nomeDoTreino,
  notaDeOnde,
  notaDoQueEra,
  previstoDaSemana,
  progressoDaSemana,
  resumoDaSemanaQueVem,
  ritmoDoDia,
  rotuloEmTexto,
  textoDoRelogio,
  tituloDaFase,
  tituloDasAnteriores,
  tituloDaSemana,
  treinoNaFrase,
} from '../../../../apps/mobile/src/textos';
import { bloco, comum, resumo, semana, treino, trote } from './fabrica';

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
    const zona = { de: 2, ate: 2 } as const;
    const blocos = [bloco({ intensidade: 'bemLeve', zona }), bloco({ zona })];
    expect(comoFazer({ tipo: 'longao', blocos })).toMatch(/^É o treino mais/);
    const final = [...blocos, bloco({ intensidade: 'moderado', zona })];
    expect(comoFazer({ tipo: 'longao', blocos: final })).toMatch(/^Vá devagar na parte leve/);
    expect(comoFazer({ tipo: 'ciclismo', blocos: [] })).toMatch(/^O plano só reserva o dia/);
    // UX-24: os blocos antigos desmentiriam o texto.
    expect(comoFazer({ tipo: 'intervalado', blocos: [bloco({ zona: null })] })).toBeNull();
  });
});

const Z = (de: Zona['de'], ate: Zona['ate'] = de): Zona => ({ de, ate });
const LEVE = { rapido: 405, lento: 455 };
const FORTE = { rapido: 350, lento: 370 };
const BEM_LEVE = { rapido: 440, lento: 490 };

/** O mesmo treino com e sem tempo recente. */
const comESem = (blocos: readonly Bloco[]) => ({
  com: blocos,
  sem: blocos.map((atual) => ({
    ...atual,
    pace: null,
    recuperacao: atual.recuperacao && { ...atual.recuperacao, pace: null },
  })),
});
const ponta = (papel: 'aquecimento' | 'desaquecimento', distanciaKm: number) =>
  bloco({ papel, distanciaKm, intensidade: 'bemLeve', zona: Z(1, 2), pace: BEM_LEVE });

const LIMIAR = comESem([
  ponta('aquecimento', 1.5),
  bloco({ distanciaKm: 1.5, zona: Z(2), pace: LEVE }),
  bloco({
    papel: 'repeticoes',
    vezes: 3,
    distanciaKm: 1,
    intensidade: 'forte',
    zona: Z(4),
    pace: FORTE,
    recuperacao: { ...trote(0.25, 2), intensidade: 'bemLeve', pace: BEM_LEVE },
  }),
  ponta('desaquecimento', 1),
]);
const caminhada = bloco({
  papel: 'caminhada',
  duracaoMin: 5,
  intensidade: 'bemLeve',
  zona: Z(1),
});
const ALTERNADA = [
  caminhada,
  bloco({
    papel: 'repeticoes',
    vezes: 8,
    duracaoMin: 1,
    zona: Z(2),
    recuperacao: {
      ...trote(0, 8),
      tipo: 'caminhada',
      distanciaKm: null,
      duracaoMin: 2,
      zona: Z(1),
    },
  }),
  caminhada,
];

describe('linhas dos blocos no Hoje (ADR 0250)', () => {
  const linhas = (tipo: Treino['tipo'], blocos: readonly Bloco[]) =>
    linhasNoHoje({ tipo, blocos }).map(({ nome, valor, zona, apoio, tipoDoValor }) =>
      comum([nome, valor, zona, apoio, tipoDoValor].map((parte) => parte ?? '-').join(' | ')),
    );

  test('com pace: a zona só onde há ritmo a segurar, e o trote na segunda linha', () => {
    expect(linhas('limiar', LIMIAR.com)).toEqual([
      'Aquecimento 1,5 km | Bem leve | - | - | apagado',
      'Leve 1,5 km | 6:45 a 7:35/km | zona 2 | - | pace',
      '3 × 1 km | 5:50 a 6:10/km | zona 4 | Forte, com trote de 250 m entre elas | pace',
      'Desaquecimento 1 km | Bem leve | - | - | apagado',
    ]);
  });

  test('sem pace: a palavra no lugar dele', () => {
    expect(linhas('limiar', LIMIAR.sem).slice(1, 3)).toEqual([
      'Leve 1,5 km | Dá para conversar | zona 2 | - | palavra',
      '3 × 1 km | Só palavras soltas | zona 4 | Forte, com trote de 250 m entre elas | palavra',
    ]);
    const intervalado = bloco({
      papel: 'repeticoes',
      vezes: 3,
      distanciaKm: 0.8,
      intensidade: 'muitoForte',
      zona: Z(5),
      recuperacao: trote(0.4, 2),
    });
    expect(linhas('intervalado', [intervalado])).toEqual([
      '3 × 800 m | Sem conversa | zona 5 | Muito forte, com trote de 400 m entre elas | palavra',
    ]);
    const uma = bloco({ papel: 'repeticoes', distanciaKm: 1, intensidade: 'forte', zona: Z(4) });
    expect(linhas('ritmoDoObjetivo', [uma])).toEqual([
      '1 × 1 km | Só palavras soltas | zona 4 | Forte | palavra',
    ]);
  });

  test('corrida e caminhada alternada e corrida contínua', () => {
    expect(linhas('corridaECaminhada', ALTERNADA)).toEqual([
      'Caminhada 5 min | - | - | - | -',
      'Corra 1 min, caminhe 2 min, 8 vezes | - | - | Correndo: leve, dá para conversar, zona 2 | -',
      'Caminhada 5 min | - | - | - | -',
    ]);
    const continua = [caminhada, bloco({ duracaoMin: 25, zona: Z(2) }), caminhada];
    expect(linhas('corridaECaminhada', continua)[1]).toBe(
      'Corrida 25 min | Dá para conversar | zona 2 | - | palavra',
    );
  });

  test('dia do objetivo: a meta ou o ritmo, e o esforço com a zona', () => {
    const oDia = { distanciaKm: 10, intensidade: 'moderado', zona: Z(3) } as const;
    const semPace = [bloco(oDia)];
    expect(ritmoDoDia({ blocos: semPace })).toBeNull();
    expect(esforcoDoDia({ blocos: semPace }).replaceAll('\u00A0', ' ')).toBe(
      'Moderado, frases curtas, zona 3',
    );
    const comFaixa = [bloco({ ...oDia, pace: { rapido: 370, lento: 400 } })];
    expect(ritmoDoDia({ blocos: comFaixa })).toBe('Ritmo de 6:10 a 6:40/km');
    expect(esforcoDoDia({ blocos: [] })).toBe('');
  });
});

describe('linhas dos blocos no detalhe', () => {
  const linhas = (tipo: Treino['tipo'], blocos: readonly Bloco[]) =>
    linhasNoDetalhe({ tipo, blocos }).map(({ nome, pace, apoio }) =>
      comum(`${nome} | ${pace ?? '-'} | ${apoio}`),
    );

  test('UX-22: esforço e zona em todo bloco, com o pace; o trote, sem zona', () => {
    expect(linhas('limiar', LIMIAR.com)).toEqual([
      'Aquecimento 1,5 km | 7:20 a 8:10/km | Bem leve, dá para cantar, zona 1 ou 2',
      'Leve 1,5 km | 6:45 a 7:35/km | Dá para conversar, zona 2',
      '3 × 1 km | 5:50 a 6:10/km | Forte, só palavras soltas, zona 4',
      'Trote de 250 m entre elas | 7:20 a 8:10/km | Bem leve, dá para cantar',
      'Desaquecimento 1 km | 7:20 a 8:10/km | Bem leve, dá para cantar, zona 1 ou 2',
    ]);
    expect(linhas('limiar', LIMIAR.sem).every((texto) => texto.includes(' | - | '))).toBe(true);
  });

  test('corrida e caminhada: a caminhada só tem a zona', () => {
    expect(linhas('corridaECaminhada', ALTERNADA)).toEqual([
      'Caminhada 5 min | - | Zona 1',
      'Corra 1 min, caminhe 2 min, 8 vezes | - | Correndo: leve, dá para conversar, zona 2. Caminhando: zona 1.',
      'Caminhada 5 min | - | Zona 1',
    ]);
    const continua = [caminhada, bloco({ duracaoMin: 25, zona: Z(2) }), caminhada];
    expect(linhas('corridaECaminhada', continua)[1]).toBe(
      'Corrida 25 min | - | Leve, dá para conversar, zona 2',
    );
  });

  test('P-201: objetivo com e sem meta', () => {
    const oDia = { distanciaKm: 10, intensidade: 'forte', zona: Z(4) } as const;
    const meta = bloco({ ...oDia, pace: { rapido: 341, lento: 341 } });
    expect(linhas('objetivo', [meta])).toEqual([
      'Ritmo da meta | 5:41/km | Forte, só palavras soltas, zona 4',
    ]);
    expect(linhasNoDetalhe({ tipo: 'objetivo', blocos: [meta] })[0]?.rotuloDeAcessibilidade).toBe(
      'Ritmo da meta. Forte, só palavras soltas. Zona 4. 5 minutos e 41 por quilômetro',
    );
    // Em "Completar", o pace é uma faixa de treino, e não meta.
    const comFaixa = bloco({ ...oDia, pace: { rapido: 370, lento: 400 } });
    expect(linhas('objetivo', [comFaixa])[0]).toMatch(/^Ritmo \| 6:10 a 6:40\/km/);
    expect(linhas('objetivo', [bloco(oDia)])[0]).toMatch(/^Ritmo \| - \| Forte/);
  });

  test('RN-69: treino de antes da atualização mostra o que está salvo, sem zona', () => {
    const antigo = [
      bloco({ papel: 'aquecimento', distanciaKm: 2.5 }),
      bloco({ papel: 'repeticoes', vezes: 3, distanciaKm: 1, recuperacao: trote(0.25, 2) }),
      bloco({ papel: 'desaquecimento', distanciaKm: 1 }),
    ];
    expect(linhas('limiar', antigo)).toEqual([
      'Aquecimento 2,5 km | - | Leve, dá para conversar',
      '3 × 1 km | - | Leve, dá para conversar',
      'Trote de 250 m entre elas | - | Leve, dá para conversar',
      'Desaquecimento 1 km | - | Leve, dá para conversar',
    ]);
    expect(explicacaoDaZona({ blocos: antigo })).toBeNull();
    const alternadoAntigo = ALTERNADA.map((atual) => ({
      ...atual,
      zona: null,
      recuperacao: atual.recuperacao && { ...atual.recuperacao, zona: null },
    }));
    expect(linhas('corridaECaminhada', alternadoAntigo)).toEqual([
      'Caminhada 5 min | - | ',
      'Corra 1 min, caminhe 2 min, 8 vezes | - | Correndo: leve, dá para conversar.',
      'Caminhada 5 min | - | ',
    ]);
  });

  test('a zona é explicada numa frase que só fala de pace se houver', () => {
    expect(explicacaoDaZona({ blocos: LIMIAR.com })).toMatch(/mesmo em outra zona ou pace\.$/);
    expect(explicacaoDaZona({ blocos: LIMIAR.sem })).toBe(
      'Zona é a faixa da frequência cardíaca, de 1 a 5, que o relógio mostra. Sem relógio ou na dúvida, siga as palavras: se dá para conversar, está leve, mesmo em outra zona.',
    );
  });
});

describe('Apple Watch', () => {
  const nenhum = { zona: false, pace: false };
  const texto = (alertas: typeof nenhum, mudou = false) =>
    textoDoRelogio(resumo('limiar', 7.5), alertas, mudou);

  test('diz antes do toque para quem é, o que escolher e que alerta vai', () => {
    expect(texto({ zona: true, pace: true })).toEqual({
      mudou: null,
      texto:
        'Precisa de um Apple Watch pareado com este iPhone. Ao compartilhar, escolha o app Exercício. A cópia leva alerta de zona e de pace e não muda sozinha: se o treino mudar no plano, compartilhe de novo.',
      rotuloDoBotao: 'Compartilhar com o Apple Watch, limiar, 7,5 quilômetros',
    });
    expect(texto({ zona: true, pace: false }).texto).toContain('alerta de zona e não muda');
    expect(texto({ zona: false, pace: true }).texto).toContain('alerta de pace e não muda');
    expect(texto(nenhum).texto).toMatch(/Exercício\. A cópia não muda sozinha: se o treino/);
  });

  test('UX-27: treino que mudou começa por isso', () => {
    expect(texto({ zona: true, pace: false }, true)).toMatchObject({
      mudou: 'Este treino mudou no plano.',
      texto:
        'Se você compartilhou antes disso, compartilhe de novo: aquela cópia não muda. Precisa de um Apple Watch pareado com este iPhone. Ao compartilhar, escolha o app Exercício. A cópia leva alerta de zona.',
    });
    expect(texto(nenhum, true).texto).toMatch(/escolha o app Exercício\.$/);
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
    expect(comum(previstoDaSemana(semana(), conta, null, 9.5))).toBe('27,5 km, longão de 9,5 km');
    expect(comum(previstoDaSemana(semana({ tipo: 'descarga' }), conta, null, 8.5))).toBe(
      '27,5 km, longão de 8,5 km, de recuperação',
    );
    expect(comum(previstoDaSemana(semana({ tipo: 'objetivo' }), conta, null, null))).toBe(
      '27,5 km, contando o objetivo',
    );
    // Longão que mudou de semana: só o volume (UX-96).
    expect(comum(previstoDaSemana(semana(), conta, null, null))).toBe('27,5 km');
    const leves = semana({ tipo: 'recuperacao' });
    expect(comum(previstoDaSemana(leves, { ...conta, previstoKm: 20 }, null, null))).toBe(
      '20 km, de recuperação',
    );
    const de38 = { minutos: 38, objetivoKm: null };
    expect(comum(previstoDaSemana(semana(), { ...conta, corridas: 3 }, de38, null))).toBe(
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
      comum(
        previstoDaSemana(doObjetivo, { previstoKm: 4, corridas }, { minutos, objetivoKm: 1 }, null),
      );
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
