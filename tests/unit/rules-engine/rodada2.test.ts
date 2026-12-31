// Pendências da rodada 2 (P-70 a P-76, P-78, P-81, P-84, P-99 e P-100), com os exemplos de Produto.
import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  ajusteDaSemana,
  avisosDoSetup,
  desfazer,
  desmarcar,
  diasDe,
  iniciarPlano,
  marcarFeito,
  mudarRespostas,
  opcoesDeDia,
  pausaDeHoje,
  prever,
  primeiroLongao,
  recuperacaoDoPlano,
  recuperacaoInicial,
  respostasParaMudar,
  riscosEmVigor,
  semanaDoDia,
  semanasAnteriores,
  somarDias,
  sugerirPrazo,
  temSemanaSemTreinos,
  voltarParaOPlano,
  volumeDaSemana,
  type DataISO,
  type Estado,
  type MotivoDoAjuste,
  type Pedido,
  type RespostasParciais,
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
  PLANO_A,
  treinoEm,
  valor,
  verPrevia,
  viver,
} from './apoio';

const planoNovo = (estado: Estado, mudanca: RespostasParciais, hoje: DataISO): Pedido => ({
  tipo: 'planoNovo',
  plano: planoDe(completas(mudarRespostas(respostasParaMudar(estado, hoje)!, mudanca), hoje)),
});
/** Um plano depois do concluído, com as sugestões aceitas. */
const depoisDoConcluido = (estado: Estado, mudanca: RespostasParciais, hoje: DataISO): Estado => {
  const respostas = mudarRespostas(respostasParaMudar(estado, hoje)!, { inicio: hoje, ...mudanca });
  return abrirODia(iniciarPlano(estado, planoDe(completas(respostas, hoje))), em(hoje));
};
const abrirTodoDia = (estado: Estado, de: DataISO, ate: DataISO): Estado =>
  diasDe(de, ate).reduce((atual, dia) => abrirODia(atual, em(dia)), estado);
const semanaDe = (estado: Estado, segunda: DataISO) =>
  diasDe(segunda, somarDias(segunda, 6)).map((dia) => noDia(estado, dia).join(' + ') || '–');
const motivos = (estado: Estado, hoje: DataISO): readonly MotivoDoAjuste[] => {
  const descricao = ajusteDaSemana(estado, hoje)?.descricao;
  return descricao?.tipo === 'ajusteDaSemana' ? descricao.motivos : [];
};
const recusa = (estado: Estado, pedido: Pedido, hoje: DataISO) => {
  const resposta = prever(estado, pedido, em(hoje));
  return resposta.ok ? null : resposta.erro;
};

/** Intermediário, 42,2 km no domingo 13/06/2027, com 30 km de maior corrida antes. */
const MARATONA: RespostasParciais = {
  ...BASE,
  distanciaKm: 42.2,
  corridaMaisLongaKm: 12,
  inicio: '2027-01-04',
  dataDoObjetivo: '2027-06-13',
};
const DEPOIS = '2027-06-14';
const depoisDaMaratona = (() => {
  let guardado: Estado | null = null;
  return () => (guardado ??= viver(comecar(MARATONA), '2027-01-04', DEPOIS));
})();

describe('P-70: ponto de partida e recuperação (RN-15, RN-41 e CA-34)', () => {
  it('CA-34: depois da maratona, 7 semanas cheias: três de leves de 5 km e longões de 12', () => {
    const estado = depoisDaMaratona();
    const respostas = respostasParaMudar(estado, DEPOIS)!;
    expect(respostas).toMatchObject({
      corridaMaisLongaKm: 30,
      historico: { maiorCorridaKm: 30, objetivo: { data: '2027-06-13', distanciaKm: 42.2 } },
    });
    const parciais = mudarRespostas(respostas, { distanciaKm: 10, inicio: DEPOIS });
    expect(sugerirPrazo(parciais, DEPOIS)).toEqual({
      data: '2027-08-01',
      semanasCheias: 7,
      semanasDeRecuperacao: 3,
      daCaminhada: false,
      aPartirDeKm: 12,
    });
    const recuperacao = {
      semanas: 3,
      distanciaKm: 42.2,
      daCaminhada: false,
      ateOObjetivo: false,
    };
    expect(recuperacaoInicial(parciais, DEPOIS)).toEqual(recuperacao);

    const novo = depoisDoConcluido(estado, { distanciaKm: 10 }, DEPOIS);
    const plano = novo.plano!;
    expect(recuperacaoDoPlano(plano)).toEqual(recuperacao);
    expect(plano.semanas.map(({ tipo, longaoKm, leveKm }) => [tipo, longaoKm, leveKm])).toEqual([
      ['recuperacao', null, 5],
      ['recuperacao', null, 5],
      ['recuperacao', null, 5],
      // RN-112: as leves voltam em duas semanas.
      ['carga', 12, 5],
      ['carga', 12, 6.5],
      ['carga', 12, 8],
      ['objetivo', null, 5.5],
    ]);
    // A segunda-feira depois do domingo do objetivo já tem corrida: é o dia de início (RN-14).
    expect(semanaDe(novo, DEPOIS)).toEqual(['leve 5', '–', 'leve 5', '–', 'leve 5', '–', 'leve 5']);
    const recuperando = comDetalhe(plano).slice(0, 3);
    expect(new Set(recuperando.flatMap(({ treinos }) => treinos.map(({ tipo }) => tipo)))).toEqual(
      new Set(['leve']),
    );
    expect(plano.semanas.map(({ fase }) => fase).slice(0, 4)).toEqual(
      Array.from({ length: 4 }, () => 'base'),
    );
  });

  it('RN-21: as fases contam só as semanas depois da recuperação', () => {
    const com = (inicio: DataISO, historico?: RespostasParciais['historico']) =>
      planoDe(
        completas({
          ...{ ...BASE, inicio, distanciaKm: 21.1, dataDoObjetivo: '2027-08-29' },
          ...(historico ? { historico } : {}),
        }),
      ).semanas.map(({ fase }) => fase);
    const objetivo = { data: '2027-06-13', distanciaKm: 42.2 };
    const depois = com(DEPOIS, { maiorCorridaKm: 12, etapa: null, objetivo });
    expect(depois.slice(0, 3)).toEqual(['base', 'base', 'base']);
    // Três semanas depois, as fases são as de um plano que começasse ali.
    expect(depois.slice(3)).toEqual(com('2027-07-05'));

    // Mudar a data na quarta semana dá as mesmas fases de um plano que já nascesse com ela.
    const comData = (dataDoObjetivo: DataISO) =>
      depoisDoConcluido(depoisDaMaratona(), { distanciaKm: 21.1, dataDoObjetivo }, DEPOIS);
    const quarta = '2027-07-07';
    const adiado = mudar(
      viver(comData('2027-08-29'), DEPOIS, quarta),
      { tipo: 'mudarData', data: '2027-10-10' },
      quarta,
    );
    const fases = ({ plano }: Estado) => plano!.semanas.map(({ fase }) => fase);
    expect(fases(adiado)).toEqual(fases(comData('2027-10-10')));
  });

  it('sem ritmo do objetivo na semana do objetivo que cai na recuperação', () => {
    const plano = planoDe(
      completas(
        {
          ...BASE,
          objetivo: 'melhorarTempo',
          corridasPorSemana: 5,
          tempoRecente: { distanciaKm: 5, segundos: 1500 },
          inicio: DEPOIS,
          dataDoObjetivo: '2027-07-04',
          historico: {
            maiorCorridaKm: 30,
            etapa: null,
            objetivo: { data: '2027-06-13', distanciaKm: 42.2 },
          },
        },
        DEPOIS,
      ),
    );
    const { tipo, treinos } = comDetalhe(plano)[2]!;
    expect(tipo).toBe('objetivo');
    expect(new Set(treinos.map((treino) => treino.tipo))).toEqual(new Set(['leve', 'objetivo']));
  });

  it('RN-15: corrida marcada levanta o teto até o pico do objetivo novo', () => {
    const historico = { maiorCorridaKm: 30, etapa: null };
    const comMarcada: RespostasParciais = { ...BASE, corridaMaisLongaKm: 30, historico };
    const l0 = (respostas: RespostasParciais) =>
      [
        primeiroLongao(respostas),
        planoDe(completas({ ...respostas, inicio: '2027-01-04' })).semanas[0]!.longaoKm,
      ] as const;
    expect(l0(comMarcada)).toEqual([12, 12]);
    expect(l0({ ...comMarcada, distanciaKm: 21.1 })).toEqual([17, 17]);
    const { distanciaKm, ...semDistancia } = comMarcada;
    expect(distanciaKm).toBe(10);
    expect(l0({ ...semDistancia, objetivo: 'semObjetivo' })).toEqual([14, 14]);
    // Número informado não levanta o teto.
    expect(l0({ ...BASE, distanciaKm: 21.1, corridaMaisLongaKm: 30 })).toEqual([12, 12]);
  });

  it('P-83: o Avançado que informou 30 km parte de 18, também ao mudar só a idade', () => {
    const inicio = '2027-01-04';
    const estado = comecar({
      ...BASE,
      nivel: 'avancado',
      corridaMaisLongaKm: 30,
      distanciaKm: 42.2,
      inicio,
    });
    expect(estado.plano!.semanas[0]!.longaoKm).toBe(18);
    const novo = mudar(estado, planoNovo(estado, { idade: 40 }, inicio), inicio);
    expect(novo.plano!.respostas).toMatchObject({ corridaMaisLongaKm: 30, idade: 40 });
    expect(novo.plano!.semanas[0]!.longaoKm).toBe(18);
  });

  it('o objetivo não conta como corrida mais longa na virada nem no aviso (RN-39 e RK-7)', () => {
    // 5 km de maior corrida, 21,1 km no domingo, e "Mudar o plano" para 3 corridas depois.
    const curto = { ...BASE, inicio: '2027-01-04', distanciaKm: 21.1, corridaMaisLongaKm: 5 };
    const estado = viver(
      comecar({ ...curto, dataDoObjetivo: '2027-01-31' }),
      '2027-01-04',
      '2027-02-01',
    );
    expect(respostasParaMudar(estado, '2027-02-01')!.corridaMaisLongaKm).toBeLessThan(8);
    const novo = depoisDoConcluido(estado, { distanciaKm: 10 }, '2027-02-01');
    // Na quinta semana, o que vale são as corridas do plano novo, e não os 21,1 km.
    const depois = viver(novo, '2027-02-01', '2027-02-22', ({ tipo }) =>
      tipo === 'longao' ? 'naoFeito' : 'feito',
    );
    expect(depois.emCurso!.medida!.maiorCorridaKm).toBeLessThan(8);
  });

  it('a recuperação é por distância: 1 semana até 10 km, 2 até 30 e 3 acima', () => {
    const com = (distanciaKm: number, inicio: DataISO, dataDoObjetivo?: DataISO) =>
      recuperacaoInicial(
        {
          ...BASE,
          inicio,
          ...(dataDoObjetivo ? { dataDoObjetivo } : {}),
          historico: {
            maiorCorridaKm: 8,
            etapa: null,
            objetivo: { data: '2027-01-03', distanciaKm },
          },
        },
        '2027-01-04',
      );
    expect(com(10, '2027-01-04')!.semanas).toBe(1);
    expect(com(10.1, '2027-01-04')!.semanas).toBe(2);
    expect(com(30, '2027-01-04')!.semanas).toBe(2);
    expect(com(31, '2027-01-04')!.semanas).toBe(3);
    // Quarta: a de entrada conta. Sete dias depois do objetivo ainda é recuperação.
    expect(com(10, '2027-01-06')!.semanas).toBe(1);
    expect(com(31, '2027-01-06')!.semanas).toBe(3);
    expect(com(10, '2027-01-10')!.semanas).toBe(1);
    expect(com(10, '2027-01-11')).toBeNull();
    // Objetivo novo antes de a recuperação acabar.
    expect(com(42.2, '2027-01-04', '2027-01-17')).toMatchObject({ semanas: 2, ateOObjetivo: true });
    expect(com(42.2, '2027-01-04', '2027-01-31')).toMatchObject({
      semanas: 3,
      ateOObjetivo: false,
    });
    expect(recuperacaoInicial(BASE, '2027-01-04')).toBeNull();
    expect(
      recuperacaoInicial({ historico: { maiorCorridaKm: 0, etapa: null } }, '2027-01-04'),
    ).toBeNull();
  });

  it('objetivo não feito não abre recuperação; sem resposta, abre', () => {
    const cinco = { ...BASE, distanciaKm: 5, inicio: '2027-01-04', dataDoObjetivo: '2027-01-31' };
    const sem = viver(comecar(cinco), '2027-01-04', '2027-02-01', ({ tipo }) =>
      tipo === 'objetivo' ? null : 'feito',
    );
    expect(respostasParaMudar(sem, '2027-02-01')!.historico!.objetivo).toEqual({
      data: '2027-01-31',
      distanciaKm: 5,
    });
    const naoFez = viver(comecar(cinco), '2027-01-04', '2027-02-01', ({ tipo }) =>
      tipo === 'objetivo' ? 'naoFeito' : 'feito',
    );
    expect(respostasParaMudar(naoFez, '2027-02-01')!.historico).not.toHaveProperty('objetivo');
    // Oito dias depois dos 5 km, não há mais o que recuperar.
    expect(respostasParaMudar(sem, '2027-02-08')!.historico).not.toHaveProperty('objetivo');
  });

  it('mudar de novo no prazo mantém a recuperação, e adiar o objetivo também', () => {
    const novo = depoisDoConcluido(depoisDaMaratona(), { distanciaKm: 10 }, DEPOIS);
    const quarta = '2027-06-23';
    const segunda = viver(novo, DEPOIS, quarta);
    const outro = mudar(segunda, planoNovo(segunda, { corridasPorSemana: 3 }, quarta), quarta);
    expect(outro.plano!.semanas.slice(0, 3).map(({ tipo, longaoKm }) => [tipo, longaoKm])).toEqual([
      ['recuperacao', null],
      ['recuperacao', null],
      ['carga', 12],
    ]);
    const adiado = mudar(segunda, { tipo: 'mudarData', data: '2027-09-05' }, quarta);
    expect(adiado.plano!.semanas.slice(0, 4).map(({ tipo }) => tipo)).toEqual([
      'recuperacao',
      'recuperacao',
      'recuperacao',
      'carga',
    ]);
  });

  it('objetivo novo dentro da recuperação: véspera livre, leves curtas e nada forte', () => {
    const curto = depoisDoConcluido(
      depoisDaMaratona(),
      {
        objetivo: 'melhorarTempo',
        distanciaKm: 10,
        dataDoObjetivo: '2027-06-27',
        tempoRecente: { distanciaKm: 10, segundos: 3600 },
      },
      DEPOIS,
    );
    expect(curto.plano!.semanas.map(({ tipo }) => tipo)).toEqual(['recuperacao', 'objetivo']);
    expect(semanaDe(curto, '2027-06-21')).toEqual([
      ...['leve 5', '–', 'leve 5', '–', 'leve 5', '–', 'objetivo 10'],
    ]);
    // Entrada, recuperação e objetivo na mesma semana.
    const naSemana = depoisDoConcluido(
      depoisDaMaratona(),
      { distanciaKm: 5, inicio: '2027-06-16', dataDoObjetivo: '2027-06-20' },
      '2027-06-16',
    );
    expect(naSemana.plano!.semanas).toMatchObject([{ tipo: 'objetivo', leveKm: 5 }]);
  });

  it('segunda depois da recuperação não tem ritmo do objetivo: o domingo pode ter tido perna', () => {
    // Achado na varredura: recuperação até 31/01, com funcional no domingo, e objetivo em 06/02.
    const plano = planoDe(
      completas(
        {
          ...BASE,
          objetivo: 'melhorarTempo',
          distanciaKm: 15,
          idade: 60,
          atividades: { funcional: 6, ciclismo: 2 },
          inicio: '2027-01-16',
          dataDoObjetivo: '2027-02-06',
          historico: {
            maiorCorridaKm: 21,
            etapa: null,
            objetivo: { data: '2027-01-09', distanciaKm: 50 },
          },
        },
        '2027-01-16',
      ),
    );
    const treinos = comDetalhe(plano).flatMap((semana) => semana.treinos);
    const tipos = (dia: DataISO) =>
      treinos.filter(({ data }) => data === dia).map(({ tipo }) => tipo);
    expect(tipos('2027-01-31')).toEqual(['leve', 'funcional']);
    expect(tipos('2027-02-01')[0]).toBe('leve');
  });

  it('sem objetivo definido também começa pela recuperação', () => {
    const novo = depoisDoConcluido(depoisDaMaratona(), { objetivo: 'semObjetivo' }, DEPOIS);
    expect(
      novo.plano!.semanas.slice(0, 5).map(({ tipo, longaoKm, leveKm }) => [tipo, longaoKm, leveKm]),
    ).toEqual([
      ['recuperacao', null, 5],
      ['recuperacao', null, 5],
      ['recuperacao', null, 5],
      // Os 30 km saem dos 28 dias antes de o longão voltar: vale o teto do nível (P-130).
      ['carga', 12, 5],
      ['carga', 12, 6.5],
    ]);
  });

  it('corrida e caminhada: a recuperação fica na etapa em que a pessoa está', () => {
    const estado = viver(
      comecar({ ...PLANO_A, dataDoObjetivo: '2027-01-24' }),
      '2027-01-04',
      '2027-01-25',
    );
    const hoje = '2027-01-25';
    const parciais = mudarRespostas(respostasParaMudar(estado, hoje)!, { inicio: hoje });
    const etapa = parciais.historico!.etapa!;
    expect(recuperacaoInicial(parciais, hoje)).toMatchObject({ semanas: 1, daCaminhada: true });
    expect(primeiroLongao(parciais)).toBeNull();
    const { semanas } = depoisDoConcluido(estado, {}, hoje).plano!;
    expect(semanas.slice(0, 3).map((semana) => [semana.tipo, semana.etapa])).toEqual([
      ['recuperacao', etapa],
      ['carga', etapa],
      ['carga', etapa + 1],
    ]);
  });

  it('a semana de recuperação não recebe longão nem qualidade (RN-31, item 8)', () => {
    const novo = depoisDoConcluido(depoisDaMaratona(), { distanciaKm: 10 }, DEPOIS);
    const quinta = viver(novo, DEPOIS, '2027-07-04');
    const longao = treinoEm(quinta, '2027-07-11', 'longao');
    const naRecuperacao = opcoesDeDia(quinta, longao.id, em('2027-07-04'));
    expect(naRecuperacao[0]).toMatchObject({ data: '2027-07-04', recusa: 'semanaDeVolta' });
  });
});

describe('P-71: dois longões na semana (RN-39, RK-7 e CA-35)', () => {
  const hoje = '2027-02-21';
  const segunda = '2027-02-22';
  const semLongoes = () =>
    viver(
      comecar({
        ...BASE,
        corridaMaisLongaKm: 10,
        distanciaKm: 21.1,
        inicio: '2026-12-22',
        dataDoObjetivo: '2027-06-13',
      }),
      '2026-12-22',
      hoje,
      ({ data, tipo }) => (tipo === 'longao' && data >= '2027-01-31' ? 'naoFeito' : 'feito'),
    );

  it('CA-35: maior feita de 8 km, 8 na segunda e 13 no domingo: o domingo baixa para 8,5', () => {
    const estado = semLongoes();
    const { id, distanciaKm } = treinoEm(estado, hoje, 'longao');
    expect(distanciaKm).toBe(8);
    expect(treinoEm(estado, '2027-02-28', 'longao').distanciaKm).toBe(13);
    const movido = mudar(estado, { tipo: 'mover', treinoId: id, para: segunda }, hoje);
    // O RK-7 mede pelo que foi feito ou ainda está previsto, e não pelos longões perdidos.
    expect(riscosEmVigor(movido.plano!, hoje)).toContainEqual({
      codigo: 'RK-7',
      motivo: 'longaoAcimaDoPasso',
      data: '2027-02-28',
      diferencaKm: 5,
    });

    const virou = abrirODia(movido, em(segunda));
    expect(semanaDe(virou, segunda)).toEqual([
      ...['longao 8', '–', 'limiar 5.5', '–', 'leve 5.5', '–', 'longao 8.5'],
    ]);
    expect(motivos(virou, segunda)).toContainEqual({
      tipo: 'longaoMenor',
      data: '2027-02-28',
      deKm: 13,
      paraKm: 8.5,
      maiorCorridaKm: 8,
    });
  });

  it('os dois passam do limite: os dois baixam, com um motivo para cada um', () => {
    const estado = comecar({
      ...BASE,
      corridaMaisLongaKm: 12,
      distanciaKm: 21.1,
      inicio: '2027-01-04',
      dataDoObjetivo: '2027-05-02',
    });
    // Nenhum longão feito em 4 semanas; o de 31/01 vai para a segunda.
    const domingo = '2027-02-07';
    const perdidos = viver(estado, '2027-01-04', domingo, ({ tipo }) =>
      tipo === 'longao' ? 'naoFeito' : 'feito',
    );
    const { id } = treinoEm(perdidos, domingo, 'longao');
    const maior = perdidos.emCurso!.medida!.maiorCorridaKm;
    const movido = mudar(perdidos, { tipo: 'mover', treinoId: id, para: '2027-02-08' }, domingo);
    const virou = abrirODia(movido, em('2027-02-08'));
    const longoes = diasDe('2027-02-08', '2027-02-14')
      .flatMap((dia) => noDia(virou, dia))
      .filter((texto) => texto.startsWith('longao'));
    expect(longoes).toHaveLength(2);
    const maiorDaSemana = Math.max(...longoes.map((texto) => Number(texto.split(' ')[1])));
    expect(maiorDaSemana).toBeLessThanOrEqual(Math.max(maior * 1.1, maior + 0.5));
  });
});

describe('P-71: longão que veio de outra semana', () => {
  it('a semana refeita não o aumenta: só o longão dela muda', () => {
    const inicio = '2027-01-04';
    const domingo = '2027-01-31';
    const estado = viver(
      comecar({ ...BASE, inicio, distanciaKm: 21.1, dataDoObjetivo: '2027-06-13' }),
      inicio,
      domingo,
    );
    // Descarga de 6 km no domingo, levada para a segunda, com um longão de 9 no domingo seguinte.
    const { id, distanciaKm } = treinoEm(estado, domingo, 'longao');
    const segunda = '2027-02-01';
    const movido = mudar(estado, { tipo: 'mover', treinoId: id, para: segunda }, domingo);
    const encurtado = mudar(movido, { tipo: 'mudarData', data: '2027-04-04' }, domingo);
    expect(treinoEm(encurtado, segunda, 'longao').distanciaKm).toBe(distanciaKm);
    const { longaoKm } = semanaDoDia(encurtado.plano!, segunda)!;
    expect(treinoEm(encurtado, '2027-02-07', 'longao').distanciaKm).toBe(longaoKm);
    expect(longaoKm).toBeGreaterThan(distanciaKm!);
  });
});

describe('P-72 e P-99: a prévia (RN-42.2, RN-46 e CA-36)', () => {
  const QUA = '2027-01-13';
  const respostas: RespostasParciais = {
    ...BASE,
    distanciaKm: 21.1,
    inicio: '2026-12-28',
    dataDoObjetivo: '2027-06-13',
    atividades: { superiores: 2, inferiores: 1 },
  };
  const naQuarta = () => viver(comecar(respostas), '2026-12-28', QUA);

  it('CA-36: data nova no domingo desta semana mostra cada dia que muda, com antes e depois', () => {
    const previa = verPrevia(naQuarta(), { tipo: 'mudarData', data: '2027-01-17' }, QUA);
    const resumo = previa.dias.map(({ data, antes, depois }) => [
      data,
      antes.map(({ tipo, distanciaKm }) => `${tipo} ${distanciaKm ?? ''}`.trim()),
      depois.map(({ tipo, distanciaKm }) => `${tipo} ${distanciaKm ?? ''}`.trim()),
    ]);
    const daSemana = resumo.filter(([data]) => data! <= '2027-01-17');
    expect(daSemana).toEqual([
      [QUA, ['progressivo 5.5'], ['leve 3.5']],
      ['2027-01-14', ['inferiores'], ['superiores']],
      ['2027-01-15', ['leve 5.5'], ['leve 3.5']],
      ['2027-01-17', ['longao 8.5'], ['objetivo 21.1']],
    ]);
    // Os dias já detalhados da semana que vem deixam de existir, e isso também aparece.
    const proxima = resumo.filter(([data]) => data! > '2027-01-17');
    expect(proxima.length).toBeGreaterThan(0);
    expect(proxima.every(([, , depois]) => depois!.length === 0)).toBe(true);
  });

  it('dia que continua igual não aparece, nem com data nova nem com plano novo', () => {
    const estado = naQuarta();
    for (const pedido of [
      { tipo: 'mudarData', data: '2027-01-17' },
      planoNovo(estado, { idade: 40 }, QUA),
    ] as Pedido[]) {
      for (const { antes, depois } of verPrevia(estado, pedido, QUA).dias) {
        const semId = (treinos: typeof antes) => treinos.map((treino) => ({ ...treino, id: '' }));
        expect(semId(antes)).not.toEqual(semId(depois));
      }
    }
  });

  it('P-99: as semanas dos dois lados contam do começo do plano novo', () => {
    const estado = naQuarta();
    const previa = verPrevia(estado, planoNovo(estado, { corridasPorSemana: 3 }, QUA), QUA);
    // Semana 3 de 24: faltam 22 para a mesma data, nos dois lados.
    expect(previa.plano).toMatchObject({ antes: { semanas: 22 }, depois: { semanas: 22 } });
    const data = verPrevia(estado, { tipo: 'mudarData', data: '2027-06-27' }, QUA);
    expect(data.plano).toMatchObject({ antes: { semanas: 24 }, depois: { semanas: 26 } });
  });
});

describe('P-73 e P-84: semanas anteriores (RN-40, RN-53 e CA-37)', () => {
  const inicio = '2027-01-04';
  const hoje = '2027-01-25';

  it('CA-37: três semanas feitas e plano novo: elas continuam lá, com as 12 corridas', () => {
    const estado = viver(comecar({ ...BASE, inicio, dataDoObjetivo: '2027-05-02' }), inicio, hoje);
    const novo = mudar(estado, planoNovo(estado, { corridasPorSemana: 3 }, hoje), hoje);
    const lista = semanasAnteriores(novo, hoje);
    expect(lista).toHaveLength(1);
    expect(lista[0]).toMatchObject({ atual: false, inicio, fim: '2027-01-24' });
    expect(lista[0]!.semanas.map((semana) => semana.inicio)).toEqual([
      '2027-01-18',
      '2027-01-11',
      '2027-01-04',
    ]);
    const feitas = (de: Estado) =>
      semanasAnteriores(de, hoje)
        .flatMap(({ semanas }) => semanas)
        .reduce((soma, semana) => soma + volumeDaSemana(semana).corridasFeitas, 0);
    expect(feitas(novo)).toBe(12);
    const { id } = treinoEm(novo, '2027-01-13');
    expect(feitas(valor(desmarcar(novo, id, em(hoje))))).toBe(11);
  });

  it('plano trocado no meio da semana: cada um mostra os seus dias, e só depois que ela acaba', () => {
    const quinta = '2027-01-14';
    const estado = viver(
      comecar({ ...BASE, inicio, dataDoObjetivo: '2027-05-02' }),
      inicio,
      quinta,
    );
    const novo = mudar(estado, planoNovo(estado, { corridasPorSemana: 3 }, quinta), quinta);
    // Na semana atual, os dias dos dois estão juntos em "Esta semana".
    expect(semanasAnteriores(novo, quinta)).toMatchObject([
      { atual: false, semanas: [{ numero: 1 }] },
    ]);
    const segunda = '2027-01-18';
    expect(semanasAnteriores(viver(novo, quinta, segunda), segunda)).toMatchObject([
      { atual: true, semanas: [{ numero: 1, inicio: quinta, fim: '2027-01-17' }] },
      {
        atual: false,
        semanas: [{ numero: 2, inicio: '2027-01-11', fim: '2027-01-13' }, { numero: 1 }],
      },
    ]);
  });

  it('sem plano, ou na primeira semana, não há o que mostrar', () => {
    const estado = comecar({ ...BASE, inicio });
    expect(semanasAnteriores(estado, inicio)).toEqual([]);
    expect(semanasAnteriores({ ...estado, plano: null }, inicio)).toEqual([]);
  });

  it('plano novo que só começa amanhã: hoje, tudo do antigo já está nas anteriores', () => {
    const domingo = '2027-01-24';
    const estado = viver(
      comecar({ ...BASE, inicio, dataDoObjetivo: '2027-05-02' }),
      inicio,
      domingo,
    );
    const { id } = treinoEm(estado, domingo);
    const feito = valor(marcarFeito(estado, id, em(domingo)));
    const novo = mudar(feito, planoNovo(feito, { corridasPorSemana: 3 }, domingo), domingo);
    expect(novo.plano!.respostas.inicio).toBe('2027-01-25');
    expect(semanasAnteriores(novo, domingo)[0]!.fim).toBe(domingo);
  });

  it('CA-41: 30 dias com o app fechado levam a informar a corrida, e o plano parte dela', () => {
    const estado = viver(
      comecar({ ...BASE, inicio, distanciaKm: 21.1, dataDoObjetivo: '2027-06-13' }),
      inicio,
      hoje,
    );
    expect(temSemanaSemTreinos(estado, hoje)).toBe(false);
    const volta = '2027-02-24';
    const aberto = abrirODia(estado, em(volta));
    expect(pausaDeHoje(aberto, volta)).toEqual({ dias: 31, faixa: 3 });
    expect(temSemanaSemTreinos(aberto, volta)).toBe(true);
    expect(motivos(aberto, volta)[0]).toMatchObject({ tipo: 'paradaLonga' });
    const respostas = respostasParaMudar(aberto, volta)!;
    expect(respostas).toMatchObject({ corridaMaisLongaKm: 0, historico: { maiorCorridaKm: 0 } });
    const novo = mudar(aberto, planoNovo(aberto, { corridaMaisLongaKm: 10 }, volta), volta);
    expect(novo.plano!.semanas[1]!.longaoKm).toBe(10);
    expect(ajusteDaSemana(novo, volta)).toBeNull();
    // Marcou tudo, com o app aberto toda semana: o caminho são as semanas anteriores.
    expect(temSemanaSemTreinos(abrirTodoDia(estado, hoje, volta), volta)).toBe(false);
  });
});

describe('P-74: o aviso vale enquanto o plano está como ele diz (RN-39 e CA-38)', () => {
  const segunda = '2027-02-08';
  const DOM = '2027-02-14';
  const respostas: RespostasParciais = {
    ...BASE,
    corridaMaisLongaKm: 10,
    distanciaKm: 21.1,
    inicio: '2027-01-04',
    dataDoObjetivo: '2027-05-02',
  };
  const comAviso = () =>
    viver(comecar(respostas), '2027-01-04', segunda, ({ tipo, data }) =>
      tipo === 'longao' && data >= '2027-01-11' ? 'naoFeito' : 'feito',
    );
  const longaoDoAviso = (estado: Estado) => {
    const motivo = motivos(estado, segunda).find(({ tipo }) => tipo === 'longaoMenor');
    return motivo?.tipo === 'longaoMenor' ? motivo : null;
  };

  it('CA-38: some inteiro com plano novo, data nova, longão movido, tirado ou mais curto', () => {
    const estado = comAviso();
    const aviso = longaoDoAviso(estado)!;
    expect(treinoEm(estado, aviso.data).distanciaKm).toBe(aviso.paraKm);
    const { id } = treinoEm(estado, DOM, 'longao');
    const pedidos: Pedido[] = [
      planoNovo(estado, { corridasPorSemana: 3 }, segunda),
      { tipo: 'mudarData', data: '2027-05-30' },
      { tipo: 'mover', treinoId: id, para: '2027-02-13' },
      { tipo: 'tirar', treinoId: id, encaixar: false },
      { tipo: 'semanaMaisLeve' },
    ];
    for (const pedido of pedidos) {
      const depois = mudar(estado, pedido, segunda);
      expect(ajusteDaSemana(depois, segunda)).toBeNull();
      // O registro fica, e desfazer a mudança devolve o aviso.
      const automaticas = (de: Estado) => de.mudancas.filter(({ automatica }) => automatica);
      expect(automaticas(depois)).toEqual(automaticas(estado));
      expect(longaoDoAviso(valor(desfazer(depois, em(segunda))))).toEqual(aviso);
    }
  });

  it('mexer em outro treino não o tira, e desfazer o ajuste, sim', () => {
    const estado = comAviso();
    const { id } = treinoEm(estado, '2027-02-12');
    const depois = mudar(estado, { tipo: 'mover', treinoId: id, para: '2027-02-11' }, segunda);
    expect(longaoDoAviso(depois)).toEqual(longaoDoAviso(estado));
    expect(ajusteDaSemana(valor(desfazer(estado, em(segunda))), segunda)).toBeNull();
  });

  it('um plano que veio depois do concluído, na mesma semana, não herda o aviso', () => {
    // Sem correr desde 31/01, o ritmo do objetivo de terça vira leve. O objetivo é no sábado.
    const curto: RespostasParciais = {
      ...respostas,
      objetivo: 'melhorarTempo',
      corridasPorSemana: 5,
      dataDoObjetivo: '2027-02-13',
      tempoRecente: { distanciaKm: 5, segundos: 1680 },
    };
    const estado = viver(comecar(curto), '2027-01-04', DOM, ({ data }) =>
      data <= '2027-01-31' ? 'feito' : null,
    );
    expect(estado.mudancas[0]).toMatchObject({ automatica: true, data: segunda });
    const novo = depoisDoConcluido(estado, { dataDoObjetivo: '2027-04-04' }, DOM);
    expect(ajusteDaSemana(novo, DOM)).toBeNull();
  });

  it('a parada de 28 dias fica depois da data nova, sem a frase do prazo', () => {
    const parou = '2027-02-14';
    const volta = '2027-03-15';
    const estado = abrirTodoDia(viver(comecar(respostas), '2027-01-04', parou), parou, volta);
    const antes = motivos(estado, volta).map(({ tipo }) => tipo);
    expect(antes[0]).toBe('paradaLonga');
    const depois = mudar(estado, { tipo: 'mudarData', data: '2027-05-09' }, volta);
    expect(motivos(depois, volta).map(({ tipo }) => tipo)).toEqual(['paradaLonga']);
    // Correr tira o aviso de volta.
    const { id } = treinoEm(depois, volta);
    expect(ajusteDaSemana(valor(marcarFeito(depois, id, em(volta))), volta)).toBeNull();
  });
});

describe('P-75: nenhuma mudança devolve o que a pausa tirou (RN-40 e CA-39)', () => {
  const PARADA = '2027-02-14';
  const respostas: RespostasParciais = {
    ...BASE,
    distanciaKm: 21.1,
    inicio: '2027-01-04',
    dataDoObjetivo: '2027-06-13',
  };
  /** Última corrida em `PARADA`, com o app aberto todo dia até `hoje`. */
  const parado = (hoje: DataISO, com: RespostasParciais = respostas) => {
    const estado = viver(comecar(com), com.inicio!, somarDias(PARADA, 1));
    expect(treinoEm(estado, PARADA)).toMatchObject({ situacao: 'feito' });
    return abrirTodoDia(estado, somarDias(PARADA, 1), hoje);
  };
  const corridas = (estado: Estado, de: DataISO, ate: DataISO): Treino[] =>
    (['plano'] as const)
      .flatMap((campo) => estado[campo]!.semanas.flatMap(({ treinos }) => treinos ?? []))
      .filter(({ data, distanciaKm }) => distanciaKm !== null && data >= de && data <= ate);

  it('CA-39: 37 dias parado e objetivo em uma semana: só leves de 3 km, véspera livre e RK-1', () => {
    const hoje = '2027-03-23';
    const estado = parado(hoje);
    expect(pausaDeHoje(estado, hoje)).toEqual({ dias: 37, faixa: 3 });
    const previa = verPrevia(estado, { tipo: 'mudarData', data: '2027-03-30' }, hoje);
    expect(previa.riscos).toContainEqual(expect.objectContaining({ codigo: 'RK-1' }));
    const depois = mudar(estado, previa.pedido, hoje);
    expect(diasDe('2027-03-24', '2027-03-30').map((dia) => noDia(depois, dia).join())).toEqual([
      ...['leve 3', '', 'leve 3', '', 'leve 3', '', 'objetivo 21.1'],
    ]);
    // Na segunda, a semana do objetivo continua igual.
    const virou = abrirODia(depois, em('2027-03-29'));
    expect(noDia(virou, '2027-03-29')).toEqual([]);
  });

  it.each([1, 2, 3, 4, 5, 6, 7, 10, 13, 20, 40, 90])(
    'com 7, 15, 23 e 30 dias parado, data nova em %i dias não traz treino forte',
    (emDias) => {
      for (const dias of [7, 9, 15, 23, 30]) {
        const hoje = somarDias(PARADA, dias);
        const estado = parado(hoje);
        const data = somarDias(hoje, emDias);
        if (recusa(estado, { tipo: 'mudarData', data }, hoje) !== null) continue;
        const depois = mudar(estado, { tipo: 'mudarData', data }, hoje);
        const domingo = semanaDoDia(depois.plano!, hoje)!.fim;
        const daSemana = corridas(depois, hoje, domingo).filter(({ tipo }) => tipo !== 'objetivo');
        const fortes = ['progressivo', 'limiar', 'intervalado', 'ritmoDoObjetivo'];
        expect(daSemana.filter(({ tipo }) => fortes.includes(tipo))).toEqual([]);
        const maior = Math.max(0, ...daSemana.map(({ distanciaKm }) => distanciaKm!));
        const antes = Math.max(
          ...corridas(estado, somarDias(hoje, -7), somarDias(hoje, 6)).map((t) => t.distanciaKm!),
        );
        expect(maior).toBeLessThanOrEqual(dias >= 28 ? 3 : antes);
      }
    },
  );

  it('objetivo na semana que vem, depois de 28 dias: ela também só tem leves de 3 km', () => {
    const hoje = '2027-03-15';
    const melhorar: RespostasParciais = {
      ...respostas,
      objetivo: 'melhorarTempo',
      distanciaKm: 10,
      tempoRecente: { distanciaKm: 5, segundos: 1680 },
    };
    const estado = parado(hoje, melhorar);
    const depois = mudar(estado, { tipo: 'mudarData', data: '2027-03-28' }, hoje);
    expect(semanaDe(depois, '2027-03-22')).toEqual([
      ...['leve 3', '–', 'leve 3', '–', 'leve 3', '–', 'objetivo 10'],
    ]);
  });

  it('CA-19: 15 dias parado e plano novo: de 9 km, ele parte de 6', () => {
    // Longão de 9 km em 24/01, descarga em 31/01 e depois mais nada.
    const inicio = '2027-01-04';
    const hoje = '2027-02-15';
    const estado = abrirTodoDia(
      viver(comecar({ ...respostas, inicio, corridaMaisLongaKm: 8.5 }), inicio, '2027-02-01'),
      '2027-02-01',
      hoje,
    );
    const maior = Math.max(...corridas(estado, inicio, '2027-01-31').map((t) => t.distanciaKm!));
    expect(maior).toBe(9);
    const atuais = respostasParaMudar(estado, hoje)!;
    expect(atuais).toMatchObject({
      corridaMaisLongaKm: 6,
      historico: { maiorCorridaKm: 9, pausa: { dias: 15, km: 6, voltouEtapa: false } },
    });
    const novo = mudar(estado, planoNovo(estado, { corridasPorSemana: 3 }, hoje), hoje);
    expect(novo.plano!.semanas[0]!.longaoKm).toBe(6);
    // Mudar de novo no dia seguinte não devolve os 9 km, nem tira mais 30%.
    const amanha = somarDias(hoje, 1);
    const aberto = abrirODia(novo, em(amanha));
    expect(respostasParaMudar(aberto, amanha)).toMatchObject({
      corridaMaisLongaKm: 6,
      historico: { pausa: { dias: 16, km: 6 } },
    });
    // Corrigido à mão, vale como informado, também na mudança seguinte.
    const corrigido = mudar(estado, planoNovo(estado, { corridaMaisLongaKm: 9 }, hoje), hoje);
    expect(corrigido.plano!.semanas[0]!.longaoKm).toBe(9);
    const doCorrigido = respostasParaMudar(abrirODia(corrigido, em(amanha)), amanha)!;
    expect(doCorrigido.corridaMaisLongaKm).toBe(9);
    expect(doCorrigido.historico).not.toHaveProperty('pausa');
  });

  it('sem nada marcado, 70% do que o plano usou, e não do número informado', () => {
    const inicio = '2027-01-04';
    const hoje = '2027-01-19';
    const estado = abrirTodoDia(
      comecar({ ...BASE, distanciaKm: 21.1, corridaMaisLongaKm: 30, inicio }),
      inicio,
      hoje,
    );
    expect(respostasParaMudar(estado, hoje)).toMatchObject({
      corridaMaisLongaKm: 8,
      historico: { maiorCorridaKm: 0, etapa: null },
    });
  });

  it('corrida e caminhada: 15 dias parado, o plano novo volta uma etapa, e só uma', () => {
    const hoje = '2027-02-15';
    const estado = abrirTodoDia(
      viver(comecar(PLANO_A), '2027-01-04', '2027-02-01'),
      '2027-02-01',
      hoje,
    );
    expect(motivos(estado, hoje)[0]).toMatchObject({ tipo: 'voltaAosPoucos', etapa: 4 });
    const atuais = respostasParaMudar(estado, hoje)!;
    expect(atuais.historico).toEqual({
      maiorCorridaKm: expect.any(Number),
      etapa: 4,
      pausa: { dias: 15, km: null, voltouEtapa: true },
    });
    const novo = mudar(estado, planoNovo(estado, { idade: 40 }, hoje), hoje);
    expect(novo.plano!.semanas[0]!.etapa).toBe(4);
    const amanha = somarDias(hoje, 1);
    expect(respostasParaMudar(abrirODia(novo, em(amanha)), amanha)!.historico).toMatchObject({
      etapa: 4,
      pausa: { voltouEtapa: false },
    });
    // A data nova também não devolve a etapa.
    const perto = mudar(estado, { tipo: 'mudarData', data: '2027-02-21' }, hoje);
    const { etapa } = semanaDoDia(perto.plano!, hoje)!;
    expect(etapa).toBeLessThanOrEqual(4);
  });

  it('treino forte de outra semana não entra na semana de volta', () => {
    const hoje = '2027-02-11';
    const estado = viver(comecar(respostas), '2027-01-04', hoje, ({ data }) =>
      data <= '2027-02-04' ? 'feito' : null,
    );
    expect(pausaDeHoje(estado, hoje)).toEqual({ dias: 8, faixa: 1 });
    const forte = corridas(estado, '2027-02-15', '2027-02-21').find(
      ({ tipo }) => tipo !== 'leve' && tipo !== 'longao',
    )!;
    const opcoes = opcoesDeDia(estado, forte.id, em(hoje));
    const [destaSemana, daProxima] = [false, true].map((proxima) =>
      opcoes.filter(({ semanaQueVem }) => semanaQueVem === proxima),
    );
    expect(destaSemana!.map((opcao) => opcao.recusa)).toEqual(
      Array.from({ length: 4 }, () => 'semanaDeVolta'),
    );
    expect(daProxima!.some((opcao) => opcao.recusa === null)).toBe(true);
  });

  it('treino forte tirado antes da pausa volta como leve, ao desfazer ou ao voltar ao plano', () => {
    // Na segunda, 5 dias sem correr; na quarta, 7. O treino forte da semana é o de quarta.
    const segunda = '2027-02-15';
    const quarta = '2027-02-17';
    const estado = viver(comecar(respostas), '2027-01-04', segunda, ({ data }) =>
      data <= '2027-02-10' ? 'feito' : null,
    );
    const { id, tipo, distanciaKm } = corridas(estado, quarta, quarta)[0]!;
    expect(tipo).toBe('progressivo');
    const tirado = mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, segunda);
    const aberto = abrirTodoDia(tirado, segunda, quarta);
    expect(pausaDeHoje(aberto, quarta).faixa).toBe(1);
    const volta = valor(desfazer(aberto, em(quarta)));
    expect(treinoEm(volta, quarta)).toMatchObject({ tipo: 'leve', distanciaKm });

    // Com outra mudança por cima, o caminho é "Voltar para o plano" (P-04).
    const { id: leve } = treinoEm(tirado, '2027-02-19');
    const outra = mudar(tirado, { tipo: 'mover', treinoId: leve, para: '2027-02-18' }, segunda);
    const depois = valor(voltarParaOPlano(abrirTodoDia(outra, segunda, quarta), id, em(quarta)));
    expect(treinoEm(depois, quarta)).toMatchObject({ tipo: 'leve', distanciaKm });
  });

  it('data nova na descarga: a semana que vem não recomeça acima de onde a pausa a deixou', () => {
    // 10 km no domingo 21/02 do plano, mas a última corrida foi em 08/02.
    const hoje = '2027-02-24';
    const estado = abrirTodoDia(
      viver(comecar(respostas), '2027-01-04', '2027-02-10'),
      '2027-02-10',
      hoje,
    );
    expect(pausaDeHoje(estado, hoje).faixa).toBe(2);
    const longoes = (de: Estado) =>
      de.plano!.semanas.slice(6, 9).map(({ tipo, longaoKm }) => [tipo, longaoKm]);
    const esperado = [
      ['carga', 10],
      ['descarga', 6],
      ['carga', 6.5],
    ];
    expect(longoes(estado)).toEqual(esperado);
    const adiado = mudar(estado, { tipo: 'mudarData', data: '2027-07-04' }, hoje);
    expect(longoes(adiado)).toEqual(esperado);
  });

  it('data nova na semana do objetivo: a carga volta de 70% da maior, e não de onde estava', () => {
    // Objetivo em 28/02 e 14 dias sem correr na segunda, 22/02. A última carga foi de 16,5 km.
    const hoje = '2027-02-22';
    const perto = { ...respostas, corridaMaisLongaKm: 12, dataDoObjetivo: '2027-02-28' };
    const estado = abrirTodoDia(
      viver(comecar(perto), '2027-01-04', '2027-02-08'),
      '2027-02-08',
      hoje,
    );
    expect(estado.emCurso!.medida).toMatchObject({ faixa: 2, maiorAntesDaPausaKm: 15 });
    const adiado = mudar(estado, { tipo: 'mudarData', data: '2027-06-13' }, hoje);
    // 70% de 15 são 10,5, e a carga seguinte sobe um passo.
    expect(semanaDoDia(adiado.plano!, '2027-03-01')).toMatchObject({
      tipo: 'carga',
      longaoKm: 11.5,
    });
  });

  it('treino forte sem resposta não se encaixa na semana de volta (RN-43)', () => {
    // Última corrida na quarta 10/02; o treino forte de quarta 17/02 ficou sem resposta.
    const quinta = '2027-02-18';
    const estado = viver(comecar(respostas), '2027-01-04', '2027-02-17', ({ data }) =>
      data <= '2027-02-11' ? 'feito' : null,
    );
    // Sem abrir na quarta, o treino forte dela não virou leve.
    const segunda = viver(comecar(respostas), '2027-01-04', '2027-02-16', ({ data }) =>
      data <= '2027-02-11' ? 'feito' : null,
    );
    expect(treinoEm(estado, '2027-02-17').tipo).toBe('leve');
    const { id, tipo } = treinoEm(segunda, '2027-02-17');
    expect(tipo).toBe('progressivo');
    const aberto = abrirODia(segunda, em(quinta));
    expect(pausaDeHoje(aberto, quinta).faixa).toBe(1);
    expect(recusa(aberto, { tipo: 'tirar', treinoId: id, encaixar: true }, quinta)).toBe(
      'semanaDeVolta',
    );
  });

  it('com 14 dias sem marcar nada, treino sem resposta não conta para a etapa do plano novo', () => {
    // Última corrida na terça 02/02, na etapa 5. As semanas das etapas 5 e 6 ficaram sem resposta.
    const hoje = '2027-02-16';
    const estado = viver(comecar(PLANO_A), '2027-01-04', hoje, ({ data }) =>
      data <= '2027-02-02' ? 'feito' : null,
    );
    expect(respostasParaMudar(estado, hoje)!.historico).toMatchObject({
      etapa: 4,
      pausa: { dias: 14, voltouEtapa: true },
    });
    // A mesma etapa em que a semana de volta do plano atual ficou.
    expect(semanaDoDia(estado.plano!, hoje)!.etapa).toBe(4);
  });

  it('quem já passou da última etapa não volta à primeira ao mudar o plano duas vezes', () => {
    const hoje = '2027-03-08';
    const estado = viver(comecar(PLANO_A), '2027-01-04', hoje);
    expect(respostasParaMudar(estado, hoje)!.historico!.etapa).toBe(10);
    const novo = mudar(estado, planoNovo(estado, { idade: 40 }, hoje), hoje);
    expect(novo.plano!.semanas[0]).toMatchObject({ etapa: null, longaoKm: 4 });
    const outro = mudar(novo, planoNovo(novo, { idade: 41 }, hoje), hoje);
    expect(outro.plano!.semanas[0]).toMatchObject({ etapa: null, longaoKm: 4 });
  });

  it('na recuperação, a etapa que a pausa baixou ainda está por cumprir', () => {
    // Maratona caminhando e correndo, e 15 dias sem correr no plano seguinte.
    const historico = {
      maiorCorridaKm: 0.9,
      etapa: 5,
      objetivo: { data: '2027-01-03', distanciaKm: 42.2 },
    };
    const inicio = '2027-01-04';
    const hoje = '2027-01-19';
    const estado = abrirTodoDia(comecar({ ...PLANO_A, inicio, historico }), inicio, hoje);
    const etapas = (de: Estado) =>
      de.plano!.semanas.slice(0, 5).map(({ tipo, etapa }) => [tipo, etapa]);
    expect(etapas(estado)).toEqual([
      ['recuperacao', 5],
      ['recuperacao', 5],
      ['recuperacao', 4],
      ['carga', 4],
      ['carga', 5],
    ]);
    const adiado = mudar(estado, { tipo: 'mudarData', data: '2027-05-02' }, hoje);
    expect(etapas(adiado)).toEqual(etapas(estado));
  });
});

describe('P-76: vizinho do plano anterior (RN-42.3 e RK-7)', () => {
  it('longão de domingo no plano antigo: outro na segunda avisa, e o encaixe não a oferece', () => {
    const respostas = {
      ...BASE,
      distanciaKm: 21.1,
      inicio: '2027-01-04',
      dataDoObjetivo: '2027-06-13',
    };
    const segunda = '2027-02-01';
    for (const marca of ['feito', null] as const) {
      const estado = viver(comecar(respostas), '2027-01-04', segunda, ({ data }) =>
        data === '2027-01-31' ? marca : 'feito',
      );
      const novo = mudar(estado, planoNovo(estado, { idade: 40 }, segunda), segunda);
      const longao = treinoEm(novo, '2027-02-07', 'longao');
      const previa = verPrevia(
        novo,
        { tipo: 'mover', treinoId: longao.id, para: segunda },
        segunda,
      );
      const seguidos = {
        codigo: 'RK-7',
        motivo: 'puxadosSeguidos',
        dias: ['2027-01-31', segunda],
      };
      expect(previa.riscos).toContainEqual(seguidos);
      const depois = mudar(novo, previa.pedido, segunda);
      expect(riscosEmVigor(depois.plano!, segunda, depois.anteriores)).toContainEqual(seguidos);
      const encaixado = verPrevia(
        novo,
        { tipo: 'tirar', treinoId: longao.id, encaixar: true },
        segunda,
      );
      expect(encaixado.descricao).toMatchObject({ tipo: 'encaixar', para: '2027-02-03' });
    }
  });
});

describe('P-78 e P-81', () => {
  it('P-78: em Melhorar o tempo, a data sugerida no aviso de prazo curto tira o aviso', () => {
    const respostas: RespostasParciais = {
      objetivo: 'melhorarTempo',
      distanciaKm: 42.2,
      nivel: 'iniciante',
      corridaMaisLongaKm: 6,
      idade: 34,
      corridasPorSemana: 4,
      inicio: '2027-01-04',
      dataDoObjetivo: '2027-02-14',
      tempoRecente: { distanciaKm: 5, segundos: 1500 },
    };
    const prazo = (de: RespostasParciais) =>
      avisosDoSetup(de, '2027-01-04').find(({ risco }) => risco.codigo === 'RK-1');
    const data = prazo(respostas)!.alternativas.find(({ tipo }) => tipo === 'data')!;
    expect(prazo(data.respostas)).toBeUndefined();
  });

  it('RN-45: nas 9 etapas, a semana mais leve corre menos e não dura mais', () => {
    const inicio = '2027-01-04';
    const correndo = ({ blocos }: Treino) =>
      blocos
        .filter(({ papel }) => papel !== 'caminhada')
        .reduce((soma, { vezes, duracaoMin }) => soma + vezes * duracaoMin!, 0);
    const destino = Array.from({ length: 9 }, (_, i) => {
      const historico = { maiorCorridaKm: 0, etapa: i + 1 };
      const estado = comecar({ ...PLANO_A, inicio, historico });
      const antes = treinoEm(estado, '2027-01-07');
      expect(antes.etapa).toBe(i + 1);
      const depois = treinoEm(mudar(estado, { tipo: 'semanaMaisLeve' }, inicio), '2027-01-07');
      expect(correndo(depois)).toBeLessThan(correndo(antes));
      expect(depois.duracaoMin!).toBeLessThanOrEqual(antes.duracaoMin!);
      return depois.etapa;
    });
    expect(destino).toEqual([1, 1, 1, 3, 4, 5, 5, 4, 8]);
  });
});
