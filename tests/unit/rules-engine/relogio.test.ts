// O relógio do aparelho não é confiável: a pessoa viaja, o ano vira e a data volta. Nada disso pode
// perder marcação nem refazer o plano (RN-34 e RN-39).
import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  lerEstado,
  marcarFeito,
  rotuloDaSemana,
  treinosDoDia,
  type Estado,
} from '@app-corrida/rules-engine';

import { comecar, em, noDia, PLANO_B, treinoEm, valor, viver } from './apoio';

const INICIO = '2026-12-22';
const RESPOSTAS = { ...PLANO_B, inicio: INICIO };

const feitos = ({ plano }: Estado) =>
  plano!.semanas.flatMap(({ treinos }) =>
    (treinos ?? []).filter(({ situacao }) => situacao === 'feito').map(({ data }) => data),
  );
const longoes = ({ plano }: Estado) => plano!.semanas.map(({ longaoKm }) => longaoKm);

describe('relógio do aparelho', () => {
  it('o plano atravessa o ano novo sem pular dia nem semana', () => {
    const noFimDoAno = viver(comecar(RESPOSTAS), INICIO, '2026-12-31');
    const noAnoNovo = abrirODia(noFimDoAno, em('2027-01-01'));

    expect(noDia(noAnoNovo, '2027-01-01')).toEqual(['leve 5']);
    expect(rotuloDaSemana(noAnoNovo.plano!, '2027-01-01')).toEqual(
      rotuloDaSemana(noAnoNovo.plano!, '2026-12-31'),
    );
    expect(noAnoNovo.mudancas).toEqual([]);
  });

  it('29 de fevereiro é um dia como os outros', () => {
    const inicio = '2028-02-21';
    const plano = { ...PLANO_B, inicio, dataDoObjetivo: '2028-04-16' };
    const estado = viver(comecar(plano, inicio), inicio, '2028-03-01');

    expect(feitos(estado)).toContain('2028-02-28');
    expect(rotuloDaSemana(estado.plano!, '2028-02-29')?.numero).toBe(2);
    expect(noDia(estado, '2028-03-01')).toEqual(['leve 5.5']);
  });

  it('viajar para o leste na virada da semana e voltar não perde marcação nem muda o plano', () => {
    const domingo = '2027-01-17';
    const segunda = '2027-01-18';
    const antes = viver(comecar(RESPOSTAS), INICIO, domingo);

    // No destino já é segunda: a semana vira, e o treino de lá é marcado.
    const la = abrirODia(antes, em(segunda));
    const marcadoLa = valor(marcarFeito(la, treinoEm(la, segunda).id, em(segunda)));

    // De volta, ainda é domingo.
    const deVolta = abrirODia(marcadoLa, em(domingo));
    expect(deVolta).toBe(marcadoLa);
    const longao = treinoEm(deVolta, domingo);
    const comLongao = valor(marcarFeito(deVolta, longao.id, em(domingo)));
    const naSegunda = abrirODia(comLongao, em(segunda));

    expect(feitos(naSegunda)).toEqual(expect.arrayContaining([domingo, segunda]));
    expect(longoes(naSegunda)).toEqual(longoes(antes));
    expect(naSegunda.mudancas).toEqual([]);
  });

  it('relógio que volta semanas não refaz nada, e o estado continua legível', () => {
    const hoje = viver(comecar(RESPOSTAS), INICIO, '2027-02-01');

    for (const dia of ['2027-01-20', '2026-12-25', '2026-11-01']) {
      expect(abrirODia(hoje, em(dia))).toBe(hoje);
    }
    expect(treinosDoDia(hoje, '2027-01-20')).not.toEqual([]);
    expect(lerEstado(JSON.stringify(hoje))).toEqual({ ok: true, valor: hoje });
  });
});
