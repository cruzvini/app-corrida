import { describe, expect, test } from '@jest/globals';

import {
  botoesDeInicio,
  contar,
  dataCompleta,
  dataComDiaCurto,
  dataCurta,
  diaEmFrase,
  diasDe,
  distancia,
  distanciaDeRepeticao,
  distanciaEstimada,
  duracaoEstimada,
  faixaDePace,
  intervalo,
  juntar,
  lista,
  minutos,
  minutosDoTrecho,
  noDia,
  numero,
  quando,
  semanasAte,
  somarDias,
  tempo,
} from '../../../../apps/mobile/src/textos';
import { comum, NB } from './fabrica';

const HOJE = '2026-12-22'; // terça

describe('números e medidas', () => {
  test.each([
    [5, '5 km'],
    [5.5, '5,5 km'],
    [21.1, '21,1 km'],
    [1.75, '1,75 km'],
    [0.1 + 0.2, '0,3 km'],
  ])('distância %p', (km, esperado) => {
    expect(comum(distancia(km))).toBe(esperado);
  });

  test('número e unidade não se separam na quebra de linha', () => {
    expect(distancia(5)).toBe(`5${NB}km`);
    expect(contar(2, 'vez', 'vezes')).toBe(`2${NB}vezes`);
    expect(dataCurta('2026-12-22', HOJE)).toBe(`22${NB}dez`);
  });

  test('repetição abaixo de 1 km vai em metros', () => {
    expect(comum(distanciaDeRepeticao(0.8))).toBe('800 m');
    expect(comum(distanciaDeRepeticao(0.25))).toBe('250 m');
    expect(comum(distanciaDeRepeticao(1))).toBe('1 km');
  });

  test('pace em faixa e, no ritmo da meta, um valor só', () => {
    expect(faixaDePace({ rapido: 405, lento: 455 })).toBe('6:45 a 7:35/km');
    expect(faixaDePace({ rapido: 341, lento: 341 })).toBe('5:41/km');
  });

  test('tempo de prova, com e sem hora', () => {
    expect(tempo(3410)).toBe('56:50');
    expect(tempo(6330)).toBe('1:45:30');
    expect(tempo(59.6)).toBe('1:00');
    expect(tempo(3605)).toBe('1:00:05');
  });

  test.each([
    [48, 'cerca de 50 min'],
    [78, 'cerca de 1 h 20 min'],
    [60, 'cerca de 1 h'],
    [1, 'cerca de 5 min'],
    [52.5, 'cerca de 55 min'],
  ])('duração estimada de %p min', (valor, esperado) => {
    expect(comum(duracaoEstimada(valor))).toBe(esperado);
  });

  test('corrida e caminhada: minutos inteiros, com 34,5 virando 35', () => {
    expect(comum(minutos(34))).toBe('34 min');
    expect(comum(minutos(34.5))).toBe('35 min');
    expect(comum(minutosDoTrecho(1.5))).toBe('1 min 30');
    expect(comum(distanciaEstimada(3.3))).toBe('cerca de 3,5 km');
  });

  test('singular e plural', () => {
    expect(comum(contar(1, 'corrida'))).toBe('1 corrida');
    expect(comum(contar(2, 'corrida'))).toBe('2 corridas');
    expect(comum(contar(0, 'corrida'))).toBe('0 corridas');
  });

  test('listas', () => {
    expect(lista([])).toBe('');
    expect(lista(['a'])).toBe('a');
    expect(lista(['a', 'b'])).toBe('a e b');
    expect(lista(['a', 'b', 'c'])).toBe('a, b e c');
    expect(juntar(['Um.', null, '', 'Dois'])).toBe('Um. Dois');
    expect(numero(38)).toBe('38');
  });
});

describe('datas', () => {
  test('o ano só aparece quando não é o de hoje', () => {
    expect(comum(dataCompleta('2026-12-22', HOJE))).toBe('terça, 22 dez');
    expect(comum(dataCompleta('2027-03-28', HOJE))).toBe('domingo, 28 mar 2027');
    expect(comum(dataComDiaCurto('2026-12-22', HOJE))).toBe('ter, 22 dez');
  });

  test.each([
    ['2026-12-22', 'hoje', 'hoje'],
    ['2026-12-21', 'ontem', 'ontem'],
    ['2026-12-23', 'amanhã', 'amanhã'],
    ['2026-12-25', 'sexta', 'na sexta'],
    ['2026-12-27', 'domingo', 'no domingo'],
    ['2026-12-28', 'segunda', 'na segunda'],
    ['2026-12-16', 'quarta', 'na quarta'],
    ['2026-12-15', 'terça, 15 dez', 'na terça, 15 dez'],
    ['2026-12-29', 'terça, 29 dez', 'na terça, 29 dez'],
    ['2027-01-06', 'quarta, 6 jan 2027', 'na quarta, 6 jan 2027'],
  ])('dia em frase de %p', (data, dia, comPreposicao) => {
    expect(comum(diaEmFrase(data, HOJE))).toBe(dia);
    expect(comum(noDia(data, HOJE))).toBe(comPreposicao);
  });

  test('intervalo da semana', () => {
    expect(comum(intervalo('2027-01-18', '2027-01-24'))).toBe('18 a 24 jan');
    expect(comum(intervalo('2026-12-28', '2027-01-03'))).toBe('28 dez a 3 jan');
    expect(comum(intervalo('2027-01-03', '2027-01-03'))).toBe('3 jan');
  });

  test('quando algo aconteceu usa a hora escrita no instante, sem converter fuso', () => {
    expect(comum(quando('2026-12-22T07:42:10-03:00', HOJE))).toBe('hoje às 7:42');
    expect(comum(quando('2026-12-21T23:05:00-03:00', HOJE))).toBe('ontem às 23:05');
    expect(comum(quando('2026-12-14T00:05:00+09:00', HOJE))).toBe('segunda, 14 dez às 0:05');
  });

  test('contas de calendário passam por fim de mês, de ano e ano bissexto', () => {
    expect(somarDias('2028-02-28', 1)).toBe('2028-02-29');
    expect(somarDias('2027-01-01', -1)).toBe('2026-12-31');
    expect(diasDe('2026-12-30', '2027-01-02')).toEqual([
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
    expect(diasDe('2027-01-02', '2027-01-01')).toEqual([]);
    expect(semanasAte('2027-01-06', '2027-03-14')).toBe(10);
  });

  test('botões de início: hoje, amanhã e os quatro dias seguintes', () => {
    expect(botoesDeInicio(HOJE).map(({ titulo, apoio }) => comum(`${titulo} ${apoio}`))).toEqual([
      'Hoje ter, 22 dez',
      'Amanhã qua, 23 dez',
      'Quinta 24 dez',
      'Sexta 25 dez',
      'Sábado 26 dez',
      'Domingo 27 dez',
    ]);
  });
});
