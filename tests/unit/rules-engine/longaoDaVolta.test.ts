// RN-122 a RN-124: o teto das leves não encolhe os longões, os dias entre a recuperação e a volta são
// de recuperação, e a leve sem o teto de uma proposta é conferida (P-607, P-602 e P-610, ADR 0275).
import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  desfazer,
  detalharSemana,
  diasDe,
  domingoDe,
  efeitoDaEdicao,
  estruturarPlano,
  iniciarPlano,
  lerEstado,
  marcarFeito,
  marcarNaoFeito,
  montarPlano,
  mudarRespostas,
  opcoesDeDia,
  parteDeLeveSemTeto,
  respostasParaMudar,
  riscosEmVigor,
  semanaDoDia,
  somarDias,
  treinosDoDia,
  type DataISO,
  type Estado,
  type MotivoDoAjuste,
  type Nivel,
  type Pedido,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comDetalhe,
  comecar,
  completas,
  em,
  mudar,
  noDia,
  planoDe,
  treinoEm,
  valor,
  verPrevia,
  viver,
} from './apoio';
import { ehCorrida } from './invariantes';

const LONGAO = { iniciante: 6, intermediario: 12, avancado: 18 } as const;
const FORTES = /progressivo|limiar|intervalado|ritmoDoObjetivo/;
type ComLongao = Exclude<Nivel, 'naoPraticante'>;

/** Todos os treinos feitos até `objetivo` e, no dia seguinte, o plano novo com a data sugerida. */
const depoisDoObjetivo = (() => {
  const guardados = new Map<string, Estado>();
  return (
    objetivo: DataISO,
    nivel: ComLongao = 'avancado',
    corridasPorSemana = 5,
    distanciaKm = 42.2,
  ): Estado => {
    const chave = [objetivo, nivel, corridasPorSemana, distanciaKm].join();
    const guardado = guardados.get(chave);
    if (guardado) return guardado;
    const inicio = '2027-01-04';
    const primeiro = comecar({
      ...{ ...BASE, nivel, distanciaKm, corridasPorSemana, inicio },
      ...{ corridaMaisLongaKm: LONGAO[nivel], dataDoObjetivo: objetivo },
    });
    const seguinte = somarDias(objetivo, 1);
    const feito = viver(primeiro, inicio, seguinte);
    const respostas = mudarRespostas(respostasParaMudar(feito, seguinte)!, { inicio: seguinte });
    const novo = iniciarPlano(feito, planoDe(completas(respostas, seguinte)));
    const estado = abrirODia(novo, em(seguinte));
    guardados.set(chave, estado);
    return estado;
  };
})();

const planoNovo = (estado: Estado, mudanca: RespostasParciais, hoje: DataISO): Pedido => ({
  tipo: 'planoNovo',
  plano: planoDe(completas(mudarRespostas(respostasParaMudar(estado, hoje)!, mudanca), hoje)),
});
const comOutraIdade = (estado: Estado, hoje: DataISO) =>
  mudar(estado, planoNovo(estado, { idade: 35 }, hoje), hoje);
const semanaEm = (estado: Estado, dia: DataISO): Semana => semanaDoDia(estado.plano!, dia)!;
const longoesDesde = (estado: Estado, dia: DataISO) =>
  estado.plano!.semanas.filter(({ inicio }) => inicio >= dia).map(({ longaoKm }) => longaoKm);
const longoesDe = (semanas: readonly Semana[]) =>
  semanas.flatMap(({ longaoKm }) => (longaoKm === null ? [] : [longaoKm]));
const motivosDe = ({ mudancas: [ultima] }: Estado): readonly MotivoDoAjuste[] => {
  if (!ultima?.automatica || ultima.descricao.tipo !== 'ajusteDaSemana') return [];
  return ultima.descricao.motivos;
};

// O cenário da P-607: objetivo no domingo 13/06/2027 e volta em 05/07.
const OBJETIVO = '2027-06-13';
const RECOMECO = '2027-06-14';
const VOLTA = '2027-07-05';
const DOMINGO = '2027-07-11';
const SEGUNDA = '2027-07-12';
const semLongao = ({ tipo }: Treino) => (tipo === 'longao' ? 'naoFeito' : 'feito');

/** O que a pessoa faz com o primeiro longão da volta, até a semana virar. */
const PERDER = {
  adiou: (estado: Estado) => {
    const { id } = treinoEm(estado, DOMINGO, 'longao');
    // Segunda ou, com 3 corridas, terça: só no lugar de uma leve.
    const para = opcoesDeDia(estado, id, em(DOMINGO)).find(
      ({ data, recusa }) => data > DOMINGO && recusa === null,
    )!.data;
    return mudar(estado, { tipo: 'mover', treinoId: id, para }, DOMINGO);
  },
  tirou: (estado: Estado) => {
    const { id } = treinoEm(estado, DOMINGO, 'longao');
    return mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, DOMINGO);
  },
  'não fez': (estado: Estado) => viver(estado, DOMINGO, SEGUNDA, semLongao),
} as const;
type Perda = keyof typeof PERDER;
const PERDAS = Object.keys(PERDER) as Perda[];

const ateODomingo = (nivel: ComLongao = 'avancado', corridas = 5) =>
  viver(depoisDoObjetivo(OBJETIVO, nivel, corridas), RECOMECO, DOMINGO);
const semOPrimeiro = (perda: Perda, nivel: ComLongao = 'avancado', corridas = 5) =>
  viver(PERDER[perda](ateODomingo(nivel, corridas)), DOMINGO, SEGUNDA);

describe('o teto não conta contra o longão (RN-122)', () => {
  it.each(PERDAS)(
    'CA-162: Avançado que %s o primeiro longão tem 12 km, e chega a 19,5',
    (perda) => {
      const estado = semOPrimeiro(perda);
      const { treinos, longaoKm, leveKm } = semanaEm(estado, SEGUNDA);
      const distancias = (tipo: Treino['tipo']) =>
        treinos!.filter((treino) => treino.tipo === tipo).map(({ distanciaKm }) => distanciaKm);
      expect(distancias('longao')).toEqual(perda === 'adiou' ? [12, 12] : [12]);
      expect(new Set(distancias('leve'))).toEqual(new Set([8]));
      expect({ longaoKm, leveKm }).toEqual({ longaoKm: 12, leveKm: 8 });
      expect(Math.max(...longoesDesde(estado, SEGUNDA).map(Number))).toBe(19.5);
    },
  );

  it.each(PERDAS)('CA-162: Intermediário que %s tem 8,5 km, e chega a 18', (perda) => {
    const longoes = longoesDesde(semOPrimeiro(perda, 'intermediario'), SEGUNDA).map(Number);
    expect([longoes[0], Math.max(...longoes)]).toEqual([8.5, 18]);
  });

  // Medidos no motor da `main` antes do teto (34290b1): a pessoa não faz o longão de 11/07 e faz o resto.
  it.each([
    [
      'iniciante',
      [
        ...[4.5, 5, 3.5, 5.5, 6, 6.5, 4.5, 7, 7.5, 8, 5.5, 8.5, 9, 9.5, 6.5, 10, 11, 12, 8, 13, 14],
        ...[15, 10.5, 16.5, 18, 19.5, 13.5, 10.5, null],
      ],
    ],
    [
      'intermediario',
      [8.5, 9, 6, 9.5, 10, 11, 7.5, 12, 13, 14, 9.5, 15, 16.5, 18, 12.5, 9.5, null],
    ],
    ['avancado', [12, 13, 9, 14, 15, 16.5, 11.5, 18, 19.5, 13.5, 10.5, null]],
  ] as const)('CA-163: %s tem os longões do motor sem o teto até o objetivo', (nivel, daMain) => {
    for (const corridas of [3, 5]) {
      for (const perda of PERDAS) {
        const estado = semOPrimeiro(perda, nivel, corridas);
        expect(longoesDesde(estado, SEGUNDA)).toEqual(daMain);
        // E continuam os mesmos quando as semanas viram.
        const fim = estado.plano!.respostas.dataDoObjetivo!;
        expect(longoesDesde(viver(estado, SEGUNDA, fim), SEGUNDA)).toEqual(daMain);
      }
    }
  });

  it('CA-163: quem fez o longão tem o plano da rodada 1', () => {
    const estado = viver(ateODomingo(), DOMINGO, SEGUNDA);
    expect(motivosDe(estado)).toEqual([]);
    expect(longoesDesde(estado, VOLTA)).toEqual([
      ...[18, 19.5, 21, 14.5, 23, 25, 27.5, 19, 30, 32, 22, 17.5, null],
    ]);
    const leves = [VOLTA, SEGUNDA, '2027-07-19'].map((dia) => semanaEm(estado, dia).leveKm);
    expect(leves).toEqual([5, 8, 11]);
  });

  it('CA-164: a semana mais leve conta, e o próximo longão é de 8 km', () => {
    const naVolta = viver(depoisDoObjetivo(OBJETIVO), RECOMECO, VOLTA);
    const maisLeve = mudar(naVolta, { tipo: 'semanaMaisLeve' }, VOLTA);
    expect(treinoEm(maisLeve, VOLTA)).toMatchObject({ distanciaKm: 3.5, distanciaSemTetoKm: 7.5 });
    const estado = viver(maisLeve, VOLTA, SEGUNDA, semLongao);
    expect(semanaEm(estado, SEGUNDA).longaoKm).toBe(8);
  });

  it('CA-164: depois de 14 dias sem correr, o longão é de 7,5 km, 70% de 11', () => {
    // Só as leves da primeira semana, e mais nada até a sexta 23/07.
    const estado = viver(ateODomingo(), DOMINGO, '2027-07-23', () => 'naoFeito');
    expect(motivosDe(estado)[0]).toMatchObject({ tipo: 'voltaAosPoucos', dias: 14, longaoKm: 7.5 });
    expect(treinoEm(estado, '2027-07-25', 'longao').distanciaKm).toBe(7.5);
  });

  it('CA-164: leve que não foi feita não sustenta longão nenhum', () => {
    const naVolta = viver(depoisDoObjetivo(OBJETIVO), RECOMECO, VOLTA);
    const estado = viver(naVolta, VOLTA, SEGUNDA, () => 'naoFeito');
    // Restam as de 5 km da recuperação, que valem o que têm.
    expect(semanaEm(estado, SEGUNDA).longaoKm).toBe(5.5);
    expect(motivosDe(estado).find(({ tipo }) => tipo === 'longaoMenor')).not.toHaveProperty(
      'pelaLeveSemTeto',
    );
  });

  it('a leve que mudou de dia vale pela semana de onde saiu', () => {
    // A de terça vai para a segunda seguinte, no lugar de uma de 8.
    const naTerca = viver(depoisDoObjetivo(OBJETIVO), RECOMECO, '2027-07-06');
    const { id } = treinoEm(naTerca, '2027-07-06', 'leve');
    const movida = mudar(naTerca, { tipo: 'mover', treinoId: id, para: SEGUNDA }, '2027-07-06');
    expect(treinoEm(movida, SEGUNDA)).toMatchObject({ distanciaKm: 5, distanciaSemTetoKm: 11 });
  });

  it('marcar depois que o longão foi feito desfaz a conta inteira', () => {
    const { id } = treinoEm(ateODomingo(), DOMINGO, 'longao');
    const semEle = semOPrimeiro('não fez');
    expect(semanaEm(semEle, SEGUNDA).longaoKm).toBe(12);
    const corrigido = valor(marcarFeito(semEle, id, em(SEGUNDA)));
    const feito = viver(ateODomingo(), DOMINGO, SEGUNDA);
    expect(corrigido.plano!.semanas).toEqual(feito.plano!.semanas);
  });

  it('o que a conta usa passa pelo aparelho, e a pessoa relida continua igual', () => {
    const estado = semOPrimeiro('adiou');
    expect(estado.emCurso!.medida).toMatchObject({ maiorCorridaKm: 5, maiorSemTetoKm: 11 });
    expect(valor(lerEstado(JSON.stringify(estado)))).toEqual(estado);
  });
});

describe('o app sabe o que a pessoa correu (RN-122)', () => {
  it('CA-166: o motivo guarda a corrida real, e que ela não explica os 12 km', () => {
    const doTeto = { tipo: 'longaoMenor', paraKm: 12, maiorCorridaKm: 5, pelaLeveSemTeto: true };
    expect(motivosDe(semOPrimeiro('adiou'))).toEqual([
      { ...doTeto, data: SEGUNDA, deKm: 18 },
      { ...doTeto, data: '2027-07-18', deKm: 19.5 },
      { tipo: 'prazoCurto', data: '2027-10-03' },
    ]);
  });

  it('UX-102: se a maior corrida real explica o limite, o motivo é o de antes', () => {
    const naVolta = viver(depoisDoObjetivo(OBJETIVO), RECOMECO, VOLTA);
    // Com a semana mais leve, o longão vai de 18 para 12,5 e é feito.
    const maisLeve = mudar(naVolta, { tipo: 'semanaMaisLeve' }, VOLTA);
    const [motivo] = motivosDe(viver(maisLeve, VOLTA, SEGUNDA));
    expect(motivo).toMatchObject({ tipo: 'longaoMenor', paraKm: 13.5, maiorCorridaKm: 12.5 });
    expect(motivo).not.toHaveProperty('pelaLeveSemTeto');
  });

  it('UX-105: o aviso de salto só vem depois de desfazer, e a diferença é sobre a corrida real', () => {
    const saltos = (estado: Estado) =>
      riscosEmVigor(estado.plano!, SEGUNDA, estado.anteriores).flatMap((risco) =>
        risco.motivo === 'longaoAcimaDoPasso' ? [[risco.data, risco.diferencaKm]] : [],
      );
    const adiou = semOPrimeiro('adiou');
    expect(saltos(adiou)).toEqual([]);
    expect(saltos(valor(desfazer(adiou, em(SEGUNDA))))).toEqual([
      [SEGUNDA, 13],
      // 19,5 contra as leves de 8 previstas antes dele, e não contra o longão que também passa.
      ['2027-07-18', 11.5],
    ]);
    // Antes de confirmar, passar o longão de 18 para segunda também conta da corrida real.
    const { id } = treinoEm(ateODomingo(), DOMINGO, 'longao');
    const { riscos } = verPrevia(
      ateODomingo(),
      { tipo: 'mover', treinoId: id, para: SEGUNDA },
      DOMINGO,
    );
    expect(riscos).toContainEqual(expect.objectContaining({ data: SEGUNDA, diferencaKm: 13 }));
  });
});

describe('ponto de partida de "Mudar o plano" (RN-122)', () => {
  const QUINTA = '2027-04-29';
  const naQuinta = () => viver(depoisDoObjetivo('2027-03-31'), '2027-04-01', QUINTA);

  it('CA-165: parte de 11 km, e guarda que a maior marcada foi de 5', () => {
    const respostas = respostasParaMudar(naQuinta(), QUINTA)!;
    expect(respostas).toMatchObject({
      corridaMaisLongaKm: 11,
      historico: { maiorCorridaKm: 5, maiorSemTetoKm: 11, partidaSemTetoKm: 11 },
    });
    const novo = comOutraIdade(naQuinta(), QUINTA);
    expect(longoesDesde(novo, '2027-05-03')[0]).toBe(11);
    expect(valor(lerEstado(JSON.stringify(novo)))).toEqual(novo);
  });

  it('UX-103: corrigido à mão, vale o corrigido', () => {
    const respostas = completas(
      mudarRespostas(respostasParaMudar(naQuinta(), QUINTA)!, { corridaMaisLongaKm: 5 }),
      QUINTA,
    );
    expect(parteDeLeveSemTeto(respostas)).toBe(false);
    const plano = planoDe(respostas);
    expect(plano.semanas.find(({ longaoKm }) => longaoKm !== null)!.longaoKm).toBe(5);
  });

  it('UX-109: o "Antes" e o "Depois" levam de onde veio cada número', () => {
    const daqui = respostasParaMudar(naQuinta(), QUINTA)!;
    const lados = (mudanca: RespostasParciais) => {
      const efeito = efeitoDaEdicao(naQuinta(), { ...daqui, ...mudanca }, QUINTA);
      if (efeito.tipo !== 'recomeca') throw new Error(efeito.tipo);
      return [efeito.antes, efeito.depois].map(parteDeLeveSemTeto);
    };
    expect(lados({ idade: 35 })).toEqual([true, true]);
    expect(lados({ corridaMaisLongaKm: 5 })).toEqual([true, false]);
  });

  it('a origem acompanha o número num segundo plano, e não vale para corrida feita', () => {
    const novo = comOutraIdade(naQuinta(), QUINTA);
    const deNovo = respostasParaMudar(viver(novo, QUINTA, '2027-05-02'), '2027-05-02')!;
    expect(deNovo.historico).toMatchObject({ maiorCorridaKm: 5, partidaSemTetoKm: 11 });
    // Com o longão de 11 feito, o número é dela.
    const depois = respostasParaMudar(viver(novo, QUINTA, '2027-05-10'), '2027-05-10')!;
    expect(depois.corridaMaisLongaKm).toBe(11);
    expect(depois.historico).not.toHaveProperty('partidaSemTetoKm');
  });

  it('UX-106: o número de que o plano partiu não vira corrida feita no motivo', () => {
    const novo = comOutraIdade(naQuinta(), QUINTA);
    const estado = viver(novo, QUINTA, '2027-05-17', semLongao);
    // As leves de 7,5 km ela fez; os 11, não.
    expect(motivosDe(estado)[0]).toMatchObject({
      ...{ tipo: 'longaoMenor', deKm: 13, paraKm: 12 },
      ...{ maiorCorridaKm: 7.5, pelaLeveSemTeto: true },
    });
  });

  it('UX-104: com 15 dias sem correr, o número tem o desconto da pausa', () => {
    const parou = viver(naQuinta(), QUINTA, '2027-05-13', () => null);
    const respostas = respostasParaMudar(parou, '2027-05-13')!;
    expect(respostas).toMatchObject({
      corridaMaisLongaKm: 7.5,
      historico: { maiorCorridaKm: 5, partidaSemTetoKm: 7.5, pausa: { dias: 15, km: 7.5 } },
    });
  });

  it('quem passa a dizer que começa do zero parte do mesmo número', () => {
    const respostas = completas(
      mudarRespostas(respostasParaMudar(naQuinta(), QUINTA)!, { nivel: 'naoPraticante' }),
      QUINTA,
    );
    expect(parteDeLeveSemTeto(respostas)).toBe(true);
    expect(longoesDe(planoDe(respostas).semanas)[0]).toBe(11);
  });
});

describe('os dias entre a recuperação e a volta (RN-123)', () => {
  /** A primeira semana com treino forte. */
  const primeiroForte = (respostas: RespostasParciais, hoje: DataISO) =>
    comDetalhe(planoDe(completas(respostas, hoje))).find(({ treinos }) =>
      treinos.some(({ tipo }) => FORTES.test(tipo)),
    )?.inicio;

  it('CA-167: trocar a idade no domingo antes da volta não muda a leve do dia nem adianta os fortes', () => {
    const hoje = '2027-07-04';
    const estado = viver(depoisDoObjetivo('2027-06-12'), OBJETIVO, hoje);
    expect(noDia(estado, hoje)).toEqual(['leve 5']);
    const novo = comOutraIdade(estado, hoje);
    expect(noDia(novo, hoje)).toEqual(['leve 5']);
    expect(novo.plano!.semanas[0]).toMatchObject({ tipo: 'entrada', leveKm: 5 });
    // Vale o que tem: não é o teto da volta que a segura.
    expect(treinoEm(novo, hoje)).not.toHaveProperty('distanciaSemTetoKm');
    const respostas = mudarRespostas(respostasParaMudar(estado, hoje)!, { idade: 35 });
    expect(primeiroForte(respostas, hoje)).toBe('2027-07-19');
  });

  /** Quem fez o objetivo e volta a montar um plano em `inicio`, sem outro no meio. */
  const voltando = (
    data: DataISO,
    distanciaKm: number,
    inicio: DataISO,
    nivel: Nivel,
    lembra = true,
  ): RespostasParciais => ({
    ...{ ...BASE, nivel, inicio, distanciaKm: 42.2, corridasPorSemana: 5, idade: 34 },
    ...(nivel === 'naoPraticante' ? {} : { corridaMaisLongaKm: LONGAO[nivel] }),
    historico: {
      ...{ maiorCorridaKm: 8, etapa: nivel === 'naoPraticante' ? 10 : null },
      ...(lembra ? { objetivoLongo: { data, distanciaKm } } : {}),
    },
  });

  it('CA-168: em qualquer dia do vão, em todo nível, só leves de até 5 km e nenhum forte antes da 3ª semana', () => {
    let dias = 0;
    for (const [distanciaKm, prazo] of [
      [10.1, 14],
      [42.2, 21],
    ] as const) {
      for (const data of diasDe('2027-06-07', '2027-06-13')) {
        const fim = somarDias(data, prazo);
        const volta = somarDias(domingoDe(fim), 1);
        for (const inicio of diasDe(somarDias(fim, 1), somarDias(volta, -1))) {
          dias += 1;
          for (const nivel of [
            'naoPraticante',
            'iniciante',
            'intermediario',
            'avancado',
          ] as const) {
            for (const objetivo of ['completar', 'semObjetivo'] as const) {
              const respostas = { ...voltando(data, distanciaKm, inicio, nivel), objetivo };
              const plano = planoDe(completas(respostas, inicio));
              const treinos = comDetalhe(plano).flatMap((semana) => semana.treinos);
              const doVao = treinos.filter((t) => t.data < volta && ehCorrida(t));
              expect(doVao.length).toBeGreaterThan(0);
              expect(doVao.every(({ distanciaKm: km }) => km! <= 5)).toBe(true);
              const cedo = treinos.filter((t) => t.data < somarDias(volta, 14));
              expect(cedo.filter(({ tipo }) => FORTES.test(tipo))).toEqual([]);
              // Longões, dias e data são os de quem não tem de que voltar.
              const sem = planoDe(
                completas(
                  { ...voltando(data, distanciaKm, inicio, nivel, false), objetivo },
                  inicio,
                ),
              );
              const essencia = ({ semanas, respostas: r }: typeof plano) => [
                r.dataDoObjetivo,
                semanas.map(({ longaoKm, corridas }) => [longaoKm, corridas]),
              ];
              expect(essencia(plano)).toEqual(essencia(sem));
            }
          }
        }
      }
    }
    // Segunda a sábado: 6, 5, 4, 3, 2 e 1. Domingo não tem vão.
    expect(dias).toBe(2 * 21);
  });

  it('CA-168: a quinta a caminho da volta de quem de fato mudou o plano', () => {
    const quinta = '2027-04-22';
    const estado = viver(depoisDoObjetivo('2027-03-31'), '2027-04-01', quinta);
    const pedidos = [
      planoNovo(estado, { idade: 35 }, quinta),
      planoNovo(estado, { objetivo: 'semObjetivo' }, quinta),
    ];
    for (const pedido of pedidos) {
      const leves = mudar(estado, pedido, quinta).plano!.semanas.map(({ leveKm }) => leveKm);
      expect(leves.slice(0, 3)).toEqual([5, 5, leves[2]]);
    }
  });

  it('CA-168: vale o que acabar por último, também num objetivo novo dentro da volta', () => {
    // Começa na 2ª semana da volta: as duas primeiras do plano vão até depois dela.
    expect(primeiroForte(voltando('2027-06-12', 42.2, SEGUNDA, 'avancado'), SEGUNDA)).toBe(
      '2027-07-26',
    );
    const curto: RespostasParciais = {
      ...voltando('2027-06-07', 42.2, '2027-06-30', 'avancado'),
      ...{ objetivo: 'melhorarTempo', distanciaKm: 5, dataDoObjetivo: SEGUNDA },
      tempoRecente: { distanciaKm: 5, segundos: 1500 },
    };
    expect(primeiroForte(curto, '2027-06-30')).toBeUndefined();
  });
});

describe('a leve maior que a pessoa traz (RN-114)', () => {
  it('CA-169: o app deixa, mostra a distância antes, e nenhum outro treino cresce', () => {
    const sexta = '2027-07-16';
    const estado = viver(ateODomingo(), DOMINGO, sexta);
    const { id } = treinoEm(estado, '2027-07-19', 'leve');
    // 11 km da 3ª semana no lugar dos 8 da 2ª.
    const opcao = opcoesDeDia(estado, id, em(sexta)).find(({ data }) => data === sexta);
    expect(opcao?.recusa).toBeNull();
    const pedido: Pedido = { tipo: 'mover', treinoId: id, para: sexta };
    const { dias } = verPrevia(estado, pedido, sexta);
    expect(dias[0]).toMatchObject({
      data: sexta,
      antes: [{ tipo: 'leve', distanciaKm: 8 }],
      depois: [{ tipo: 'leve', distanciaKm: 11 }],
    });
    const kmDe = ({ plano }: Estado) =>
      new Map(plano!.semanas.flatMap((s) => s.treinos ?? []).map((t) => [t.id, t.distanciaKm]));
    const [antes, depois] = [kmDe(estado), kmDe(mudar(estado, pedido, sexta))];
    for (const [treino, km] of depois) expect(km).toBe(antes.get(treino));
  });
});

describe('a leve sem o teto de uma proposta (RN-124)', () => {
  const respostas = () => estadoNaVolta().plano!.respostas;
  const estadoNaVolta = () => depoisDoObjetivo(OBJETIVO);
  const propor = (mudar: (semana: Semana) => Semana) => {
    const semanas = estruturarPlano(respostas());
    const comTreinos = semanas.map((semana, i) =>
      mudar(i < 4 ? detalharSemana(semana, semanas, respostas(), 'x') : semana),
    );
    return montarPlano(respostas(), { versao: 1, semanas: comTreinos }, em(RECOMECO));
  };
  const comLeve = (leveSemTetoKm: number) =>
    propor((semana) => (semana.inicio === VOLTA ? { ...semana, leveSemTetoKm } : semana));

  it.each([0, 4.5, 11.5, 1000])('CA-170: %s km numa semana de leve de 5 é recusada', (km) => {
    expect(comLeve(km)).toEqual({ ok: false, erro: 'incoerente' });
  });

  it('CA-170: dos 5 da semana aos 11 do nível, vale', () => {
    for (const km of [5, 8, 11]) expect(comLeve(km).ok).toBe(true);
  });

  it('a do treino sai da semana conferida, e não do provedor', () => {
    const mentira = valor(
      propor((semana) => ({
        ...semana,
        treinos: semana.treinos?.map((t) => ({ ...t, distanciaSemTetoKm: 1000 })) ?? null,
      })),
    );
    const certa = valor(propor((semana) => semana));
    expect(mentira).toEqual(certa);
    const daVolta = certa.semanas.find(({ inicio }) => inicio === VOLTA)!.treinos!;
    expect(daVolta.map(({ distanciaSemTetoKm }) => distanciaSemTetoKm)).toEqual([
      ...[11, 11, 11, 11, undefined],
    ]);
  });

  it('CA-170: plano salvo abre, na volta ou fora dela, com qualquer valor', () => {
    for (const leveSemTetoKm of [0, 1000]) {
      const estado = viver(estadoNaVolta(), RECOMECO, VOLTA);
      const semanas = estado.plano!.semanas.map((semana) => ({ ...semana, leveSemTetoKm }));
      const salvo = { ...estado, plano: { ...estado.plano!, semanas } };
      const lido = valor(lerEstado(JSON.stringify(salvo)));
      expect(lido).toEqual(salvo);
      expect(abrirODia(lido, em('2027-07-06')).plano).not.toBeNull();
      const { id } = treinosDoDia(lido, VOLTA)[0]!;
      expect(marcarNaoFeito(lido, id, em('2027-07-06')).ok).toBe(true);
    }
  });
});
