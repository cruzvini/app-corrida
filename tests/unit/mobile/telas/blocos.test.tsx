// Blocos, zonas e raias nas telas (CA-50 a CA-52, CA-56, CA-58, CA-64 e UX-21 a UX-24).
import * as motor from '@app-corrida/rules-engine';
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import {
  comPlano,
  contexto,
  corridaDe,
  PLANO_A,
  PLANO_B,
  sem,
  treinosDe,
  viver,
} from '../estado/apoio';
import { abrirApp, existe, screen, textoDe, tocar, tocarEm } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const gravado = (nome: string) =>
  jest
    .requireActual<{ readFileSync: (arquivo: string, texto: 'utf8') => string }>('fs')
    .readFileSync(`./tests/unit/rules-engine/dados/estado-v1-${nome}.txt`, 'utf8');
const as7 = (dia: string) => `${dia}T07:42:00`;
const ZONA = /Zona é a faixa da frequência cardíaca/g;
let semTempo: Estado;
beforeAll(async () => {
  semTempo = await comPlano(sem(PLANO_B, 'tempoRecente'), '2027-01-06');
});

describe('sem tempo recente', () => {
  test('CA-52 e UX-22: no detalhe, esforço e zona em todo bloco, o trote só com o esforço, e nenhum pace', async () => {
    const inicial = viver(semTempo, '2027-01-06', '2027-03-02');
    await abrirApp(as7('2027-03-03'), { inicial });
    // No Hoje, o resumo: a zona só onde há ritmo a segurar (ADR 0250).
    expect(textoDe('treino-de-hoje-previsto')).toContain(
      'Aquecimento 1,5 km | Bem leve | Leve 1,5 km | Dá para conversar | , zona 2 | 3 × 1 km | Só palavras soltas | , zona 4 | Forte, com trote de 250 m entre elas | Desaquecimento 1 km | Bem leve',
    );
    expect(textoDe('tela-hoje')).not.toMatch(ZONA);
    await tocar('abrir-treino');
    const detalhe = textoDe('tela-detalhe');
    expect(detalhe).toContain(
      'Blocos | Aquecimento 1,5 km | Bem leve, dá para cantar, zona 1 ou 2 | Leve 1,5 km | Dá para conversar, zona 2 | 3 × 1 km | Forte, só palavras soltas, zona 4 | Trote de 250 m entre elas | Bem leve, dá para cantar | Desaquecimento 1 km | Bem leve, dá para cantar, zona 1 ou 2',
    );
    // UX-23: explicada uma vez, e só aqui.
    expect(detalhe.match(ZONA)).toHaveLength(1);
    expect(detalhe).toContain('Zona cardíaca de cada trecho');
    expect(detalhe).not.toMatch(/\/km|bpm|frequência máxima|Z\d/);
    expect(
      screen.getByLabelText(/^3 repetições de 1 quilômetro\. Forte, só palavras/),
    ).toBeTruthy();
  });

  test('CA-58: nas duas primeiras semanas, toda corrida tem blocos, e nenhuma é forte', () => {
    const corridas = treinosDe(viver(semTempo, '2027-01-06', '2027-01-06')).filter(
      ({ blocos, data }) => blocos.length > 0 && data <= '2027-01-17',
    );
    expect(corridas.length).toBeGreaterThan(4);
    for (const { blocos, tipo } of corridas) {
      expect(blocos.length).toBeGreaterThan(1);
      expect(['leve', 'longao']).toContain(tipo);
    }
  });

  test('UX-24: o longão só manda apertar quando tem trecho moderado', async () => {
    const inicial = viver(semTempo, '2027-01-06', '2027-02-27');
    await abrirApp(as7('2027-02-28'), { inicial });
    await tocar('abrir-treino');
    expect(textoDe('tela-detalhe')).toContain('Moderado 3 km');
    expect(textoDe('tela-detalhe')).toContain('Só no trecho moderado aperte um pouco');
  });

  test('dia do objetivo, em "Completar": esforço e zona, sem chamar de meta', async () => {
    const plano = await comPlano(
      { ...sem(PLANO_B, 'tempoRecente'), objetivo: 'completar' },
      '2027-01-06',
    );
    const inicial = viver(plano, '2027-01-06', '2027-03-13');
    await abrirApp(as7('2027-03-14'), { inicial });
    expect(textoDe('treino-de-hoje-previsto')).toContain(
      'É hoje: | 10 | km | Moderado, frases curtas, zona 3 | Comece mais devagar do que dá vontade.',
    );
    await tocar('abrir-treino');
    expect(textoDe('tela-detalhe')).toContain('Ritmo | Moderado, frases curtas, zona 3');
    expect(textoDe('tela-detalhe')).not.toMatch(/\bmeta\b/i);
  });
});

test('corrida e caminhada: a caminhada só tem a zona, e o pace não é oferecido', async () => {
  await abrirApp(as7('2027-01-04'), { inicial: await comPlano(PLANO_A, '2027-01-04') });
  await tocar('abrir-treino');
  expect(textoDe('tela-detalhe')).toContain(
    'Caminhada 5 min | Zona 1 | Corra 1 min, caminhe 2 min, 8 vezes | Correndo: leve, dá para conversar, zona 2. Caminhando: zona 1. | Caminhada 5 min | Zona 1',
  );
});

test('CA-64: cada dia da faixa diz a data, o que há, se é puxado e a situação', async () => {
  const inicial = viver(semTempo, '2027-01-06', '2027-01-19', ({ data }) => data !== '2027-01-18');
  await abrirApp(as7('2027-01-20'), { inicial });
  const rotulo = (dia: string) => screen.getByTestId(`dia-${dia}`).props['accessibilityLabel'];
  expect(rotulo('2027-01-20')).toBe(
    'Hoje, quarta, 20 de janeiro. Progressivo, 5,5 quilômetros, treino puxado. Previsto',
  );
  expect(rotulo('2027-01-18')).toBe(
    'Segunda, 18 de janeiro. Leve, 5,5 quilômetros, sem resposta. Superiores, sem resposta',
  );
  expect(rotulo('2027-01-17')).toBe(
    'Domingo, 17 de janeiro. Longão, 8 quilômetros, treino puxado. Feito',
  );
  expect(rotulo('2027-01-23')).toBe('Sábado, 23 de janeiro. Descanso');
  expect(textoDe('dia-2027-01-20')).toMatch(/^Hoje \| 20 \| 5,5 \| km \| Acelera/);
});

describe('CA-56: plano salvo pela versão anterior', () => {
  const HOJE = '2027-02-24';
  // Gravado pelo código da entrega 001 (respostas inventadas).
  const guardado = gravado('plano-b');

  test('os de hoje em diante têm zona, os feitos ficam como estavam, e nada aparece como mudança', async () => {
    const lido = motor.lerEstado(guardado);
    if (!lido.ok) throw new Error(lido.erro);
    const antes = lido.valor.mudancas.length;
    const { repositorio } = await abrirApp(as7(HOJE), { inicial: JSON.parse(guardado) as Estado });
    expect(repositorio.guardado()!.mudancas).toHaveLength(antes);
    const atual = motor.abrirODia(lido.valor, contexto(HOJE));
    const futuro = treinosDe(atual).find(
      ({ data, situacao, blocos }) =>
        data > HOJE && data <= '2027-02-28' && situacao === 'previsto' && blocos.length > 0,
    )!;
    const feito = treinosDe(atual).findLast(
      ({ data, situacao, blocos }) => data < HOJE && situacao === 'feito' && blocos.length > 0,
    )!;
    await tocar('aba-plano');
    await tocar(`linha-${futuro.data}-${futuro.id}`);
    expect(textoDe('tela-detalhe')).toMatch(ZONA);
    expect(textoDe('tela-detalhe')).toContain('Zona cardíaca de cada trecho');
    expect(textoDe('tela-detalhe')).not.toMatch(/\bEra /);
    await tocar('voltar');
    if (!existe(`linha-${feito.data}-${feito.id}`)) {
      await tocar('semanas-anteriores');
      const semana = atual.plano!.semanas.find(({ fim }) => fim >= feito.data)!;
      await tocar(`semana-${semana.numero}`);
    }
    await tocar(`linha-${feito.data}-${feito.id}`);
    expect(textoDe('tela-detalhe')).toContain('Blocos');
    expect(textoDe('tela-detalhe')).not.toMatch(/zona/i);
    expect(corridaDe(atual, feito.data).blocos.every(({ zona }) => !zona)).toBe(true);
  });

  test('CA-72: o intervalado feito antes não tem "Como fazer"; o que vem tem', async () => {
    await abrirApp(as7(HOJE), { inicial: JSON.parse(guardado) as Estado });
    await tocar('abrir-treino');
    const feito = textoDe('tela-detalhe');
    expect(feito).toContain('Intervalado');
    // O texto novo diria "Corra muito forte".
    expect(feito).toContain('Forte, só palavras soltas');
    expect(feito).not.toMatch(/Como fazer|zona/i);
    expect(existe('como-fazer')).toBe(false);
    await tocar('voltar');
    await tocar('dia-2027-02-26');
    expect(textoDe('como-fazer')).toMatch(/^Como fazer \| /);
  });
});

describe('CA-74: arquivo estragado', () => {
  const HOJE = '2027-01-06';

  test('sem a etapa, o plano abre com os treinos como estavam, e dá para usar', async () => {
    const semEtapa = JSON.parse(gravado('caminhada')) as Estado;
    for (const treino of treinosDe(semEtapa)) Object.assign(treino, { etapa: null });
    await abrirApp(as7(HOJE), { inicial: semEtapa });
    expect(textoDe('tela-hoje')).toContain('Corrida e caminhada');
    await tocar('abrir-treino');
    expect(textoDe('tela-detalhe')).toContain('Corra 1 min, caminhe 2 min');
    await tocar('voltar');
    await tocar('aba-plano');
    expect(existe('tela-plano')).toBe(true);
  });

  test('se nem assim abrir, aparece a falha, e dá para apagar', async () => {
    const { repositorio } = await abrirApp(as7(HOJE), {
      inicial: semTempo,
      motor: {
        ...motor,
        abrirODia: () => {
          throw new TypeError('estragado');
        },
      },
    });
    expect(textoDe('tela-falha')).toContain('Não consegui abrir o seu plano');
    await tocarEm('Apagar tudo');
    await tocar('dialogo-confirmar');
    expect(repositorio.guardado()).toBeNull();
    expect(existe('passo-objetivo')).toBe(true);
  });
});
