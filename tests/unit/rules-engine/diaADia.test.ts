import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  ajusteDaSemana,
  balancoDoPlano,
  desfazer,
  desmarcar,
  diasComTreinos,
  dispensarAviso,
  estadoInicial,
  guardarRascunho,
  iniciarPlano,
  marcarFeito,
  marcarNaoFeito,
  momentoDoPlano,
  pausaDeHoje,
  pendentesRecentes,
  proximoTreino,
  recusaDeDesfazer,
  respostasParaMudar,
  riscosEmVigor,
  rotuloDaSemana,
  semanaDoDia,
  situacaoDoTreino,
  somarDias,
  treinosDoDia,
  volumeDaSemana,
  volumeDaSemanaDoDia,
  type Estado,
  type MotivoDoAjuste,
  type RespostasParciais,
  type Treino,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comecar,
  completas,
  em,
  HOJE,
  mudar,
  noDia,
  planoDe,
  PLANO_A,
  PLANO_B,
  treinoEm,
  valor,
  viver,
} from './apoio';

/** 17 semanas a partir de segunda, sem folga: 8, 8,5 e 9 km, descarga, 9,5, 10, 11... */
const SEGUNDA: RespostasParciais = {
  ...BASE,
  inicio: '2027-01-04',
  distanciaKm: 21.1,
  dataDoObjetivo: '2027-05-02',
};
const feito = (estado: Estado, data: string, hoje = data) =>
  valor(marcarFeito(estado, treinoEm(estado, data).id, em(hoje)));
const motivos = (estado: Estado, hoje: string): readonly MotivoDoAjuste[] => {
  const descricao = ajusteDaSemana(estado, hoje)?.descricao;
  return descricao?.tipo === 'ajusteDaSemana' ? descricao.motivos : [];
};
const menosOLongao = ({ tipo }: Treino) => (tipo === 'longao' ? 'naoFeito' : 'feito');

describe('estado e rascunho', () => {
  it('RN-01 e CA-02: guarda as respostas e o passo do setup', () => {
    const rascunho = { respostas: { nivel: 'iniciante' as const }, passo: 'nivel' };
    const estado = guardarRascunho(estadoInicial(), rascunho);
    expect(estado).toMatchObject({ rascunho, plano: null, revisao: 1 });
    expect(guardarRascunho(estado, null).rascunho).toBeNull();
    expect(momentoDoPlano(estado, HOJE)).toBe('semPlano');
  });

  it('RN-13: gerar ativa o plano e encerra o rascunho', () => {
    const rascunho = { respostas: BASE, passo: 'resumo' };
    const estado = iniciarPlano(
      guardarRascunho(estadoInicial(), rascunho),
      planoDe(completas(BASE)),
    );
    expect(estado).toMatchObject({ rascunho: null, plano: { id: 'p1' }, mudancas: [] });
  });

  it('dispensar um aviso é de vez', () => {
    const estado = dispensarAviso(estadoInicial(), 'm3');
    expect(estado.dispensados).toEqual(['m3']);
    expect(dispensarAviso(estado, 'm3')).toBe(estado);
  });
});

describe('Hoje (RN-34 e RN-35)', () => {
  it('RN-34: antes do início, diz o primeiro treino, e abrir não muda nada', () => {
    const estado = iniciarPlano(estadoInicial(), planoDe(completas(BASE)));
    const antes = somarDias(HOJE, -2);
    expect(momentoDoPlano(estado, antes)).toBe('antesDoInicio');
    expect(proximoTreino(estado, antes)!.data).toBe(HOJE);
    expect(abrirODia(estado, em(antes))).toBe(estado);
    expect(pausaDeHoje(estado, antes)).toEqual({ dias: 0, faixa: 0 });
  });

  it('CA-20: o dia vira, e o Hoje passa a ter o treino do dia novo', () => {
    const estado = comecar(PLANO_B);
    expect(noDia(estado, '2027-01-06')).toEqual(['leve 5']);
    const amanha = abrirODia(estado, em('2027-01-07', '00:00'));
    expect(situacaoDoTreino(treinoEm(amanha, '2027-01-06'), '2027-01-07')).toBe('pendente');
    expect(treinosDoDia(amanha, '2027-01-07')).toEqual([]);
    expect(proximoTreino(amanha, '2027-01-07')).toMatchObject({ data: '2027-01-08' });
  });

  it('RN-34: a faixa traz os dias sem treino, e o próximo pode ser outra atividade', () => {
    const estado = comecar({ ...PLANO_B, atividades: { natacao: 1 } });
    const faixa = diasComTreinos(estado, '2027-01-03', '2027-01-09');
    expect(faixa).toHaveLength(7);
    expect(faixa.map(({ treinos }) => treinos.length)).toEqual([0, 0, 0, 1, 1, 1, 0]);
    expect(proximoTreino(estado, HOJE)!.tipo).toBe('leve');
    expect(proximoTreino(estado, HOJE, { qualquer: true })!.tipo).toBe('natacao');
  });

  it('RN-53: rótulo da semana com número, total e fase', () => {
    const { plano } = comecar(PLANO_B);
    expect(rotuloDaSemana(plano!, HOJE)).toEqual({
      numero: 1,
      total: 10,
      fase: 'base',
      tipo: 'entrada',
    });
    const sem = comecar({ ...BASE, objetivo: 'semObjetivo' }).plano!;
    expect(rotuloDaSemana(sem, HOJE)).toMatchObject({ total: null, fase: null });
    expect(rotuloDaSemana(plano!, '2030-01-01')).toBeNull();
  });
});

describe('marcar (RN-36 e RN-38)', () => {
  it('CA-14: marcar muda a situação e o volume, e desmarcar volta tudo', () => {
    const estado = comecar(PLANO_B);
    const semana = (e: Estado) => volumeDaSemana(semanaDoDia(e.plano!, HOJE)!);
    expect(semana(estado)).toEqual({
      previstoKm: 15,
      feitoKm: 0,
      corridas: 3,
      corridasFeitas: 0,
    });
    const marcado = feito(estado, HOJE);
    expect(semana(marcado)).toMatchObject({ feitoKm: 5, corridasFeitas: 1 });
    const { id } = treinoEm(marcado, HOJE);
    expect(valor(marcarFeito(marcado, id, em(HOJE)))).toBe(marcado);
    const volta = valor(desmarcar(marcado, id, em(HOJE)));
    expect(volta.plano).toEqual(estado.plano);
    expect(desmarcar(volta, id, em(HOJE))).toEqual({ ok: false, erro: 'treinoNaoMuda' });
  });

  it('CA-15 e RN-36: treino futuro não se marca; passado, a qualquer tempo', () => {
    const estado = comecar(PLANO_B);
    const { id } = treinoEm(estado, '2027-01-08');
    expect(marcarFeito(estado, id, em(HOJE))).toEqual({ ok: false, erro: 'treinoFuturo' });
    const depois = viver(estado, HOJE, '2027-02-20', () => null);
    expect(treinoEm(feito(depois, '2027-01-08', '2027-02-20'), '2027-01-08').situacao).toBe(
      'feito',
    );
  });

  it('"não fiz" é só de dia passado, e treino que não existe é recusado', () => {
    const estado = comecar(PLANO_B);
    const { id } = treinoEm(estado, HOJE);
    expect(marcarNaoFeito(estado, id, em(HOJE))).toEqual({ ok: false, erro: 'treinoNaoMuda' });
    const amanha = em(somarDias(HOJE, 1));
    const naoFeito = valor(marcarNaoFeito(estado, id, amanha));
    expect(valor(marcarNaoFeito(naoFeito, id, amanha))).toBe(naoFeito);
    expect(naoFeito.mudancas).toEqual([]);
    for (const marcar of [marcarFeito, marcarNaoFeito, desmarcar]) {
      expect(marcar(estado, 'x', amanha)).toEqual({ ok: false, erro: 'treinoNaoExiste' });
    }
  });
});

describe('pendentes (RN-37)', () => {
  it('CA-16: ontem sem marcação fica pendente, e o plano não muda', () => {
    const estado = comecar(PLANO_B);
    const amanha = abrirODia(estado, em('2027-01-07'));
    expect(pendentesRecentes(amanha, '2027-01-07').map(({ data }) => data)).toEqual([HOJE]);
    expect(amanha.plano).toEqual(estado.plano);
  });

  it('RN-37: só os últimos 7 dias, do mais recente ao mais antigo', () => {
    const estado = viver(comecar(PLANO_B), HOJE, '2027-01-15', () => null);
    expect(pendentesRecentes(estado, '2027-01-15').map(({ data }) => data)).toEqual([
      '2027-01-13',
      '2027-01-11',
      '2027-01-10',
      '2027-01-08',
    ]);
  });
});

describe('virada da semana (RN-39)', () => {
  it('CA-18: com tudo feito, a próxima ganha detalhe e nada é avisado', () => {
    let estado = comecar(PLANO_B);
    const { semanas } = estado.plano!;
    estado = viver(estado, HOJE, '2027-03-14');
    expect(estado.mudancas).toEqual([]);
    const essencia = (lista: typeof semanas) =>
      lista.map(({ longaoKm, leveKm, volumeKm }) => [longaoKm, leveKm, volumeKm]);
    expect(essencia(estado.plano!.semanas)).toEqual(essencia(semanas));
    expect(estado.plano!.semanas.every(({ treinos }) => treinos !== null)).toBe(true);
  });

  it('abrir duas vezes no mesmo dia, ou na mesma semana, não muda nada', () => {
    const estado = viver(comecar(PLANO_B), HOJE, '2027-01-18');
    expect(abrirODia(estado, em('2027-01-18', '22:00'))).toBe(estado);
    expect(abrirODia(estado, em('2027-01-19'))).toBe(estado);
    // Relógio do aparelho atrasado: espera, em vez de refazer.
    expect(abrirODia(estado, em('2027-01-10'))).toBe(estado);
  });

  it('CA-17: dois longões perdidos seguram o próximo, com antes, depois e motivo', () => {
    // Quatro semanas feitas, com 9 km de maior corrida, em 24/01. Depois, dois longões perdidos.
    let estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-02-01');
    estado = viver(estado, '2027-02-01', '2027-02-15', menosOLongao);
    expect(motivos(estado, '2027-02-15')).toEqual([
      { tipo: 'longaoMenor', data: '2027-02-21', deKm: 10, paraKm: 9.5, maiorCorridaKm: 9 },
      // Sem folga no prazo, a segunda perda já deixa o objetivo curto (RK-1).
      { tipo: 'prazoCurto', data: '2027-05-02' },
    ]);
    const { dias, automatica } = ajusteDaSemana(estado, '2027-02-15')!;
    expect(automatica).toBe(true);
    const domingo = dias.find(({ data }) => data === '2027-02-21')!;
    expect(domingo.antes[0]).toMatchObject({ tipo: 'longao', distanciaKm: 10 });
    expect(domingo.depois[0]).toMatchObject({ tipo: 'longao', distanciaKm: 9.5 });
    expect(treinoEm(estado, '2027-02-21').antes).toMatchObject({ distanciaKm: 10 });
    // O resto é esticado de novo a partir dali, no passo de 10% e até a mesma data.
    const { semanas } = estado.plano!;
    expect(semanas.slice(6, 11).map(({ longaoKm }) => longaoKm)).toEqual([9.5, 6.5, 10, 11, 12]);
    expect(semanas).toHaveLength(17);
  });

  it('RN-39: nos primeiros 28 dias, o longão inicial conta mesmo sem nenhum feito', () => {
    const estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-18', menosOLongao);
    // Semana 3 prevê 9 km; a maior feita foi 5,5, mas o plano começou em 8.
    expect(estado.plano!.semanas[2]!.longaoKm).toBe(8.5);
    expect(motivos(estado, '2027-01-18')).toMatchObject([
      { deKm: 9, paraKm: 8.5, maiorCorridaKm: 8 },
    ]);
  });

  it('RN-39: responder "fiz" refaz a conta e devolve o longão', () => {
    const estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-18', menosOLongao);
    const { id } = treinoEm(estado, '2027-01-17');
    const refeito = valor(marcarFeito(estado, id, em('2027-01-19')));
    expect(refeito.plano!.semanas[2]!.longaoKm).toBe(9);
    expect(treinoEm(refeito, '2027-01-24').antes).toBeNull();
    expect(refeito.mudancas[0]!.desfeitaEm).toBe(em('2027-01-19').agora);
    expect(ajusteDaSemana(refeito, '2027-01-19')).toBeNull();
    // E desmarcar volta ao pendente, que ainda conta como feito.
    const pendente = valor(desmarcar(refeito, id, em('2027-01-19')));
    expect(pendente.plano!.semanas[2]!.longaoKm).toBe(9);
    const naoFiz = valor(marcarNaoFeito(pendente, id, em('2027-01-19')));
    expect(naoFiz.plano!.semanas[2]!.longaoKm).toBe(8.5);
    expect(naoFiz.mudancas).toHaveLength(2);
  });

  it('RN-39: com o longão desta semana já feito, a conta não mexe mais nele', () => {
    let estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-18', () => 'feito');
    estado = mudar(
      estado,
      { tipo: 'mover', treinoId: treinoEm(estado, '2027-01-24').id, para: '2027-01-18' },
      '2027-01-18',
    );
    estado = feito(estado, '2027-01-18');
    const { id } = treinoEm(estado, '2027-01-17');
    const naoFiz = valor(marcarNaoFeito(estado, id, em('2027-01-19')));
    expect(treinoEm(naoFiz, '2027-01-18')).toMatchObject({ tipo: 'longao', distanciaKm: 9 });
  });

  it('RN-39: se o prazo ficou curto, avisa junto', () => {
    const estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-18', menosOLongao);
    expect(estado.plano!.riscos.map(({ codigo }) => codigo)).toEqual([]);
    const curto = viver(estado, '2027-01-18', '2027-02-15', menosOLongao);
    expect(curto.plano!.riscos.map(({ codigo }) => codigo)).toContain('RK-1');
    const todos = curto.mudancas.flatMap(({ descricao }) =>
      descricao.tipo === 'ajusteDaSemana' ? descricao.motivos.map(({ tipo }) => tipo) : [],
    );
    expect(todos.filter((tipo) => tipo === 'prazoCurto')).toHaveLength(1);
  });

  it('RN-39: semanas inteiras com o app fechado ficam sem treinos e com 0 feito', () => {
    const estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-06');
    const volta = abrirODia(estado, em('2027-02-03'));
    const [, , terceira, , quinta] = volta.plano!.semanas;
    expect(terceira!.treinos).toBeNull();
    expect(volumeDaSemana(terceira!)).toMatchObject({ previstoKm: 27, feitoKm: 0, corridas: 4 });
    // A semana de hoje só ganha treinos de hoje em diante.
    expect(quinta!.treinos!.every(({ data }) => data >= '2027-02-03')).toBe(true);
    expect(quinta!.replanejada).toBe(true);
  });

  it('CA-28 e RN-47: o ajuste automático pode ser desfeito, e o aviso RK-7 fica', () => {
    const estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-18', menosOLongao);
    const desfeito = valor(desfazer(estado, em('2027-01-18')));
    expect(desfeito.plano!.semanas[2]!.longaoKm).toBe(9);
    expect(riscosEmVigor(desfeito.plano!, '2027-01-18')).toEqual([
      { codigo: 'RK-7', motivo: 'longaoAcimaDoPasso', data: '2027-01-24', diferencaKm: 0.5 },
    ]);
    // Abrir de novo não refaz o que a pessoa desfez.
    expect(abrirODia(desfeito, em('2027-01-19'))).toBe(desfeito);
    expect(desfazer(desfeito, em('2027-01-18'))).toEqual({ ok: false, erro: 'semMudanca' });
  });

  it('RN-29 e RN-30: sem objetivo, o plano ganha semanas à frente e o longão sobe devagar', () => {
    const sem: RespostasParciais = { ...BASE, objetivo: 'semObjetivo', inicio: '2027-01-04' };
    const estado = viver(comecar(sem), '2027-01-04', '2027-05-10');
    const { semanas } = estado.plano!;
    expect(semanas).toHaveLength(23);
    const cargas = semanas.filter(({ tipo }) => tipo === 'carga').map(({ longaoKm }) => longaoKm);
    // 8 km sobem um passo a cada 2 semanas de carga até 1,4 × 8 = 11 km.
    expect(cargas).toEqual([
      8, 8, 8.5, 8.5, 9, 9, 9.5, 9.5, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11,
    ]);
    expect(semanas.filter(({ tipo }) => tipo === 'descarga').map(({ numero }) => numero)).toEqual([
      4, 8, 12, 16, 20,
    ]);
    const qualidade = semanas.map(
      ({ treinos }) =>
        treinos?.find(({ tipo }) => ['progressivo', 'limiar', 'intervalado'].includes(tipo))?.tipo,
    );
    // Leve de 5 km ou mais já permite repetições; antes disso, tudo é progressivo.
    expect(qualidade.slice(0, 8)).toEqual([
      ...[undefined, undefined, 'progressivo', undefined],
      ...['limiar', 'intervalado', 'progressivo', undefined],
    ]);
    expect(estado.mudancas).toEqual([]);
  });

  it('RN-29: quem começa tem progressivo semana sim, semana não', () => {
    const sem = {
      ...BASE,
      objetivo: 'semObjetivo',
      nivel: 'iniciante',
      corridaMaisLongaKm: 5,
    } as const;
    const estado = viver(comecar({ ...sem, inicio: '2027-01-04' }), '2027-01-04', '2027-03-01');
    const comQualidade = estado
      .plano!.semanas.filter(({ treinos }) => treinos?.some(({ tipo }) => tipo === 'progressivo'))
      .map(({ numero }) => numero);
    expect(comQualidade).toEqual([3, 6, 9]);
  });
});

describe('etapas na virada (RN-22 e RN-39)', () => {
  it('RN-39: com menos da metade feita, a etapa se repete', () => {
    let feitas = 0;
    const estado = viver(comecar(PLANO_A), '2027-01-04', '2027-01-18', ({ data }) => {
      if (data < '2027-01-11') return 'feito';
      feitas += 1;
      return feitas === 1 ? 'feito' : 'naoFeito';
    });
    expect(estado.plano!.semanas.slice(0, 5).map(({ etapa }) => etapa)).toEqual([1, 2, 2, 3, 4]);
    expect(motivos(estado, '2027-01-18')).toEqual([{ tipo: 'etapaRepetida', feitas: 1, total: 3 }]);
    expect(noDia(estado, '2027-01-19')).toEqual(['corridaECaminhada 34.5min']);
  });

  it('RN-39: com a metade feita, segue para a próxima', () => {
    const quatro = { ...PLANO_A, corridasPorSemana: 4 };
    let n = 0;
    const metade = () => (n++ % 2 === 0 ? 'feito' : 'naoFeito');
    const estado = viver(comecar(quatro), '2027-01-04', '2027-01-25', metade);
    expect(estado.plano!.semanas.slice(0, 4).map(({ etapa }) => etapa)).toEqual([1, 2, 3, 4]);
    expect(estado.mudancas).toEqual([]);
  });

  it('RN-22: depois da etapa 9, chega ao longão de 4 km', () => {
    const estado = viver(comecar(PLANO_A), '2027-01-04', '2027-04-04');
    expect(estado.mudancas).toEqual([]);
    expect(noDia(estado, '2027-03-14')).toEqual(['longao 4']);
  });

  it('RN-39: quem não cumpre a última etapa a repete no lugar do longão', () => {
    const folga = { ...PLANO_A, dataDoObjetivo: '2027-05-30' };
    const estado = viver(comecar(folga), '2027-01-04', '2027-03-08', ({ data }) =>
      data >= '2027-03-01' ? 'naoFeito' : 'feito',
    );
    expect(estado.plano!.semanas.slice(8, 11).map(({ etapa }) => etapa)).toEqual([9, 9, null]);
    expect(noDia(estado, '2027-03-14')).toEqual(['corridaECaminhada 40min']);
  });
});

describe('volta depois de parar (RN-40)', () => {
  const parar = (dias: number, respostas = SEGUNDA) => {
    // Última corrida feita no domingo, 31/01.
    const estado = viver(comecar(respostas), '2027-01-04', '2027-02-01');
    return abrirODia(estado, em(somarDias('2027-01-31', dias)));
  };

  it('RN-40: até 6 dias, nada muda', () => {
    const estado = parar(6);
    expect(pausaDeHoje(estado, '2027-02-06')).toEqual({ dias: 6, faixa: 0 });
    expect(estado.mudancas).toEqual([]);
  });

  it('RN-40: de 7 a 13 dias, a semana fica sem qualidade', () => {
    const estado = parar(8);
    expect(motivos(estado, '2027-02-08')).toEqual([
      { tipo: 'voltaAosPoucos', dias: 8, longaoKm: null, etapa: null },
    ]);
    const semana = semanaDoDia(estado.plano!, '2027-02-08')!;
    expect(semana.treinos!.map(({ tipo }) => tipo)).toEqual(['leve', 'leve', 'leve', 'longao']);
    // Mesma distância, e a nota diz o que era.
    expect(treinoEm(estado, '2027-02-10').antes).toMatchObject({ tipo: 'progressivo' });
    // Correr hoje não devolve o treino forte desta semana.
    const correu = feito(estado, '2027-02-08');
    expect(treinoEm(abrirODia(correu, em('2027-02-09')), '2027-02-10').tipo).toBe('leve');
    // Dizer que correu antes da pausa, sim.
    const lembrou = feito(estado, '2027-02-05', '2027-02-08');
    expect(treinoEm(lembrou, '2027-02-10').tipo).toBe('progressivo');
    expect(pausaDeHoje(lembrou, '2027-02-08')).toEqual({ dias: 3, faixa: 0 });
  });

  it('RN-40: de 14 a 27 dias, o longão cai a 70% da maior das últimas 4 semanas', () => {
    const estado = parar(15);
    const semana = semanaDoDia(estado.plano!, '2027-02-15')!;
    // Antes da pausa, a maior foi 9 km: 70% dão 6.
    expect(semana.longaoKm).toBe(6);
    expect(motivos(estado, '2027-02-15')[0]).toEqual({
      tipo: 'voltaAosPoucos',
      dias: 15,
      longaoKm: 6,
      etapa: null,
    });
    const hoje = semana.treinos!.filter(({ data }) => data >= '2027-02-15');
    expect(hoje.some(({ tipo }) => ['progressivo', 'limiar'].includes(tipo))).toBe(false);
    expect(estado.plano!.semanas[7]!.longaoKm!).toBeLessThanOrEqual(6.5);
  });

  it('CA-19: 30 dias depois, não mostra o longão previsto, só leves de 3 km', () => {
    const estado = parar(30);
    const hoje = '2027-03-02';
    expect(pausaDeHoje(estado, hoje)).toEqual({ dias: 30, faixa: 3 });
    expect(motivos(estado, hoje)[0]).toEqual({ tipo: 'paradaLonga', dias: 30 });
    const corridas = [hoje, somarDias(hoje, 7)]
      .flatMap((dia) => semanaDoDia(estado.plano!, dia)!.treinos!)
      .map(({ tipo, distanciaKm }) => `${tipo} ${distanciaKm}`);
    expect(new Set(corridas)).toEqual(new Set(['leve 3']));
    expect(recusaDeDesfazer(estado, hoje)).toBe('paradaLonga');
    // "Recomeçar do meu ponto de hoje": corrida mais longa em 0.
    expect(respostasParaMudar(estado, hoje)).toMatchObject({ corridaMaisLongaKm: 0, inicio: hoje });
    // Enquanto ela não corre, a semana seguinte continua assim.
    const depois = abrirODia(estado, em('2027-03-15'));
    expect(noDia(depois, '2027-03-21')).toEqual(['leve 3']);
  });

  it('RN-40: quem volta a correr nas leves de 3 km retoma dali', () => {
    const estado = viver(parar(30), '2027-03-02', '2027-03-22');
    expect(noDia(estado, '2027-03-21')).toEqual(['longao 3.5']);
    expect(pausaDeHoje(estado, '2027-03-22').faixa).toBe(0);
  });

  it('P-03: sem nenhuma corrida marcada, conta do início do plano', () => {
    const estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-11', () => null);
    expect(pausaDeHoje(estado, '2027-01-11')).toEqual({ dias: 7, faixa: 1 });
    // Na semana 2 não há qualidade para tirar: nada a avisar.
    expect(estado.mudancas).toEqual([]);
  });

  it('P-11: na corrida e caminhada, a pausa de 14 dias volta uma etapa, e a de 28 para na 5', () => {
    const quatorze = viver(comecar(PLANO_A), '2027-01-04', '2027-01-25');
    // Cumpriu até a etapa 3 e parou.
    const volta = abrirODia(quatorze, em('2027-02-08'));
    expect(semanaDoDia(volta.plano!, '2027-02-08')!.etapa).toBe(3);
    const longe = viver(
      comecar({ ...PLANO_A, dataDoObjetivo: '2027-06-27' }),
      '2027-01-04',
      '2027-02-22',
    );
    const parada = abrirODia(longe, em('2027-03-22'));
    const semanas = ['2027-03-22', '2027-03-29'].map((dia) => semanaDoDia(parada.plano!, dia)!);
    expect(semanas.map(({ etapa, retomada }) => [etapa, retomada])).toEqual([
      [5, true],
      [5, true],
    ]);
    const cedo = abrirODia(viver(comecar(PLANO_A), '2027-01-04', '2027-01-18'), em('2027-02-16'));
    expect(semanaDoDia(cedo.plano!, '2027-02-16')!.etapa).toBe(3);
  });

  it('RN-40: na semana do polimento, o longão menor também vale para as que faltam', () => {
    const perto = { ...SEGUNDA, distanciaKm: 42.2, dataDoObjetivo: '2027-03-07' };
    const estado = viver(comecar(perto), '2027-01-04', '2027-02-01');
    const volta = abrirODia(estado, em('2027-02-15'));
    const polimento = volta.plano!.semanas.filter(({ tipo }) => tipo === 'polimento');
    const [primeira, segunda] = polimento.map(({ longaoKm }) => longaoKm!);
    expect(primeira).toBeLessThanOrEqual(6);
    expect(segunda).toBeLessThanOrEqual(primeira!);
  });
});

describe('fim do plano (RN-41)', () => {
  it('CA-21: no dia seguinte ao objetivo o plano está concluído, com o balanço', () => {
    const estado = viver(comecar(PLANO_B), HOJE, '2027-03-15');
    const hoje = '2027-03-15';
    expect(momentoDoPlano(estado, '2027-03-14')).toBe('emAndamento');
    expect(momentoDoPlano(estado, hoje)).toBe('concluido');
    expect(abrirODia(estado, em(hoje))).toBe(estado);
    expect(proximoTreino(estado, hoje)).toBeNull();
    expect(balancoDoPlano(estado.plano!)).toEqual({
      semanas: 10,
      treinos: 3 + 8 * 4 + 4,
      treinosFeitos: 3 + 8 * 4 + 4,
      km: 15 + 23 + 25 + 27 + 19.5 + 27.5 + 29.5 + 32 + 34.5 + 25,
    });
  });

  it('RN-41: o plano seguinte vem preenchido, sem datas, e o histórico fica', () => {
    const estado = viver(comecar(PLANO_B), HOJE, '2027-03-15');
    const hoje = '2027-03-15';
    const respostas = respostasParaMudar(estado, hoje)!;
    expect(respostas).toMatchObject({ nivel: 'intermediario', corridaMaisLongaKm: 12 });
    for (const campo of ['inicio', 'dataDoObjetivo', 'metaSegundos']) {
      expect(respostas).not.toHaveProperty(campo);
    }
    const novas = completas({ ...respostas, inicio: hoje, dataDoObjetivo: '2027-06-06' }, hoje);
    const novo = abrirODia(iniciarPlano(estado, planoDe(novas)), em(hoje));
    expect(novo.plano!.id).toBe('p2');
    expect(novo.anteriores.map(({ id }) => id)).toEqual(['p1']);
    expect(treinoEm(novo, '2027-03-14')).toMatchObject({ tipo: 'objetivo', situacao: 'feito' });
    // A primeira semana é de recuperação; o longão volta na segunda, no teto do nível.
    expect(novo.plano!.semanas.slice(0, 2)).toMatchObject([
      { tipo: 'recuperacao', longaoKm: null, leveKm: 5 },
      { tipo: 'carga', longaoKm: 12 },
    ]);
  });
});

describe('volume da semana do calendário (RN-38)', () => {
  it('RN-38: junta o trecho do plano antigo quando ele mudou no meio da semana', () => {
    let estado = viver(comecar(SEGUNDA), '2027-01-04', '2027-01-14');
    const hoje = '2027-01-14';
    const respostas = { ...respostasParaMudar(estado, hoje)!, corridasPorSemana: 3 };
    estado = mudar(estado, { tipo: 'planoNovo', plano: planoDe(completas(respostas, hoje)) }, hoje);
    const volume = volumeDaSemanaDoDia(estado, hoje);
    expect(volume.corridasFeitas).toBe(2);
    expect(volume.feitoKm).toBe(11);
    expect(volume.corridas).toBeGreaterThan(2);
  });
});
