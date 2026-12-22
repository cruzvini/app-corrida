// Leitura dos campos de número e de tempo (2-ux.md, S1, S2 e S5).
import { describe, expect, it } from '@jest/globals';

import {
  escreverNumero,
  escreverTempo,
  lerNumero,
  lerTempo,
  limparNumero,
  mostrarTempo,
} from '../../../../apps/mobile/src/componentes/entradaDeNumero';

describe('campo de número', () => {
  it.each([
    ['12,5', '12,5'],
    ['12.5', '12,5'],
    ['1.2.5', '1,25'],
    ['abc7km', '7'],
    ['007', '7'],
    [',5', '0,5'],
    ['5,', '5,'],
    ['21,0975', '21,09'],
    ['12345', '123'],
    ['', ''],
  ])('de %p fica %p', (digitado, esperado) => {
    expect(limparNumero(digitado)).toBe(esperado);
  });

  it('sem casas decimais, ignora o separador', () => {
    expect(limparNumero('3,4', 0)).toBe('3');
  });

  it('lê vírgula e ponto como a mesma coisa', () => {
    expect(lerNumero('12,5')).toBe(12.5);
    expect(lerNumero('12.5')).toBe(12.5);
    expect(lerNumero('0')).toBe(0);
    expect(lerNumero('')).toBeNull();
  });

  it('escreve com vírgula, sem zeros sobrando', () => {
    expect(escreverNumero(5.5)).toBe('5,5');
    expect(escreverNumero(21.1)).toBe('21,1');
    expect(escreverNumero(10)).toBe('10');
    expect(escreverNumero(null)).toBe('');
  });
});

describe('campo de tempo', () => {
  it('preenche da direita para a esquerda', () => {
    const passos = ['1', '14', '145', '1453', '14530'].map(mostrarTempo);
    expect(passos).toEqual(['0:01', '0:14', '1:45', '14:53', '1:45:30']);
    expect(mostrarTempo('2800')).toBe('28:00');
    expect(mostrarTempo('')).toBe('');
    expect(mostrarTempo('000')).toBe('');
  });

  it('apagar tira o último algarismo', () => {
    // O campo entrega "28:0" quando a pessoa apaga o fim de "28:00".
    expect(mostrarTempo('28:0')).toBe('2:80');
  });

  it('lê os segundos e recusa o que não é tempo', () => {
    expect(lerTempo('2800')).toBe(1680);
    expect(lerTempo('14530')).toBe(6330);
    expect(lerTempo('9000')).toBe(5400);
    expect(lerTempo('280')).toBeNull();
    expect(lerTempo('17500')).toBeNull();
    expect(lerTempo('')).toBeNull();
  });

  it('volta dos segundos para o campo', () => {
    expect(mostrarTempo(escreverTempo(1680))).toBe('28:00');
    expect(mostrarTempo(escreverTempo(6330))).toBe('1:45:30');
    expect(mostrarTempo(escreverTempo(3503.4))).toBe('58:23');
    expect(escreverTempo(null)).toBe('');
  });
});
