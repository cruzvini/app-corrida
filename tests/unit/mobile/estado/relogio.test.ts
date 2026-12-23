import { describe, expect, test } from '@jest/globals';

import { contextoDe, msAteAMeiaNoite } from '../../../../apps/mobile/src/estado/relogio';

describe('relógio do aparelho', () => {
  test('o dia é o do aparelho, mesmo perto da meia-noite', () => {
    expect(contextoDe(new Date(2026, 11, 31, 23, 59, 59)).hoje).toBe('2026-12-31');
    expect(contextoDe(new Date(2027, 0, 1, 0, 0, 0)).hoje).toBe('2027-01-01');
  });

  test('o instante traz a hora local e continua sendo o mesmo momento', () => {
    const data = new Date(2027, 0, 6, 7, 42, 10);
    const { agora } = contextoDe(data);
    expect(agora).toMatch(/^2027-01-06T07:42:10[+-]\d{2}:\d{2}$/);
    expect(new Date(agora).getTime()).toBe(data.getTime());
  });

  test('fuso com meia hora e fuso negativo', () => {
    const emFuso = (minutos: number) => {
      const data = new Date(2027, 0, 6, 7, 5, 9);
      data.getTimezoneOffset = () => -minutos;
      return contextoDe(data).agora;
    };
    expect(emFuso(-180)).toBe('2027-01-06T07:05:09-03:00');
    expect(emFuso(330)).toBe('2027-01-06T07:05:09+05:30');
    expect(emFuso(-150)).toBe('2027-01-06T07:05:09-02:30');
    expect(emFuso(0)).toBe('2027-01-06T07:05:09+00:00');
  });

  test('quanto falta para a meia-noite', () => {
    expect(msAteAMeiaNoite(new Date(2027, 0, 6, 23, 59, 58))).toBe(2000);
    expect(msAteAMeiaNoite(new Date(2027, 0, 6, 0, 0, 0))).toBeGreaterThan(0);
  });
});
