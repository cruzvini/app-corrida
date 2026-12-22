import { describe, expect, it } from '@jest/globals';

import {
  dataValida,
  diaDaSemana,
  diasDe,
  diasEntre,
  domingoDe,
  identificar,
  segundaDe,
  somarDias,
} from '@app-corrida/rules-engine';

describe('datas sem fuso', () => {
  it('soma dias atravessando mês, ano e ano bissexto', () => {
    expect(somarDias('2026-12-31', 1)).toBe('2027-01-01');
    expect(somarDias('2028-02-28', 1)).toBe('2028-02-29');
    expect(somarDias('2027-03-01', -1)).toBe('2027-02-28');
  });

  it('conta dias iguais mesmo onde o relógio mudaria com o horário de verão', () => {
    expect(diasEntre('2027-03-13', '2027-03-15')).toBe(2);
    expect(diasEntre('2027-10-30', '2027-11-01')).toBe(2);
    expect(diasEntre('2027-01-10', '2027-01-03')).toBe(-7);
  });

  it('sabe o dia da semana e o começo e o fim dela', () => {
    expect(diaDaSemana('2027-01-04')).toBe(1);
    expect(diaDaSemana('2027-01-10')).toBe(7);
    expect(diaDaSemana('1969-12-31')).toBe(3);
    expect(segundaDe('2027-01-10')).toBe('2027-01-04');
    expect(domingoDe('2027-01-04')).toBe('2027-01-10');
    expect(diasDe('2027-01-04', '2027-01-06')).toEqual(['2027-01-04', '2027-01-05', '2027-01-06']);
    expect(diasDe('2027-01-04', '2027-01-01')).toEqual([]);
  });

  it.each(['2027-02-30', '2027-13-01', '27-01-01', '0999-01-01', '2027-1-1', '', null, 5])(
    'recusa %p, que não é uma data',
    (valor) => expect(dataValida(valor)).toBe(false),
  );

  it('aceita uma data que existe', () => expect(dataValida('2028-02-29')).toBe(true));
});

it('o pacote responde ao teste de fumaça do app (ADR 0134)', () => {
  expect(identificar()).toBe('@app-corrida/rules-engine');
});
