// RN-112 a RN-115: depois de um objetivo acima de 10 km, as corridas leves voltam em duas semanas
// (P-140, ADR 0275).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  avisosDoSetup,
  desfazer,
  diasDe,
  iniciarPlano,
  lerEstado,
  marcarNaoFeito,
  mudarRespostas,
  recuperacaoDoPlano,
  respostasParaMudar,
  segundaDe,
  semanaDoDia,
  somarDias,
  sugerirPrazo,
  volumeDaSemana,
  type DataISO,
  type Estado,
  type Nivel,
  type Pedido,
  type Plano,
  type RespostasParciais,
  type Semana,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comDetalhe,
  comecar,
  completas,
  em,
  mudar,
  planoDe,
  treinoEm,
  valor,
  verPrevia,
  viver,
} from './apoio';
import { ehCorrida } from './invariantes';

const OBJETIVO = '2027-04-04';
const SEGUNDA = '2027-04-05';
const LONGAO = { naoPraticante: 6, iniciante: 6, intermediario: 12, avancado: 18 } as const;

/** Domingo de objetivo e, na segunda, um plano novo até 10/10, com as leves longe do limite. */
function depoisDe(km: number, mudanca: RespostasParciais = {}): RespostasParciais {
  const nivel: Nivel = mudanca.nivel ?? 'avancado';
  return {
    ...{ ...BASE, nivel, distanciaKm: 42.2, corridasPorSemana: 5, inicio: SEGUNDA },
    corridaMaisLongaKm: LONGAO[nivel],
    dataDoObjetivo: '2027-10-10',
    historico: {
      maiorCorridaKm: 18,
      maiorNaVoltaKm: 5,
      etapa: null,
      objetivo: { data: OBJETIVO, distanciaKm: km },
    },
    ...mudanca,
  };
}
const semMemoria = (respostas: RespostasParciais): RespostasParciais => ({
  ...respostas,
  historico: { maiorCorridaKm: 18, maiorNaVoltaKm: 5, etapa: null },
});

const semanasDe = (respostas: RespostasParciais) => planoDe(completas(respostas)).semanas;
const medidas = (semanas: readonly Semana[]) =>
  semanas.map(({ tipo, longaoKm, leveKm }) => [tipo, longaoKm, leveKm]);
/** As três primeiras depois da recuperação: volume dos treinos e longão. */
const daVolta = (respostas: RespostasParciais) =>
  comDetalhe(planoDe(completas(respostas)))
    .filter(({ tipo }) => tipo !== 'recuperacao')
    .slice(0, 3)
    .map((semana) => [volumeDaSemana(semana).previstoKm, semana.longaoKm]);
const semanaEm = (plano: Plano, dia: DataISO) => semanaDoDia(plano, dia)!;
const planoNovo = (estado: Estado, mudanca: RespostasParciais, hoje: DataISO): Pedido => ({
  tipo: 'planoNovo',
  plano: planoDe(completas(mudarRespostas(respostasParaMudar(estado, hoje)!, mudanca), hoje)),
});

describe('volta das leves (RN-112)', () => {
  it.each([
    ['avancado', 6, 30, [43, 18], [58, 18], [74.5, 19.5]],
    ['avancado', 5, 25, [38, 18], [50, 18], [63.5, 19.5]],
    ['avancado', 4, 20, [33, 18], [42, 18], [52.5, 19.5]],
    ['avancado', 3, 15, [28, 18], [34, 18], [41.5, 19.5]],
    ['intermediario', 5, 25, [32, 12], [39, 13], [45, 13]],
    ['intermediario', 3, 15, [22, 12], [26, 13], [29, 13]],
    ['iniciante', 5, 20, [22, 6], [22.5, 6.5], [25, 7]],
  ] as const)(
    'CA-145 e CA-146: %s, %s corridas, depois de 21,1 e de 42,2 km',
    (nivel, corridasPorSemana, recuperacao, primeira, segunda, terceira) => {
      for (const [km, semanas] of [
        [21.1, 2],
        [42.2, 3],
      ] as const) {
        const respostas = depoisDe(km, { nivel, corridasPorSemana });
        const plano = planoDe(completas(respostas));
        const recuperando = plano.semanas.filter(({ tipo }) => tipo === 'recuperacao');
        expect(recuperando.map(({ volumeKm }) => volumeKm)).toEqual(
          Array(semanas).fill(recuperacao),
        );
        expect(daVolta(respostas)).toEqual([primeira, segunda, terceira]);
      }
    },
  );

  it('CA-145: os treinos fortes só voltam na terceira semana', () => {
    for (const km of [21.1, 42.2]) {
      const fortes = comDetalhe(planoDe(completas(depoisDe(km))))
        .filter(({ tipo }) => tipo !== 'recuperacao')
        .map(({ treinos }) => treinos.filter(({ tipo }) => /limiar|progressivo/.test(tipo)).length);
      expect(fortes.slice(0, 3)).toEqual([0, 0, 2]);
    }
  });

  it('CA-146: sem o teto, o plano só difere nas leves: longões, dias, data e avisos são os mesmos', () => {
    // O mesmo plano sem recuperação nem teto, começando na segunda da volta.
    const volta = '2027-04-26';
    const com = { ...depoisDe(42.2, { inicio: volta }), historico: undefined } as object;
    const sem = { ...com, historico: { maiorCorridaKm: 18, etapa: null } } as RespostasParciais;
    const teto = {
      ...com,
      historico: { ...sem.historico, objetivoLongo: { data: OBJETIVO, distanciaKm: 42.2 } },
    } as RespostasParciais;
    const semLeves = (respostas: RespostasParciais) =>
      comDetalhe(planoDe(completas(respostas))).map(({ inicio, tipo, longaoKm, treinos }) => ({
        ...{ inicio, tipo, longaoKm },
        treinos: treinos.map(({ data, tipo: qual }) => [data, qual]),
      }));
    expect(semLeves(teto)).toEqual(semLeves(sem));
    expect(medidas(semanasDe(sem)).slice(0, 3)).toEqual([
      ['carga', 18, 11],
      ['carga', 18, 11],
      ['carga', 19.5, 11],
    ]);
    expect(medidas(semanasDe(teto)).slice(0, 3)).toEqual([
      ['carga', 18, 5],
      ['carga', 18, 8],
      ['carga', 19.5, 11],
    ]);
    expect(semanasDe(teto).slice(2)).toEqual(semanasDe(sem).slice(2));
    expect(sugerirPrazo(teto, volta)).toEqual(sugerirPrazo(sem, volta));
    expect(avisosDoSetup(teto, volta)).toEqual(avisosDoSetup(sem, volta));
  });

  it('CA-147: até 10 km, e em quem já tem leves de até 5 km, nada é segurado', () => {
    const casos = [
      depoisDe(10),
      semMemoria(depoisDe(42.2)),
      depoisDe(42.2, { nivel: 'iniciante' }),
      depoisDe(42.2, { nivel: 'iniciante', corridaMaisLongaKm: 0 }),
      depoisDe(42.2, { nivel: 'naoPraticante' }),
    ];
    for (const respostas of casos) {
      const semanas = semanasDe(respostas);
      expect(semanas.some((semana) => 'leveSemTetoKm' in semana)).toBe(false);
    }
    // Um passo acima do limite já segura.
    expect(medidas(semanasDe(depoisDe(10.1))).slice(2, 5)).toEqual([
      ['carga', 18, 5],
      ['carga', 18, 8],
      ['carga', 19.5, 11],
    ]);
    expect(medidas(semanasDe(depoisDe(10))).slice(1, 3)).toEqual([
      ['carga', 18, 11],
      ['carga', 18, 11],
    ]);
  });

  it('CA-147: objetivo marcado como "não feito" não tem recuperação nem teto', () => {
    const fim = '2027-03-07';
    const estado = viver(
      comecar({ ...BASE, distanciaKm: 21.1, inicio: '2027-01-04', dataDoObjetivo: fim }),
      '2027-01-04',
      '2027-03-08',
      ({ tipo }) => (tipo === 'objetivo' ? null : 'feito'),
    );
    const objetivo = treinoEm(estado, fim, 'objetivo');
    for (const hoje of ['2027-03-08', '2027-03-23']) {
      const naoFez = valor(marcarNaoFeito(estado, objetivo.id, em(hoje)));
      expect(respostasParaMudar(naoFez, hoje)!.historico).not.toHaveProperty('objetivo');
      expect(respostasParaMudar(naoFez, hoje)!.historico).not.toHaveProperty('objetivoLongo');
    }
    // Sem resposta, conta como feito (RN-41), e o app lembra até a segunda semana da volta acabar.
    const longo = { data: fim, distanciaKm: 21.1 };
    const lembra = (hoje: DataISO) => respostasParaMudar(estado, hoje)!.historico!;
    expect(lembra('2027-03-21')).toMatchObject({ objetivo: longo });
    expect(lembra('2027-03-21')).not.toHaveProperty('objetivoLongo');
    expect(lembra('2027-04-04')).toMatchObject({ objetivoLongo: longo });
    expect(lembra('2027-04-04')).not.toHaveProperty('objetivo');
    expect(lembra('2027-04-05')).not.toHaveProperty('objetivoLongo');
  });
});

describe('o teto não atrasa o resto (RN-113)', () => {
  it('CA-149: aos 60, a descarga da terceira semana sai da leve que a segunda teve', () => {
    expect(medidas(semanasDe(depoisDe(42.2, { idade: 60 }))).slice(3, 7)).toEqual([
      ['carga', 18, 5],
      ['carga', 19.5, 8],
      // Era 8,5: 80% dos 11 km que a segunda semana não teve.
      ['descarga', 13.5, 6],
      ['carga', 19.5, 11],
    ]);
  });

  it('CA-150: semana de entrada, com o plano começando no meio da volta', () => {
    const semanas = semanasDe(semMemoria(depoisDe(42.2, { inicio: '2027-04-28' })));
    expect(semanas[0]).toMatchObject({ tipo: 'entrada', leveKm: 11 });
    const comTeto = (inicio: DataISO) => {
      const { objetivo, ...historico } = depoisDe(42.2).historico!;
      return medidas(
        semanasDe(
          depoisDe(42.2, { inicio, historico: { ...historico, objetivoLongo: objetivo! } }),
        ),
      ).slice(0, 3);
    };
    expect(comTeto('2027-04-28')).toEqual([
      ['entrada', null, 5],
      ['carga', 18, 8],
      ['carga', 18, 11],
    ]);
    expect(comTeto('2027-05-05')).toEqual([
      ['entrada', null, 8],
      ['carga', 18, 11],
      ['carga', 19.5, 11],
    ]);
    // Depois da segunda, nada se aplica.
    expect(comTeto('2027-05-10')[0]).toEqual(['carga', 18, 11]);
  });

  it('CA-150: polimento e objetivo novo dentro da volta não passam da semana anterior', () => {
    const ate = (dataDoObjetivo: DataISO) => {
      const respostas = depoisDe(42.2, { distanciaKm: 21.1, dataDoObjetivo });
      const semanas = comDetalhe(planoDe(completas(respostas)));
      const vespera = somarDias(dataDoObjetivo, -1);
      expect(semanas.flatMap(({ treinos }) => treinos).some(({ data }) => data === vespera)).toBe(
        false,
      );
      return medidas(semanas).slice(3);
    };
    // Carga, polimento e objetivo: 80% e 70% dos 5 km da primeira.
    expect(ate('2027-05-16')).toEqual([
      ['carga', 18, 5],
      ['polimento', 12.5, 4],
      ['objetivo', null, 3.5],
    ]);
    // Sem nenhuma carga antes, o polimento não sobe de uma semana para a outra.
    expect(ate('2027-05-09')).toEqual([
      ['polimento', 12.5, 5],
      ['objetivo', null, 5],
    ]);
    expect(ate('2027-05-02')).toEqual([['objetivo', null, 5]]);
  });

  it('sem objetivo definido: a leve volta igual, e as semanas novas continuam da leve sem o teto', () => {
    const respostas = depoisDe(42.2, { objetivo: 'semObjetivo', nivel: 'intermediario' });
    const novo = comecar(respostas, SEGUNDA);
    const estado = viver(novo, SEGUNDA, '2027-05-17');
    expect(medidas(estado.plano!.semanas).slice(3, 7)).toEqual([
      ['carga', 12, 5],
      ['carga', 12, 6.5],
      ['carga', 13, 8],
      ['descarga', 9, 6],
    ]);
  });

  it('RN-39: a virada só reduz a partir do valor com teto, e a leve continua da que teria', () => {
    const naVolta = viver(comecar(depoisDe(42.2), SEGUNDA), SEGUNDA, '2027-04-26');
    // Longão de 18 vira 12,5; na virada, o de 18 da semana seguinte baixa para 13,5.
    const maisLeve = mudar(naVolta, { tipo: 'semanaMaisLeve' }, '2027-04-26');
    expect(treinoEm(maisLeve, '2027-04-26')).toMatchObject({ tipo: 'leve', distanciaKm: 3.5 });
    const estado = viver(maisLeve, '2027-04-26', '2027-05-03');
    expect(estado.mudancas[0]).toMatchObject({ automatica: true });
    const [segunda, terceira] = estado.plano!.semanas.filter(
      ({ inicio }) => inicio >= '2027-05-03',
    );
    // 65% de 13,5 são 9; o teto da segunda semana continua em 8.
    expect(segunda).toMatchObject({ longaoKm: 13.5, leveKm: 8, leveSemTetoKm: 9 });
    expect(terceira).toMatchObject({ longaoKm: 14.5, leveKm: 9.5 });

    // Sem o longão da primeira, o limite conta a leve pelos 11 km que ela teria (RN-122), e a segunda
    // semana fica com 8: a virada não refaz o teto.
    const semLongao = viver(naVolta, '2027-04-26', '2027-05-03', ({ tipo }) =>
      tipo === 'longao' ? 'naoFeito' : 'feito',
    );
    const semana = semanaEm(semLongao.plano!, '2027-05-03');
    expect(semana).toMatchObject({ longaoKm: 12, leveKm: 8 });
    expect(semana).not.toHaveProperty('leveSemTetoKm');
  });
});

describe('as duas semanas são do calendário (RN-114)', () => {
  const noDia = (hoje: DataISO) => viver(comecar(depoisDe(42.2), SEGUNDA), SEGUNDA, hoje);
  /** Quem começou no app: o objetivo está no plano que acabou. */
  const comOsDoisPlanos = (() => {
    let guardado: Estado | null = null;
    return (hoje: DataISO) => {
      if (!guardado) {
        const longo = { ...BASE, nivel: 'avancado', distanciaKm: 42.2, corridaMaisLongaKm: 18 };
        const primeiro = comecar({
          ...longo,
          corridasPorSemana: 5,
          inicio: '2027-01-04',
          dataDoObjetivo: OBJETIVO,
        } as RespostasParciais);
        const feito = viver(primeiro, '2027-01-04', SEGUNDA);
        const respostas = mudarRespostas(respostasParaMudar(feito, SEGUNDA)!, {
          inicio: SEGUNDA,
          dataDoObjetivo: '2027-10-10',
        });
        guardado = abrirODia(
          iniciarPlano(feito, planoDe(completas(respostas, SEGUNDA))),
          em(SEGUNDA),
        );
      }
      return viver(guardado, SEGUNDA, hoje);
    };
  })();

  it.each(['2027-04-26', '2027-04-28', '2027-05-03', '2027-05-06'])(
    'CA-148: em %s, idade, número de corridas e data não tiram nem recomeçam o teto',
    (hoje) => {
      const estado = comOsDoisPlanos(hoje);
      const pedidos: Pedido[] = [
        planoNovo(estado, { idade: 40 }, hoje),
        planoNovo(estado, { corridasPorSemana: 4 }, hoje),
        planoNovo(estado, { objetivo: 'semObjetivo' }, hoje),
        { tipo: 'mudarData', data: '2027-11-07' },
      ];
      for (const pedido of pedidos) {
        const { plano } = mudar(estado, pedido, hoje);
        const leves = (segunda: DataISO) =>
          segundaDe(hoje) > segunda ? null : semanaEm(plano!, segunda).leveKm;
        expect([leves('2027-04-26'), leves('2027-05-03'), leves('2027-05-10')]).toEqual([
          hoje < '2027-05-03' ? 5 : null,
          8,
          11,
        ]);
        // Nenhuma recuperação volta, e o longão continua o de antes da regra.
        expect(semanaEm(plano!, '2027-05-10').longaoKm).toBeGreaterThanOrEqual(18);
        if (pedido.tipo === 'planoNovo') expect(recuperacaoDoPlano(plano!)).toBeNull();
      }
    },
  );

  // O objetivo pode cair em qualquer dia, e a volta atravessa a virada do ano ou o 29 de fevereiro.
  it.each([
    '2027-06-14', // uma semana qualquer
    '2027-12-06', // a virada do ano
    '2028-02-07', // o ano bissexto
  ])('CA-148 e RN-114: objetivo em cada dia da semana de %s', (segunda) => {
    for (const data of diasDe(segunda, somarDias(segunda, 6))) {
      const inicio = somarDias(data, -56);
      const longo = { ...BASE, nivel: 'avancado', distanciaKm: 42.2, corridaMaisLongaKm: 18 };
      const primeiro = comecar({
        ...longo,
        ...{ corridasPorSemana: 5, inicio, dataDoObjetivo: data },
      } as RespostasParciais);
      const noDiaSeguinte = somarDias(data, 1);
      const feito = viver(primeiro, inicio, noDiaSeguinte);
      const volta = somarDias(segundaDe(somarDias(data, 21)), 7);
      const respostas = mudarRespostas(respostasParaMudar(feito, noDiaSeguinte)!, {
        inicio: noDiaSeguinte,
        dataDoObjetivo: somarDias(volta, 167),
      });
      let estado = iniciarPlano(feito, planoDe(completas(respostas, noDiaSeguinte)));
      let ontem = noDiaSeguinte;
      for (const hoje of diasDe(volta, somarDias(volta, 13))) {
        estado = viver(estado, ontem, hoje);
        ontem = hoje;
        const { plano } = mudar(estado, planoNovo(estado, { idade: 40 }, hoje), hoje);
        // Quem já não tem corrida longa nos 28 dias parte de menos: o teto só não pode ser passado.
        const daVez = plano!.semanas.filter(({ inicio: dia }) => dia >= segundaDe(hoje));
        for (const { inicio: dia, leveKm, leveSemTetoKm } of daVez) {
          const teto = dia < somarDias(volta, 7) ? 5 : dia < somarDias(volta, 14) ? 8 : 11;
          expect([data, hoje, dia, leveKm <= teto]).toEqual([data, hoje, dia, true]);
          if (teto === 11) expect(leveSemTetoKm).toBeUndefined();
        }
        // O treino forte espera duas semanas também em quem muda o plano na volta (RN-65).
        const cedo = plano!.semanas
          .flatMap(({ treinos }) => treinos ?? [])
          .filter((t) => t.data < somarDias(volta, 14) && /limiar|progressivo/.test(t.tipo));
        expect(cedo).toEqual([]);
      }
    }
  });

  it('CA-148: mudar de novo, já com o plano da volta, continua respeitando o teto', () => {
    const hoje = '2027-04-28';
    const outro = mudar(
      comOsDoisPlanos(hoje),
      planoNovo(comOsDoisPlanos(hoje), { idade: 40 }, hoje),
      hoje,
    );
    const deNovo = mudar(outro, { tipo: 'mudarData', data: '2027-10-24' }, hoje);
    const ultimo = mudar(deNovo, planoNovo(deNovo, { corridasPorSemana: 3 }, hoje), hoje);
    for (const { plano } of [outro, deNovo, ultimo]) {
      expect(['2027-04-28', '2027-05-05', '2027-05-12'].map((dia) => semanaEm(plano!, dia).leveKm))
        // A terceira semana tem a leve de hoje.
        .toEqual([5, 8, 11]);
    }
  });

  it('um objetivo curto dentro da recuperação não apaga a volta do longo', () => {
    const { historico } = depoisDe(42.2);
    const respostas = depoisDe(42.2, {
      inicio: '2027-04-26',
      historico: {
        ...historico!,
        objetivo: { data: '2027-04-25', distanciaKm: 5 },
        objetivoLongo: { data: OBJETIVO, distanciaKm: 42.2 },
      },
    });
    expect(medidas(semanasDe(respostas)).slice(0, 3)).toEqual([
      ['recuperacao', null, 5],
      ['carga', 18, 8],
      ['carga', 18, 11],
    ]);
  });

  it('a leve sem o teto passa pelo aparelho, e o plano relido continua igual', () => {
    const estado = noDia('2027-04-28');
    expect(semanaEm(estado.plano!, '2027-04-28')).toMatchObject({ leveKm: 5, leveSemTetoKm: 11 });
    const lido = valor(lerEstado(JSON.stringify(estado)));
    expect(lido).toEqual(estado);
    const pedido: Pedido = { tipo: 'mudarData', data: '2027-11-07' };
    expect(mudar(lido, pedido, '2027-04-28')).toEqual(mudar(estado, pedido, '2027-04-28'));
  });
});

// Avançado, 5 corridas, 42,2 km em 13/06/2027 e outro plano de 42,2 km na segunda. Gravados pelo motor
// da entrega 005: um no meio da recuperação; o outro, depois de mudar a idade na segunda em que os
// longões voltam. Aquele motor já não guardava o objetivo nesse segundo plano.
describe('plano já salvo não muda sozinho (RN-115)', () => {
  const ler = (nome: string) => readFileSync(join(__dirname, 'dados', `${nome}.txt`), 'utf8');
  const CASOS = [
    ['estado-v3-na-recuperacao', '2027-06-30', { '2027-07-05': 5, '2027-07-12': 8 }],
    ['estado-v3-na-volta', '2027-07-07', { '2027-07-12': 8 }],
  ] as const;

  it.each(CASOS.map(([nome, hoje]) => [nome, hoje] as const))(
    'CA-151: %s abre com os mesmos treinos, e dá para mudar um',
    (nome, hoje) => {
      const gravado = JSON.parse(ler(nome)) as Estado;
      const estado = abrirODia(valor(lerEstado(ler(nome))), em(hoje));
      expect(estado.plano!.semanas).toEqual(gravado.plano!.semanas);
      expect(estado.mudancas).toEqual(gravado.mudancas);
      expect(estado.anteriores).toEqual(gravado.anteriores);
      expect(semanaEm(estado.plano!, '2027-07-12').leveKm).toBe(11);
      const { id } = treinoEm(estado, hoje);
      const mudado = mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, hoje);
      expect(mudado.mudancas).toHaveLength(gravado.mudancas.length + 1);
      // Chega à semana seguinte com as distâncias que tinha.
      const depois = viver(estado, hoje, '2027-07-12');
      expect(semanaEm(depois.plano!, '2027-07-12').leveKm).toBe(11);
      expect(depois.mudancas).toEqual(gravado.mudancas);
    },
  );

  it.each(CASOS)('CA-152: %s com data nova segue a regra e mostra os dias', (nome, hoje, leves) => {
    const estado = abrirODia(valor(lerEstado(ler(nome))), em(hoje));
    const pedido: Pedido = { tipo: 'mudarData', data: '2027-12-26' };
    const { dias } = verPrevia(estado, pedido, hoje);
    const novo = mudar(estado, pedido, hoje);
    for (const [segunda, leveKm] of Object.entries(leves)) {
      expect(semanaEm(novo.plano!, segunda).leveKm).toBe(leveKm);
    }
    expect(semanaEm(novo.plano!, '2027-07-19').leveKm).toBe(11);
    const daQueVem = semanaEm(novo.plano!, somarDias(segundaDe(hoje), 7)).treinos!;
    const datas = daQueVem.filter((t) => ehCorrida(t) && t.tipo === 'leve').map((t) => t.data);
    expect(dias.map(({ data }) => data)).toEqual(expect.arrayContaining(datas));
    expect(valor(desfazer(novo, em(hoje))).plano).toEqual(estado.plano);
  });
});
