import { describe, expect, it } from '@jest/globals';

import { limitar, paraDate, paraTexto } from '../../../../apps/mobile/src/componentes/data';
import { juntarUnidades } from '../../../../apps/mobile/src/componentes/espacoInseparavel';

const NBSP = '\u00A0';

describe('juntarUnidades', () => {
  it.each([
    ['Leve 7 km', `Leve 7${NBSP}km`],
    ['cerca de 1 h 20 min', `cerca de 1${NBSP}h 20${NBSP}min`],
    ['Domingo, 14 mar 2027', `Domingo, 14${NBSP}mar 2027`],
    ['superiores 2 vezes e inferiores 1 vez', `superiores 2${NBSP}vezes e inferiores 1${NBSP}vez`],
  ])('%p não se separa na quebra de linha', (texto, esperado) => {
    expect(juntarUnidades(texto)).toBe(esperado);
  });

  it.each(['Semana 8 de 10, fase específica', '5 minutos', '3 meses', '2 marcas', '1 hábito'])(
    'deixa %p como está',
    (texto) => {
      expect(juntarUnidades(texto)).toBe(texto);
    },
  );
});

describe('datas do seletor', () => {
  it('vai e volta sem trocar o dia', () => {
    for (const data of ['2026-12-31', '2027-02-28', '2028-02-29', '2027-10-17']) {
      expect(paraTexto(paraDate(data))).toBe(data);
    }
  });

  it('segura a data entre o mínimo e o máximo', () => {
    expect(limitar('2027-01-01', '2027-02-01', '2027-03-01')).toBe('2027-02-01');
    expect(limitar('2027-05-01', '2027-02-01', '2027-03-01')).toBe('2027-03-01');
    expect(limitar('2027-02-10', '2027-02-01')).toBe('2027-02-10');
  });
});
