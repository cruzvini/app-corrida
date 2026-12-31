// RN-116: o longão escrito é o que está na semana (P-141).
import { describe, expect, it } from '@jest/globals';

import {
  longaoDaSemana,
  opcoesDeDia,
  semanaDoDia,
  volumeDaSemana,
  type DataISO,
  type Estado,
  type RespostasParciais,
} from '@app-corrida/rules-engine';

import { BASE, comecar, em, mudar, treinoEm, viver } from './apoio';

const SEGUNDA = '2027-01-04';
const DOMINGO = '2027-01-10';
const de = (mudanca: RespostasParciais = {}) =>
  comecar({ ...BASE, inicio: SEGUNDA, dataDoObjetivo: '2027-03-28', ...mudanca });
const escrito = ({ plano }: Estado, dia: DataISO) =>
  longaoDaSemana(plano!, semanaDoDia(plano!, dia)!);
const previsto = ({ plano }: Estado, dia: DataISO) =>
  volumeDaSemana(semanaDoDia(plano!, dia)!).previstoKm;

describe('longão da semana (RN-116)', () => {
  it('sem mudança, com e sem os dias, é o previsto', () => {
    const estado = de();
    for (const semana of estado.plano!.semanas) {
      expect(longaoDaSemana(estado.plano!, semana)).toBe(semana.longaoKm);
    }
    expect(estado.plano!.semanas[4]!.treinos).toBeNull();
  });

  it('CA-153: na semana mais leve, o longão de 8 km é escrito com 5,5', () => {
    const estado = mudar(de(), { tipo: 'semanaMaisLeve' }, SEGUNDA);
    expect(semanaDoDia(estado.plano!, SEGUNDA)!.longaoKm).toBe(8);
    expect(escrito(estado, SEGUNDA)).toBe(5.5);
  });

  it('CA-154: longão que saiu da semana não é citado; o feito continua', () => {
    const estado = de();
    const { id } = treinoEm(estado, DOMINGO, 'longao');
    const semEle = mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, SEGUNDA);
    expect(escrito(semEle, SEGUNDA)).toBeNull();
    // O volume continua contando o que foi tirado, como antes desta entrega.
    expect(previsto(semEle, SEGUNDA)).toBe(previsto(estado, SEGUNDA));
    expect(escrito(viver(estado, SEGUNDA, '2027-01-11'), SEGUNDA)).toBe(8);
  });

  it('CA-154 e CA-155: o longão que muda de semana deixa uma sem ele e a outra com o maior', () => {
    // No domingo, o longão passa para a semana que vem, que já tem o dela, de 8,5 km.
    const domingo = viver(de(), SEGUNDA, DOMINGO);
    const { id } = treinoEm(domingo, DOMINGO, 'longao');
    const [opcao] = opcoesDeDia(domingo, id, em(DOMINGO)).filter(({ recusa }) => !recusa);
    const mudado = mudar(domingo, { tipo: 'mover', treinoId: id, para: opcao!.data }, DOMINGO);
    expect(opcao!.data > DOMINGO).toBe(true);
    expect(escrito(mudado, DOMINGO)).toBeNull();
    const longoes = semanaDoDia(mudado.plano!, opcao!.data)!.treinos!.filter(
      ({ tipo }) => tipo === 'longao',
    );
    expect(longoes).toHaveLength(2);
    expect(escrito(mudado, opcao!.data)).toBe(
      Math.max(...longoes.map(({ distanciaKm }) => distanciaKm!)),
    );
  });

  it('CA-155: com 1 corrida por semana, é a distância atual dela', () => {
    const estado = de({ corridasPorSemana: 1 });
    expect(escrito(estado, SEGUNDA)).toBe(8);
    const leve = mudar(estado, { tipo: 'semanaMaisLeve' }, SEGUNDA);
    expect(escrito(leve, SEGUNDA)).toBe(5.5);
    const { id } = treinoEm(estado, SEGUNDA, 'leve');
    const sem = mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, SEGUNDA);
    expect(escrito(sem, SEGUNDA)).toBeNull();
  });

  it('recuperação, objetivo e corrida e caminhada não têm longão, nem com 1 corrida por semana', () => {
    const historico = {
      ...{ maiorCorridaKm: 8, etapa: null },
      objetivo: { data: '2027-01-03', distanciaKm: 10 },
    };
    expect(escrito(de({ corridasPorSemana: 1, historico }), SEGUNDA)).toBeNull();
    const curto = de({ dataDoObjetivo: '2027-01-17' });
    expect(escrito(curto, '2027-01-17')).toBeNull();
    expect(escrito(de({ nivel: 'iniciante', corridaMaisLongaKm: 1 }), SEGUNDA)).toBeNull();
  });
});
