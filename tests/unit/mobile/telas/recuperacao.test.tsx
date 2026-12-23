// O plano novo depois de uma prova longa começa com semanas leves, e o app diz quantas e por quê
// (P-70, RN-15 e RN-41).
import type { Estado, RespostasParciais } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { comPlano, viver } from '../estado/apoio';
import { abrirApp, escrever, existe, textoDe, tocar, tocarEm } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const MARATONA: RespostasParciais = {
  objetivo: 'completar',
  distanciaKm: 42.2,
  nivel: 'intermediario',
  corridaMaisLongaKm: 12,
  idade: 34,
  corridasPorSemana: 4,
  atividades: {},
  inicio: '2027-01-04',
  dataDoObjetivo: '2027-06-13',
};

/** Segunda, no dia seguinte à maratona feita. */
const SEGUNDA = '2027-06-14T07:42:00';
const NOTA = 'As 3 primeiras semanas são só de treinos leves, para você se recuperar dos 42,2 km.';

let concluido: Estado;
beforeAll(async () => {
  concluido = viver(await comPlano(MARATONA, '2027-01-04'), '2027-01-04', '2027-06-13');
});

test('P-70 e CA-34: o plano novo depois da maratona começa leve, e cada tela diz isso', async () => {
  await abrirApp(SEGUNDA, { inicial: concluido });
  await tocar('plano-novo');
  await tocar('distanciaKm-10');
  await tocar('seguir');
  const datas = textoDe('passo-datas');
  expect(datas).toContain(NOTA);
  expect(datas).toMatch(/semanas cheias, 3 delas de recuperação, para subir/);
  await tocar('seguir');
  // A maior marcada não é a prova, e o primeiro longão é menor que ela.
  const corrida = textoDe('resposta-corrida');
  expect(corrida).toContain('sem contar o objetivo. Confira.');
  expect(corrida).toMatch(/O primeiro longão é de 12 km\./);
  await tocar('montar');
  expect(textoDe('tela-hoje')).toMatch(/Semana 1 de \d+, de recuperação/);
  expect(textoDe('tela-hoje')).not.toContain('Longão');
  await tocar('aba-plano');
  const plano = textoDe('tela-plano');
  expect(plano).toContain('Recuperar do último objetivo e voltar a correr mais aos poucos.');
  expect(plano).toMatch(/Semana 2, 21 a 27 jun \| 20 km, de recuperação/);
  // O plano da maratona continua à vista, com o objetivo dele.
  expect(textoDe('semanas-anteriores')).toContain('desde 4 jan');
  await tocar('semanas-anteriores');
  expect(textoDe('semanas-que-passaram')).toMatch(/^Completar 42,2 km \| 4 jan a 13 jun\./);
});

test('P-70: mudar o plano de novo dentro do prazo repete a nota em "O que muda" e na confirmação', async () => {
  await abrirApp(SEGUNDA, { inicial: concluido });
  await tocar('plano-novo');
  await tocar('distanciaKm-10');
  await tocar('seguir');
  await tocar('seguir');
  await tocar('montar');
  await tocar('aba-perfil');
  await tocar('perfil-mudar-o-plano');
  await tocar('resposta-semana-editar');
  await tocar('corridas-3');
  await tocarEm('Salvar');
  await tocar('ver-o-que-muda');
  expect(textoDe('tela-o-que-muda')).toContain(NOTA);
  await tocar('confirmar');
  expect(textoDe('confirmacao')).toMatch(/Pronto\. Plano novo: 10 km até .*\. As 3 primeiras/);
});

describe('S2', () => {
  test('P-70: número acima do teto do nível, e a nota do primeiro longão entra no lugar da ajuda', async () => {
    await abrirApp('2026-12-22T07:42:00');
    await tocar('objetivo-completar');
    await tocar('distanciaKm-10');
    await tocar('seguir');
    await tocar('nivel-avancado');
    await escrever('corrida-mais-longa', '15');
    expect(textoDe('passo-corrida')).toContain('É a base do plano. Se não correu, coloque 0.');
    await escrever('corrida-mais-longa', '30');
    expect(textoDe('passo-corrida')).toContain(
      'O primeiro longão é de 18 km. Correr 30 km uma vez não é o mesmo que correr 30 km toda semana.',
    );
    expect(textoDe('passo-corrida')).not.toContain('É a base do plano');
    expect(existe('nivel-avancado')).toBe(true);
  });
});
