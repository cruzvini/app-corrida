import { describe, expect, test } from '@jest/globals';

import {
  diaFalado,
  distancia,
  falar,
  linhasNoDetalhe,
  linhasNoHoje,
  mudarTreinoFalado,
  respostaFalada,
  treinoInteiroFalado,
} from '../../../../apps/mobile/src/textos';
import { bloco, resumo, treino, trote } from './fabrica';

const HOJE = '2026-12-22';
const DE_1_A_2 = { de: 1, ate: 2 } as const;

describe('versão para leitor de tela', () => {
  test.each([
    ['8,5 km', '8,5 quilômetros'],
    ['1 km', '1 quilômetro'],
    ['1,5 km', '1,5 quilômetro'],
    ['0 de 23 km feitos', '0 de 23 quilômetros feitos'],
    ['6:45 a 7:35/km', '6 minutos e 45 a 7 minutos e 35 por quilômetro'],
    ['5:00/km', '5 minutos por quilômetro'],
    ['1:10/km', '1 minuto e 10 por quilômetro'],
    ['5 km em 28:00', '5 quilômetros em 28 minutos'],
    ['1:45:30', '1 hora, 45 minutos e 30 segundos'],
    ['cerca de 1 h 20 min', 'cerca de 1 hora e 20 minutos'],
    ['cerca de 1 h', 'cerca de 1 hora'],
    ['1 min 30', '1 minuto e 30 segundos'],
    ['3 × 800 m', '3 repetições de 800 metros'],
    ['1 × 1 km', '1 repetição de 1 quilômetro'],
    ['18 a 24 jan', '18 a 24 de janeiro'],
    ['ter, 22 dez', 'terça, 22 de dezembro'],
    ['Sáb, 26 dez', 'Sábado, 26 de dezembro'],
    ['domingo, 28 mar 2027', 'domingo, 28 de março de 2027'],
    ['Você mudou, hoje às 7:42', 'Você mudou, hoje às 7:42'],
    ['As próximas 4 semanas já estão no Plano.', 'As próximas 4 semanas já estão no Plano.'],
  ])('%p', (texto, falado) => {
    expect(falar(texto)).toBe(falado);
    expect(falar(texto.replaceAll(' ', '\u00A0'))).toBe(falado);
  });

  test('não sobra espaço inseparável', () => {
    expect(falar(distancia(5))).toBe('5 quilômetros');
  });

  const limiar = {
    tipo: 'limiar',
    blocos: [
      bloco({ papel: 'aquecimento', distanciaKm: 1.5, intensidade: 'bemLeve', zona: DE_1_A_2 }),
      bloco({
        papel: 'repeticoes',
        vezes: 3,
        distanciaKm: 1,
        intensidade: 'forte',
        zona: { de: 4, ate: 4 },
        pace: { rapido: 350, lento: 370 },
        recuperacao: { ...trote(0.25, 2), intensidade: 'bemLeve' },
      }),
    ],
  } as const;

  test('no detalhe, o bloco se lê na ordem nome, esforço, zona e pace', () => {
    expect(linhasNoDetalhe(limiar).map((linha) => linha.rotuloDeAcessibilidade)).toEqual([
      'Aquecimento 1,5 quilômetro. Bem leve, dá para cantar. Zona 1 ou 2',
      '3 repetições de 1 quilômetro. Forte, só palavras soltas. Zona 4. De 5 minutos e 50 a 6 minutos e 10 por quilômetro',
      'Trote de 250 metros entre elas. Bem leve, dá para cantar',
    ]);
  });

  test('no Hoje, lê-se o que está na tela', () => {
    expect(linhasNoHoje(limiar).map((linha) => linha.rotuloDeAcessibilidade)).toEqual([
      'Aquecimento 1,5 quilômetro. Bem leve',
      '3 repetições de 1 quilômetro. Forte, com trote de 250 metros entre elas. Zona 4. De 5 minutos e 50 a 6 minutos e 10 por quilômetro',
    ]);
  });

  test('o treino inteiro numa frase', () => {
    expect(treinoInteiroFalado(treino({ distanciaKm: 8.5, duracaoMin: 60 }))).toBe(
      'Leve, 8,5 quilômetros, cerca de 1 hora. Leve 5 quilômetros. Dá para conversar',
    );
    expect(treinoInteiroFalado(treino({ ...resumo('natacao'), blocos: [] }))).toBe('Natação');
  });

  test('dia da faixa: data, o que há, a medida, se é puxado e a situação', () => {
    const leve = { treino: resumo('leve', 5), situacao: 'previsto' } as const;
    expect(diaFalado(HOJE, [leve], HOJE)).toBe(
      'Hoje, terça, 22 de dezembro. Leve, 5 quilômetros. Previsto',
    );
    const limiarDeOntem = { treino: resumo('limiar', 7.5), situacao: 'pendente' } as const;
    expect(diaFalado('2026-12-21', [limiarDeOntem], HOJE)).toBe(
      'Segunda, 21 de dezembro. Limiar, 7,5 quilômetros, treino puxado. Sem resposta',
    );
    const objetivo = { treino: resumo('objetivo', 10), situacao: 'previsto' } as const;
    expect(diaFalado('2027-03-14', [objetivo], '2027-03-12')).toBe(
      'Domingo, 14 de março. Dia do objetivo, 10 quilômetros. Previsto',
    );
    expect(diaFalado('2026-12-23', [], HOJE)).toBe('Quarta, 23 de dezembro. Descanso');
  });

  test('dois treinos na faixa: cada um com a sua situação', () => {
    const leve = { treino: resumo('leve', 5), situacao: 'feito' } as const;
    const superiores = { treino: resumo('superiores'), situacao: 'naoFeito' } as const;
    expect(diaFalado('2026-12-20', [leve, superiores], HOJE)).toBe(
      'Domingo, 20 de dezembro. Leve, 5 quilômetros, feito. Superiores, não feito',
    );
  });

  test('ações dizem o treino e o dia', () => {
    const deOntem = treino({ data: '2026-12-21' });
    expect(respostaFalada('Fiz', deOntem, HOJE)).toBe('Fiz, leve 5 quilômetros de ontem');
    expect(mudarTreinoFalado(treino({ data: HOJE }), HOJE)).toBe(
      'Mudar treino, leve 5 quilômetros, hoje',
    );
  });
});
