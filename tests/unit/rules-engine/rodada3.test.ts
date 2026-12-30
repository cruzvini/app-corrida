// P-130: a volta dos longões depois de um objetivo (RN-15, RN-41, CA-42 e o Plano C de Produto).
import { describe, expect, it } from '@jest/globals';

import {
  avisosDoSetup,
  estadoInicial,
  guardarRascunho,
  iniciarPlano,
  lerEstado,
  mudarRespostas,
  primeiroLongao,
  recuperacaoInicial,
  respostasParaMudar,
  somarDias,
  sugerirPrazo,
  volumeDaSemana,
  type DataISO,
  type Estado,
  type Plano,
  type RespostasParciais,
} from '@app-corrida/rules-engine';

import { BASE, comecar, completas, planoDe, valor, viver } from './apoio';

const DOMINGO = '2027-06-13';
const DEPOIS = '2027-06-14';

/** De onde o Plano C diz que cada um partiu no plano anterior. */
const NIVEL = {
  'Não praticante': { nivel: 'naoPraticante', corridasPorSemana: 3 },
  Iniciante: { nivel: 'iniciante', corridaMaisLongaKm: 5, corridasPorSemana: 3 },
  Intermediário: { nivel: 'intermediario', corridaMaisLongaKm: 8, corridasPorSemana: 4 },
  Avançado: { nivel: 'avancado', corridaMaisLongaKm: 12, corridasPorSemana: 5 },
} as const;
type Nome = keyof typeof NIVEL;
const COM_CORRIDA = ['Iniciante', 'Intermediário', 'Avançado'] as const;

const vividos = new Map<string, Estado>();
/** O plano anterior, de "Completar" e com a data sugerida, feito inteiro até o dia seguinte. */
function depoisDe(nome: Nome, distanciaKm: number): Estado {
  const chave = `${nome}, ${distanciaKm}`;
  const guardado = vividos.get(chave);
  if (guardado) return guardado;
  const { corridaMaisLongaKm, ...base } = BASE;
  expect(corridaMaisLongaKm).toBe(8);
  const respostas = { ...base, ...NIVEL[nome], distanciaKm, inicio: '2026-01-05' };
  const { semanasCheias } = sugerirPrazo(respostas, respostas.inicio)!;
  const inicio = somarDias(DEPOIS, -7 * semanasCheias);
  const anterior = comecar({ ...respostas, inicio });
  expect(anterior.plano!.respostas.dataDoObjetivo).toBe(DOMINGO);
  const estado = viver(anterior, inicio, DEPOIS);
  vividos.set(chave, estado);
  return estado;
}

/** "Montar um plano novo" no dia seguinte, sem mexer no que vem preenchido. */
function novas(nome: Nome, de: number, mudanca: RespostasParciais): RespostasParciais {
  const respostas = respostasParaMudar(depoisDe(nome, de), DEPOIS)!;
  return mudarRespostas(respostas, { inicio: DEPOIS, ...mudanca });
}

const planoCom = (respostas: RespostasParciais): Plano => planoDe(completas(respostas, DEPOIS));
const primeiraDeCarga = ({ semanas }: Plano) => semanas.find(({ tipo }) => tipo !== 'recuperacao')!;
const riscos = (respostas: RespostasParciais) => avisosDoSetup(respostas, DEPOIS);
const temPrazoCurto = (respostas: RespostasParciais) =>
  riscos(respostas).some(({ risco }) => risco.codigo === 'RK-1');

/** O menor número de semanas cheias sem o RK-1. Zero é nunca avisar. */
function limiteDoAviso(respostas: RespostasParciais): number {
  const curtas = Array.from({ length: 40 }, (_, i) => i + 1).filter((semanas) =>
    temPrazoCurto({ ...respostas, dataDoObjetivo: somarDias(DEPOIS, semanas * 7 - 1) }),
  );
  return curtas.length === 0 ? 0 : Math.max(...curtas) + 1;
}

describe('P-130: a volta dos longões depois de um objetivo', () => {
  // CA-146: a leve e o volume da volta são os da RN-112.
  it.each([
    [42.2, 42.2, 'Iniciante', '3 × 4', [6, 4, 14], [33, 32], '2028-01-30'],
    [42.2, 42.2, 'Intermediário', '3 × 5', [12, 5, 27], [21, 20], '2027-11-07'],
    [42.2, 42.2, 'Avançado', '3 × 5', [18, 5, 38], [16, 14], '2027-10-03'],
    [21.1, 21.1, 'Iniciante', '2 × 5', [11.5, 5, 21.5], [11, 10], '2027-08-29'],
    [21.1, 21.1, 'Intermediário', '2 × 5', [12, 5, 27], [11, 10], '2027-08-29'],
    [21.1, 21.1, 'Avançado', '2 × 5', [17, 5, 37], [6, 0], '2027-07-25'],
    [21.1, 10, 'Iniciante', '2 × 5', [9.5, 5, 19.5], [6, 0], '2027-07-25'],
    [21.1, 10, 'Intermediário', '2 × 5', [12, 5, 27], [6, 0], '2027-07-25'],
    [21.1, 10, 'Avançado', '2 × 5', [17, 5, 37], [6, 0], '2027-07-25'],
    [5, 10, 'Iniciante', '1 × 3.5', [5, 3.5, 12], [14, 13], '2027-09-19'],
    [5, 10, 'Intermediário', '1 × 5', [8, 5, 23], [6, 5], '2027-07-25'],
    [5, 10, 'Avançado', '1 × 5', [12, 8, 44], [5, 0], '2027-07-18'],
  ] as const)(
    'Plano C: de %s para %s km, %s',
    (de, para, nome, recuperacao, primeira, semanas, data) => {
      const respostas = novas(nome, de, { distanciaKm: para });
      const plano = planoCom(respostas);
      const leves = plano.semanas.filter(({ tipo }) => tipo === 'recuperacao');
      expect(leves.every(({ longaoKm }) => longaoKm === null)).toBe(true);
      expect(new Set(leves.map(({ leveKm }) => `${leves.length} × ${leveKm}`))).toEqual(
        new Set([recuperacao]),
      );
      const carga = primeiraDeCarga(plano);
      expect([carga.longaoKm, carga.leveKm, volumeDaSemana(carga).previstoKm]).toEqual(primeira);
      expect(sugerirPrazo(respostas, DEPOIS)).toMatchObject({
        data,
        semanasCheias: semanas[0],
        semanasDeRecuperacao: leves.length,
        aPartirDeKm: primeira[0],
      });
      expect(limiteDoAviso(respostas)).toBe(semanas[1]);
    },
  );

  it('CA-42: a data de 7 semanas, que antes era a sugerida, agora avisa', () => {
    for (const nome of COM_CORRIDA) {
      const respostas = novas(nome, 42.2, { distanciaKm: 42.2, dataDoObjetivo: '2027-08-01' });
      expect(temPrazoCurto(respostas)).toBe(true);
    }
    const respostas = novas('Intermediário', 42.2, {
      distanciaKm: 42.2,
      dataDoObjetivo: '2027-08-01',
    });
    expect(riscos(respostas)[0]!.alternativas).toMatchObject([
      { tipo: 'data', data: '2027-11-07' },
      { tipo: 'distancia', distanciaKm: 16 },
    ]);
  });

  it.each([
    [42.2, '2027-07-05', [6, 12, 18]],
    [21.1, '2027-06-28', [11.5, 12, 17]],
  ] as const)(
    'CA-42: depois de %s km, quem muda a idade na segunda %s recebe o mesmo longão',
    (km, segunda, longoes) => {
      COM_CORRIDA.forEach((nome, i) => {
        const novo = iniciarPlano(depoisDe(nome, km), planoCom(novas(nome, km, {})));
        const estado = viver(novo, DEPOIS, segunda);
        const semana = estado.plano!.semanas.find(({ inicio }) => inicio === segunda)!;
        expect(semana.longaoKm).toBe(longoes[i]);
        const mudou = mudarRespostas(respostasParaMudar(estado, segunda)!, { idade: 40 });
        const doNovo = planoDe(completas(mudou, segunda)).semanas[0]!;
        expect(doNovo).toMatchObject({ inicio: segunda, tipo: 'carga', longaoKm: longoes[i] });
      });
    },
  );

  it('sem objetivo definido, depois da maratona: 6, 12 ou 18 km', () => {
    const primeiros = COM_CORRIDA.map((nome) => {
      const respostas = novas(nome, 42.2, { objetivo: 'semObjetivo' });
      return primeiraDeCarga(planoCom(respostas)).longaoKm;
    });
    expect(primeiros).toEqual([6, 12, 18]);
  });

  it('para todo nível e par de objetivos, o longão volta dentro do teto da RN-15', () => {
    const TETO = { naoPraticante: 6, iniciante: 6, intermediario: 12, avancado: 18 };
    const DISTANCIAS = [5, 10, 21.1, 30, 42.2];
    for (const nome of Object.keys(NIVEL) as Nome[]) {
      for (const de of DISTANCIAS) {
        const { plano } = depoisDe(nome, de);
        for (const para of DISTANCIAS) {
          const carga = primeiraDeCarga(planoCom(novas(nome, de, { distanciaKm: para })));
          const desde = somarDias(carga.inicio, -28);
          const marcadas = plano!.semanas
            .flatMap(({ treinos }) => treinos ?? [])
            .filter(({ data, tipo, etapa }) => data >= desde && tipo !== 'objetivo' && !etapa)
            .map(({ distanciaKm }) => distanciaKm ?? 0);
          const limite = Math.max(TETO[NIVEL[nome].nivel], ...marcadas);
          expect(`${nome}, ${de} → ${para}: ${carga.longaoKm! <= limite}`).toBe(
            `${nome}, ${de} → ${para}: true`,
          );
        }
      }
    }
  });

  it('a corrida que vem preenchida não muda, e quem começou do zero não volta às etapas', () => {
    expect(COM_CORRIDA.map((nome) => novas(nome, 42.2, {}).corridaMaisLongaKm)).toEqual([
      26, 30, 32,
    ]);
    const doZero = novas('Não praticante', 42.2, {});
    expect(doZero.historico).toMatchObject({ maiorCorridaKm: 26, maiorNaVoltaKm: 3.5 });
    const plano = planoCom(doZero);
    expect(plano.semanas.every(({ etapa }) => etapa === null)).toBe(true);
    expect(primeiraDeCarga(plano).longaoKm).toBe(6);
  });

  it('a janela conta da segunda em que os longões voltam, também com objetivo no meio da semana', () => {
    // 21,1 km na quarta 16/06: a recuperação vai até quarta 30/06, e o longão volta em 05/07.
    const respostas = { ...BASE, distanciaKm: 21.1, inicio: '2027-02-15' };
    const estado = viver(
      comecar({ ...respostas, dataDoObjetivo: '2027-06-16' }),
      '2027-02-15',
      '2027-06-17',
    );
    const treinos = estado.plano!.semanas.flatMap((semana) => semana.treinos ?? []);
    const maiorEm = (de: DataISO, ate: DataISO) =>
      Math.max(
        ...treinos
          .filter(({ data, tipo }) => data >= de && data <= ate && tipo !== 'objetivo')
          .map(({ distanciaKm }) => distanciaKm ?? 0),
      );
    const parciais = respostasParaMudar(estado, '2027-06-17')!;
    expect(parciais.historico).toMatchObject({
      maiorCorridaKm: maiorEm('2027-05-21', '2027-06-17'),
      maiorNaVoltaKm: maiorEm('2027-06-07', '2027-07-04'),
    });
    const { maiorCorridaKm, maiorNaVoltaKm } = parciais.historico!;
    expect(maiorNaVoltaKm).toBeLessThan(maiorCorridaKm);
    expect(recuperacaoInicial({ ...parciais, inicio: '2027-06-17' }, '2027-06-17')!.semanas).toBe(
      3,
    );
  });

  it('plano gravado antes da regra continua lido, com o teto que ele tinha', () => {
    const historico = {
      maiorCorridaKm: 30,
      etapa: null,
      objetivo: { data: DOMINGO, distanciaKm: 42.2 },
    };
    const antigas: RespostasParciais = {
      ...BASE,
      distanciaKm: 42.2,
      corridaMaisLongaKm: 30,
      inicio: DEPOIS,
      historico,
    };
    const ler = (respostas: RespostasParciais) =>
      lerEstado(JSON.stringify(guardarRascunho(estadoInicial(), { respostas, passo: 's1' })));
    expect(valor(ler(antigas)).rascunho!.respostas).toEqual(antigas);
    expect(primeiroLongao(antigas)).toBe(30);
    const deHoje = { ...antigas, historico: { ...historico, maiorNaVoltaKm: 5.5 } };
    expect(valor(ler(deHoje)).rascunho!.respostas).toEqual(deHoje);
    expect(primeiroLongao(deHoje)).toBe(12);
    const estragado = { ...historico, maiorNaVoltaKm: '5' as unknown as number };
    expect(ler({ ...antigas, historico: estragado }).ok).toBe(false);
  });
});
