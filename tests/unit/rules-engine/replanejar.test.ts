import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  aplicar,
  classificarMudanca,
  completarRespostas,
  desfazer,
  estadoInicial,
  iniciarPlano,
  limitesParaMudarAData,
  marcarFeito,
  marcarNaoFeito,
  mudarRespostas,
  opcoesDeDia,
  prever,
  recusaDaSemanaMaisLeve,
  recusaDeDesfazer,
  respostasParaMudar,
  riscosEmVigor,
  semanaDoDia,
  somarDias,
  voltarParaOPlano,
  volumeDaSemana,
  type Estado,
  type Pedido,
  type RespostasParciais,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comecar,
  completas,
  em,
  mudar,
  noDia,
  planoDe,
  PLANO_A,
  PLANO_B,
  treinoEm,
  valor,
  verPrevia,
  viver,
} from './apoio';

/**
 * Semana 3 de um plano de 17, com 4 corridas, 2 superiores e 1 inferiores:
 * seg leve e superiores, ter superiores, qua progressivo, qui inferiores, sex leve, dom longão.
 */
const RESPOSTAS: RespostasParciais = {
  ...BASE,
  inicio: '2027-01-04',
  distanciaKm: 21.1,
  dataDoObjetivo: '2027-05-02',
  atividades: { superiores: 2, inferiores: 1 },
};
const [SEG, TER, QUA, QUI, SEX, SAB, DOM] = [
  '2027-01-18',
  '2027-01-19',
  '2027-01-20',
  '2027-01-21',
  '2027-01-22',
  '2027-01-23',
  '2027-01-24',
] as const;
const PROXIMA_SEG = '2027-01-25';

const naSemana3 = (respostas = RESPOSTAS, hoje: string = SEG) =>
  viver(comecar(respostas), respostas.inicio!, hoje);
const semana = (estado: Estado) =>
  [SEG, TER, QUA, QUI, SEX, SAB, DOM].map((dia) => noDia(estado, dia).join(' + ') || '–');
const mover = (estado: Estado, de: string, para: string, tipo?: string): Pedido => ({
  tipo: 'mover',
  treinoId: treinoEm(estado, de, tipo as never).id,
  para,
});
const tirar = (estado: Estado, de: string, encaixar = false): Pedido => ({
  tipo: 'tirar',
  treinoId: treinoEm(estado, de).id,
  encaixar,
});
const recusa = (estado: Estado, pedido: Pedido, hoje: string) => {
  const previa = prever(estado, pedido, em(hoje));
  return previa.ok ? null : previa.erro;
};

describe('regras comuns (RN-42)', () => {
  it('RN-42.2 e CA-29: a prévia mostra e não muda nada', () => {
    const estado = naSemana3();
    const copia = structuredClone(estado);
    const previa = verPrevia(estado, mover(estado, SEX, SAB), SEG);
    expect(previa.dias).toEqual([
      {
        data: SEX,
        antes: [{ ...resumo(estado, SEX), situacao: 'previsto' }],
        depois: [],
      },
      {
        data: SAB,
        antes: [],
        depois: [{ ...resumo(estado, SEX), situacao: 'previsto' }],
      },
    ]);
    expect(previa.soOProprioTreino).toBe(true);
    expect(estado).toEqual(copia);
  });

  it('a prévia vence quando o dia vira ou o plano muda', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, mover(estado, SEX, SAB), SEG);
    expect(aplicar(estado, previa, em(TER))).toEqual({ ok: false, erro: 'previaVencida' });
    const outro = valor(marcarFeito(estado, treinoEm(estado, SEG).id, em(SEG)));
    expect(aplicar(outro, previa, em(SEG))).toEqual({ ok: false, erro: 'previaVencida' });
  });

  it('RN-49 e CA-31: a mudança confirmada entra no registro, com antes, depois e hora', () => {
    const estado = naSemana3();
    const depois = mudar(estado, mover(estado, SEX, SAB), SEG);
    expect(depois.mudancas).toHaveLength(1);
    expect(depois.mudancas[0]).toMatchObject({
      quando: em(SEG).agora,
      data: SEG,
      automatica: false,
      descricao: { tipo: 'mover', de: SEX, para: SAB, treino: { tipo: 'leve' } },
      primeiroDia: SEX,
      desfeitaEm: null,
    });
    const segunda = mudar(depois, mover(depois, SAB, SEX), SEG);
    expect(segunda.mudancas.map(({ descricao }) => descricao)).toMatchObject([
      { de: SAB, para: SEX },
      { de: SEX, para: SAB },
    ]);
    // De volta ao dia de sempre, a nota some.
    expect(treinoEm(segunda, SEX).antes).toBeNull();
  });

  it('sem plano, ou com o plano concluído, nada muda', () => {
    const pedido: Pedido = { tipo: 'semanaMaisLeve' };
    expect(recusa(estadoInicial(), pedido, SEG)).toBe('semPlano');
    const fim = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-15');
    expect(recusa(fim, pedido, '2027-03-15')).toBe('planoConcluido');
    expect(opcoesDeDia(fim, 'p1-10-1', em('2027-03-15'))).toEqual([]);
    expect(recusaDaSemanaMaisLeve(estadoInicial(), SEG)).toBe('semPlano');
  });
});

function resumo(estado: Estado, dia: string) {
  const { id, tipo, distanciaKm, duracaoMin } = treinoEm(estado, dia);
  return { id, tipo, distanciaKm, duracaoMin };
}

describe('não vou fazer (RN-43)', () => {
  it('CA-23: tirar uma leve não mexe em mais nada', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, tirar(estado, SEX), SEG);
    expect(previa).toMatchObject({ soOProprioTreino: true, ajustes: [], riscos: [] });
    const depois = mudar(estado, tirar(estado, SEX), SEG);
    expect(treinoEm(depois, SEX).situacao).toBe('naoFeito');
    expect(semana(depois)).toEqual(semana(estado).with(4, '–'));
    expect(depois.plano!.semanas[3]).toEqual(estado.plano!.semanas[3]);
  });

  it('CA-24: a qualidade de quarta pode passar para a leve de sexta ou só sair', () => {
    const semPerna = { ...RESPOSTAS, atividades: {} };
    const estado = naSemana3(semPerna);
    const encaixe = verPrevia(estado, tirar(estado, QUA, true), SEG);
    // A leve de segunda vem antes, mas domingo teve longão.
    expect(encaixe.descricao).toMatchObject({ tipo: 'encaixar', de: QUA, para: SEX });
    const naQuarta = viver(estado, SEG, QUA);
    const previa = verPrevia(naQuarta, tirar(naQuarta, QUA, true), QUA);
    expect(previa.descricao).toMatchObject({
      tipo: 'encaixar',
      treino: { tipo: 'progressivo', distanciaKm: 6 },
      para: SEX,
      noLugarDe: { tipo: 'leve' },
    });
    const passou = mudar(naQuarta, tirar(naQuarta, QUA, true), QUA);
    expect(semana(passou)).toEqual(['leve 6', '–', '–', '–', 'progressivo 6', '–', 'longao 9']);
    const so = mudar(naQuarta, tirar(naQuarta, QUA), QUA);
    expect(semana(so)[4]).toBe('leve 6');
  });

  it('RN-43: o encaixe leva a perna para outro dia, quando há', () => {
    const naQuarta = naSemana3(RESPOSTAS, QUA);
    const previa = verPrevia(naQuarta, tirar(naQuarta, QUA, true), QUA);
    // Quinta tem inferiores, e ela não pode ficar na véspera do progressivo de sexta.
    expect(previa.ajustes).toMatchObject([
      { tipo: 'pernaMudouDeDia', treino: { tipo: 'inferiores' }, de: QUI, para: QUA },
    ]);
    expect(previa.riscos).toEqual([]);
  });

  it('RN-43: "não fiz" num pendente puxado também encaixa, e o original fica não feito', () => {
    const quinta = viver(naSemana3({ ...RESPOSTAS, atividades: {} }), SEG, QUI, (treino) =>
      treino.data === QUA ? null : 'feito',
    );
    const depois = mudar(quinta, tirar(quinta, QUA, true), QUI);
    expect(treinoEm(depois, QUA)).toMatchObject({ situacao: 'naoFeito', passouPara: SEX });
    expect(treinoEm(depois, SEX)).toMatchObject({
      tipo: 'progressivo',
      situacao: 'previsto',
      antes: { data: QUA },
    });
    // O previsto da semana não conta o treino duas vezes.
    const volume = volumeDaSemana(semanaDoDia(depois.plano!, QUI)!);
    expect(volume).toMatchObject({ corridas: 3, previstoKm: 6 + 6 + 9 });
    // RN-47: marcar o original como feito desfaz a mudança que ele causou.
    const fez = valor(marcarFeito(depois, treinoEm(depois, QUA).id, em(QUI)));
    expect(semana(fez)).toEqual(semana(quinta));
    expect(treinoEm(fez, QUA)).toMatchObject({ situacao: 'feito', passouPara: null });
    expect(fez.mudancas[0]!.desfeitaEm).toBe(em(QUI).agora);
  });

  it('RN-43: sem leve que sirva, não oferece encaixe', () => {
    const sabado = naSemana3(RESPOSTAS, SAB);
    expect(recusa(sabado, tirar(sabado, DOM, true), SAB)).toBe('soNoLugarDeLeve');
    expect(recusa(sabado, tirar(sabado, DOM), SAB)).toBeNull();
  });

  it('RN-43: leve não encaixa; pendente só sai pela marcação; feito não sai', () => {
    const terca = viver(naSemana3(), SEG, TER, () => null);
    expect(recusa(terca, tirar(terca, SEX, true), TER)).toBe('treinoNaoMuda');
    expect(recusa(terca, tirar(terca, SEG), TER)).toBe('treinoNaoMuda');
    const feita = naSemana3(RESPOSTAS, TER);
    expect(recusa(feita, tirar(feita, SEG), TER)).toBe('treinoNaoMuda');
    expect(recusa(terca, { tipo: 'tirar', treinoId: 'x', encaixar: false }, TER)).toBe(
      'treinoNaoExiste',
    );
  });
});

describe('voltar para o plano (P-04)', () => {
  it('P-04: volta mesmo depois de outra mudança, e a retirada fica como desfeita', () => {
    const estado = naSemana3();
    const semLeve = mudar(estado, tirar(estado, SEX), SEG);
    const outra = mudar(semLeve, mover(semLeve, TER, QUI), SEG);
    const { id } = treinoEm(outra, SEX);
    const volta = valor(voltarParaOPlano(outra, id, em(SEG)));
    expect(noDia(volta, SEX)).toEqual(['leve 6']);
    expect(volta.mudancas.map(({ desfeitaEm }) => desfeitaEm !== null)).toEqual([false, true]);
    // A mudança mais recente continua podendo ser desfeita.
    expect(recusaDeDesfazer(volta, SEG)).toBeNull();
  });

  it('P-04: sendo a mais recente, é o mesmo que desfazer', () => {
    const estado = naSemana3();
    const semLeve = mudar(estado, tirar(estado, SEX), SEG);
    const volta = valor(voltarParaOPlano(semLeve, treinoEm(semLeve, SEX).id, em(SEG)));
    expect(volta.plano).toEqual(estado.plano);
    expect(volta.retorno).toBeNull();
  });

  it('P-04 e P-16: o lugar pode ter sido ocupado', () => {
    const estado = naSemana3();
    const semLeve = mudar(estado, tirar(estado, SEX), SEG);
    const ocupado = mudar(semLeve, mover(semLeve, DOM, SEX), SEG);
    const { id } = ocupado.plano!.semanas[2]!.treinos!.find(
      ({ situacao }) => situacao === 'naoFeito',
    )!;
    expect(voltarParaOPlano(ocupado, id, em(SEG))).toEqual({ ok: false, erro: 'lugarOcupado' });
    expect(marcarFeito(ocupado, id, em(SEX))).toEqual({ ok: false, erro: 'lugarOcupado' });
    expect(voltarParaOPlano(estado, treinoEm(estado, SEX).id, em(SEG))).toEqual({
      ok: false,
      erro: 'treinoNaoMuda',
    });
    expect(voltarParaOPlano(estado, 'x', em(SEG))).toMatchObject({ erro: 'treinoNaoExiste' });
  });
});

describe('fazer em outro dia (RN-44)', () => {
  it('CA-22: longão de domingo para sexta troca com a leve, e a perna sai da véspera', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, mover(estado, DOM, SEX), SEG);
    expect(previa.descricao).toMatchObject({
      tipo: 'trocar',
      treino: { tipo: 'longao' },
      com: { tipo: 'leve' },
    });
    expect(previa.ajustes).toMatchObject([
      { tipo: 'pernaMudouDeDia', de: QUI, antesDe: { tipo: 'longao' } },
    ]);
    expect(previa.dias.map(({ data }) => data)).toEqual(
      [QUI, SEX, SAB, DOM].filter((d) => previa.dias.some(({ data }) => data === d)),
    );
    const depois = mudar(estado, mover(estado, DOM, SEX), SEG);
    expect(noDia(depois, SEX)).toEqual(['longao 9']);
    expect(noDia(depois, DOM)[0]).toBe('leve 6');
    expect(riscosEmVigor(depois.plano!, SEG)).toEqual([]);
  });

  it('RN-42.3: dois puxados seguidos viram um: a qualidade fica leve, com a mesma distância', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, mover(estado, DOM, QUI), SEG);
    expect(previa.ajustes).toContainEqual({
      tipo: 'qualidadeVirouLeve',
      treino: resumo(estado, QUA),
      data: QUA,
      motivo: 'puxadosSeguidos',
    });
    const depois = mudar(estado, mover(estado, DOM, QUI), SEG);
    expect(noDia(depois, QUA)[0]).toBe('leve 6');
    expect(treinoEm(depois, QUA).antes).toMatchObject({ tipo: 'progressivo' });
  });

  it('RN-42.3 e RK-7: longão ao lado de uma qualidade já feita avisa e sugere outro dia', () => {
    const quinta = naSemana3({ ...RESPOSTAS, atividades: {} }, QUI);
    const previa = verPrevia(quinta, mover(quinta, DOM, QUI), QUI);
    expect(previa.riscos).toEqual([
      { codigo: 'RK-7', motivo: 'puxadosSeguidos', dias: [QUA, QUI] },
    ]);
    expect(previa.diaMelhor).toBe(SEX);
    const depois = mudar(quinta, mover(quinta, DOM, QUI), QUI);
    // O aviso fica enquanto o conflito existe.
    expect(riscosEmVigor(depois.plano!, QUI)).toHaveLength(1);
    expect(riscosEmVigor(depois.plano!, SEX)).toEqual([]);
  });

  it('RK-7: perna que a pessoa põe na véspera do longão fica lá, com aviso', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, mover(estado, QUI, SAB), SEG);
    expect(previa.riscos).toEqual([
      {
        codigo: 'RK-7',
        motivo: 'pernaNaVespera',
        data: SAB,
        atividade: 'inferiores',
        puxado: 'longao',
      },
    ]);
    expect(previa.ajustes).toEqual([]);
    // Na véspera da qualidade, é ela que vira leve.
    const terca = verPrevia(estado, mover(estado, QUI, TER), SEG);
    expect(terca.ajustes).toMatchObject([
      { tipo: 'qualidadeVirouLeve', data: QUA, motivo: 'pernaNaVespera' },
    ]);
  });

  it('RK-7: trazer o longão da semana que vem antes do desta passa do passo', () => {
    const semanaDois = viver(comecar(RESPOSTAS), '2027-01-04', '2027-01-15');
    // Longões: 8,5 em 17/01 e 9 em 24/01. Hoje é sexta, e o de 24/01 vem para hoje.
    const previa = verPrevia(semanaDois, mover(semanaDois, DOM, '2027-01-15'), '2027-01-15');
    expect(previa.descricao).toMatchObject({ tipo: 'encaixar', para: '2027-01-15' });
    expect(previa.riscos).toContainEqual({
      codigo: 'RK-7',
      motivo: 'longaoAcimaDoPasso',
      data: '2027-01-15',
      diferencaKm: 1,
    });
  });

  it('RN-42.3: a perna de domingo sai da véspera de um longão que foi para a segunda', () => {
    const comPerna = { ...RESPOSTAS, corridasPorSemana: 3, atividades: { inferiores: 1 } };
    const estado = naSemana3(comPerna);
    const armado = mudar(estado, mover(estado, SEG, DOM, 'inferiores'), SEG);
    const pedido = mover(armado, '2027-01-31', PROXIMA_SEG, 'longao');
    const previa = verPrevia(armado, pedido, SEG);
    expect(previa.ajustes).toMatchObject([{ tipo: 'pernaMudouDeDia', de: DOM, para: SEG }]);
    // Dois longões seguidos não têm conserto: fica o aviso.
    expect(previa.riscos).toMatchObject([{ motivo: 'puxadosSeguidos', dias: [DOM, PROXIMA_SEG] }]);
    const depois = mudar(armado, pedido, SEG);
    expect(noDia(depois, DOM)).toEqual(['longao 9']);
    expect(noDia(depois, SEG)).toEqual(['inferiores']);
  });

  it('P-41: a lista de dias continua rápida no fim de um plano longo', () => {
    const longo = {
      ...RESPOSTAS,
      distanciaKm: 42.2,
      atividades: { superiores: 3, inferiores: 2, natacao: 3 },
      dataDoObjetivo: '2027-11-07',
    };
    const hoje = '2027-10-18';
    const estado = viver(comecar(longo), longo.inicio!, hoje);
    const { id } = treinoEm(estado, somarDias(hoje, 2));
    const inicio = performance.now();
    expect(opcoesDeDia(estado, id, em(hoje)).length).toBeGreaterThan(5);
    // Eram 500 ms. A folga é para máquina lenta.
    expect(performance.now() - inicio).toBeLessThan(150);
  });

  it('RN-44: a lista de dias diz o que acontece em cada um', () => {
    const estado = naSemana3();
    const opcoes = opcoesDeDia(estado, treinoEm(estado, QUA).id, em(SEG));
    expect(
      opcoes.map(({ data, acao, com, recusa: motivo, semanaQueVem, mexeEmOutros }) => [
        data,
        acao,
        com?.tipo ?? motivo,
        semanaQueVem,
        mexeEmOutros,
      ]),
    ).toEqual([
      // Domingo teve longão: na segunda, a qualidade viraria leve.
      [SEG, 'troca', 'leve', false, true],
      [TER, 'livre', null, false, false],
      [QUI, 'livre', null, false, false],
      [SEX, 'troca', 'leve', false, true],
      [SAB, 'livre', null, false, true],
      [DOM, 'troca', 'longao', false, false],
      [PROXIMA_SEG, 'noLugarDe', 'leve', true, true],
      ['2027-01-26', 'indisponivel', 'soNoLugarDeLeve', true, false],
      ['2027-01-27', 'noLugarDe', 'leve', true, false],
    ]);
    expect(opcoes[1]!.noDia.map(({ tipo }) => tipo)).toEqual(['superiores']);
  });

  it('CA-15: um treino de amanhã pode vir para hoje', () => {
    const estado = naSemana3(RESPOSTAS, TER);
    const depois = mudar(estado, mover(estado, QUA, TER), TER);
    expect(noDia(depois, TER)).toEqual(['progressivo 6', 'superiores']);
    expect(valor(marcarFeito(depois, treinoEm(depois, TER).id, em(TER))).revisao).toBe(
      depois.revisao + 1,
    );
  });

  it('RN-44: os motivos de recusa', () => {
    const cheia = { ...RESPOSTAS, atividades: { superiores: 4, natacao: 4, iogaOuPilates: 2 } };
    const estado = naSemana3(cheia, TER);
    const quarta = treinoEm(estado, QUA).id;
    const motivo = (para: string, treinoId = quarta) =>
      recusa(estado, { tipo: 'mover', treinoId, para }, TER);
    expect(motivo(QUA)).toBe('mesmoDia');
    expect(motivo(SEG)).toBe('foraDoPrazo');
    expect(motivo('2027-01-28')).toBe('foraDoPrazo');
    const opcoes = opcoesDeDia(estado, quarta, em(TER)).map(({ recusa: r }) => r);
    expect(opcoes).toContain('temDuasAtividades');
    const superiores = opcoesDeDia(estado, treinoEm(estado, TER, 'superiores').id, em(TER));
    expect(superiores.map(({ recusa: r }) => r)).toContain('temMesmaAtividade');
    expect(superiores.map(({ recusa: r }) => r)).toContain('temDuasAtividades');
    expect(motivo(QUI, 'x')).toBe('treinoNaoExiste');
  });

  it('RN-44: pendente não troca com puxado, e hoje com corrida feita não recebe outra', () => {
    const quinta = viver(naSemana3(), SEG, QUI, ({ data }) => (data === QUA ? null : 'feito'));
    expect(recusa(quinta, mover(quinta, QUA, DOM), QUI)).toBe('temPuxado');
    const segunda = naSemana3();
    const feita = valor(marcarFeito(segunda, treinoEm(segunda, SEG).id, em(SEG)));
    expect(recusa(feita, mover(feita, QUA, SEG), SEG)).toBe('jaTreinou');
    expect(recusa(feita, mover(feita, SEG, TER), SEG)).toBe('treinoNaoMuda');
  });

  it('RN-44: pendente refeito não aumenta as corridas da outra semana', () => {
    const proxima = viver(naSemana3(), SEG, PROXIMA_SEG, ({ data }) =>
      data === DOM ? null : 'feito',
    );
    const depois = mudar(proxima, mover(proxima, DOM, '2027-01-27'), PROXIMA_SEG);
    const corridas = semanaDoDia(depois.plano!, PROXIMA_SEG)!.treinos!.filter(
      ({ distanciaKm }) => distanciaKm !== null,
    );
    expect(corridas).toHaveLength(4);
    expect(treinoEm(depois, '2027-01-27', 'longao').id).toMatch(/r$/);
    // Refazer de novo gera outro id.
    const outraVez = viver(depois, PROXIMA_SEG, '2027-01-28', () => null);
    const refeito = mudar(
      outraVez,
      mover(outraVez, '2027-01-27', '2027-01-29', 'longao'),
      '2027-01-28',
    );
    expect(treinoEm(refeito, '2027-01-29', 'longao').id).toMatch(/rr$/);
  });

  it('RN-20: nada vai para a véspera do objetivo, nem puxado para os 3 dias antes', () => {
    const final = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-08');
    const motivo = (de: string, para: string) =>
      recusa(final, mover(final, de, para), '2027-03-08');
    expect(motivo('2027-03-12', '2027-03-13')).toBe('pertoDoObjetivo');
    expect(motivo('2027-03-10', '2027-03-11')).toBe('pertoDoObjetivo');
    // Nem trocando: a sexta receberia o ritmo do objetivo.
    expect(motivo('2027-03-12', '2027-03-10')).toBe('pertoDoObjetivo');
    expect(motivo('2027-03-12', '2027-03-11')).toBeNull();
    expect(opcoesDeDia(final, treinoEm(final, '2027-03-14').id, em('2027-03-08'))).toEqual([]);
    expect(motivo('2027-03-14', '2027-03-12')).toBe('treinoNaoMuda');
  });
});

describe('semana mais leve (RN-45)', () => {
  it('CA-25: de quarta a domingo a 70%, sem qualidade, e uma vez só', () => {
    const quarta = naSemana3(RESPOSTAS, QUA);
    const antes = semana(quarta);
    const depois = mudar(quarta, { tipo: 'semanaMaisLeve' }, QUA);
    expect(semana(depois)).toEqual([
      ...antes.slice(0, 2),
      'leve 4',
      'inferiores',
      'leve 4',
      '–',
      'longao 6',
    ]);
    expect(recusaDaSemanaMaisLeve(depois, QUI)).toBe('semanaJaMaisLeve');
    // As semanas seguintes não mudam por isso.
    expect(depois.plano!.semanas.slice(3)).toEqual(quarta.plano!.semanas.slice(3));
    // Desfeita, volta a estar disponível.
    expect(recusaDaSemanaMaisLeve(valor(desfazer(depois, em(QUA))), QUA)).toBeNull();
  });

  it('RN-45: corrida e caminhada vai para a etapa mais leve; na etapa 1, menos repetições (P-14)', () => {
    const terceira = viver(comecar(PLANO_A), '2027-01-04', SEG);
    const leve = mudar(terceira, { tipo: 'semanaMaisLeve' }, SEG);
    // A 2 corre menos que a 3 e dura meio minuto a mais.
    expect(treinoEm(leve, TER).etapa).toBe(1);
    const primeira = mudar(comecar(PLANO_A), { tipo: 'semanaMaisLeve' }, '2027-01-04');
    expect(treinoEm(primeira, '2027-01-04').blocos[1]).toMatchObject({ vezes: 5, duracaoMin: 1 });
  });

  it('RN-45: quando não vale', () => {
    const estado = iniciarPlano(estadoInicial(), planoDe(completas(RESPOSTAS)));
    expect(recusaDaSemanaMaisLeve(estado, '2027-01-02')).toBe('antesDoInicio');
    const final = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-08');
    expect(recusaDaSemanaMaisLeve(final, '2027-03-08')).toBe('semanaDoObjetivo');
    const domingo = naSemana3(RESPOSTAS, DOM);
    const feito = valor(marcarFeito(domingo, treinoEm(domingo, DOM).id, em(DOM)));
    expect(recusaDaSemanaMaisLeve(feito, DOM)).toBe('semCorridaAteDomingo');
    const curta = { ...BASE, nivel: 'iniciante', corridaMaisLongaKm: 3 } as const;
    expect(recusaDaSemanaMaisLeve(comecar(curta), curta.inicio!)).toBe('jaNoMinimo');
  });
});

describe('mudar a data do objetivo (RN-46)', () => {
  const pedido = (data: string): Pedido => ({ tipo: 'mudarData', data });

  it('CA-26: adiar não mexe na semana atual e leva o pico para perto da data nova', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, pedido('2027-05-30'), SEG);
    expect(previa.descricao).toEqual({ tipo: 'mudarData', de: '2027-05-02', para: '2027-05-30' });
    expect(previa.plano).toMatchObject({
      antes: { data: '2027-05-02', semanas: 17, maiorLongaoKm: 17 },
      depois: { data: '2027-05-30', semanas: 21, maiorLongaoKm: 17 },
    });
    const { semanas } = mudar(estado, pedido('2027-05-30'), SEG).plano!;
    expect(semanas[2]).toEqual(estado.plano!.semanas[2]);
    const cargas = semanas.filter(({ tipo }) => tipo === 'carga');
    expect(cargas.at(-1)).toMatchObject({ longaoKm: 17, numero: 19 });
    expect(semanas.map(({ numero }) => numero)).toEqual(semanas.map((_, i) => i + 1));
  });

  it('RN-46 e RK-1: antecipar demais avisa que o prazo ficou curto', () => {
    const estado = naSemana3();
    const previa = verPrevia(estado, pedido('2027-02-28'), SEG);
    expect(previa.riscos).toMatchObject([{ codigo: 'RK-1', data: '2027-02-28' }]);
    const depois = mudar(estado, pedido('2027-02-28'), SEG);
    expect(depois.plano!.riscos.map(({ codigo }) => codigo)).toEqual(['RK-1']);
    // Adiar de novo resolve, e o aviso some.
    const adiado = mudar(depois, pedido('2027-05-30'), SEG);
    expect(adiado.plano!.riscos).toEqual([]);
  });

  it('P-15: o objetivo na própria semana vira polimento a partir de hoje', () => {
    const quarta = naSemana3(RESPOSTAS, QUA);
    const depois = mudar(quarta, pedido(DOM), QUA);
    const [seg, ter, ...resto] = semana(depois);
    expect([seg, ter]).toEqual(semana(quarta).slice(0, 2));
    expect(resto).toEqual(['leve 3.5', 'superiores', 'leve 3.5', '–', 'objetivo 21.1']);
    expect(depois.plano!.semanas).toHaveLength(3);
    const feito = valor(marcarFeito(quarta, treinoEm(quarta, QUA).id, em(QUA)));
    const comFeito = mudar(feito, pedido(DOM), QUA);
    expect(noDia(comFeito, QUA)[0]).toBe('progressivo 6');
  });

  it('P-15: objetivo na segunda que vem deixa este domingo livre', () => {
    const quarta = naSemana3(RESPOSTAS, QUA);
    const depois = mudar(quarta, pedido(PROXIMA_SEG), QUA);
    expect(noDia(depois, DOM)).toEqual([]);
    expect(noDia(depois, PROXIMA_SEG)).toEqual(['objetivo 21.1']);
  });

  it('P-15: adiar na semana do objetivo deixa uma leve no dia dele', () => {
    const final = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-08');
    const depois = mudar(final, pedido('2027-04-04'), '2027-03-08');
    expect(noDia(depois, '2027-03-14')).toEqual(['leve 5']);
    expect(treinoEm(depois, '2027-03-14').antes).toMatchObject({ tipo: 'objetivo' });
    expect(depois.plano!.semanas).toHaveLength(13);
    expect(depois.plano!.semanas.at(-1)).toMatchObject({ tipo: 'objetivo', fim: '2027-04-04' });
  });

  it('RN-46: limites e recusas da data', () => {
    const estado = naSemana3();
    expect(limitesParaMudarAData(estado.plano!, SEG)).toEqual({ min: TER, max: '2028-01-03' });
    expect(recusa(estado, pedido('2027-05-02'), SEG)).toBe('nadaMudou');
    expect(recusa(estado, pedido(SEG), SEG)).toBe('dataInvalida');
    expect(recusa(estado, pedido('2028-01-04'), SEG)).toBe('dataInvalida');
    expect(recusa(estado, pedido('amanhã'), SEG)).toBe('dataInvalida');
    const sem = comecar({ ...RESPOSTAS, objetivo: 'semObjetivo' });
    expect(recusa(sem, pedido('2027-05-30'), '2027-01-04')).toBe('dataInvalida');
    const domingo = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-14');
    const feito = valor(marcarFeito(domingo, treinoEm(domingo, '2027-03-14').id, em('2027-03-14')));
    expect(recusa(feito, pedido('2027-04-04'), '2027-03-14')).toBe('planoConcluido');
  });

  it('RN-46: antes do início, o plano inteiro é refeito', () => {
    const estado = iniciarPlano(estadoInicial(), planoDe(completas(RESPOSTAS)));
    const depois = mudar(estado, pedido('2027-05-30'), '2027-01-01');
    expect(depois.plano!.semanas).toHaveLength(21);
    expect(noDia(depois, '2027-01-04')).toEqual(noDia(estado, '2027-01-04'));
  });

  it('RN-46: a semana que vem já arrumada mantém os dias e recebe as medidas novas', () => {
    const estado = naSemana3();
    const arrumada = mudar(estado, mover(estado, '2027-01-29', '2027-01-30'), SEG);
    const antes = semanaDoDia(arrumada.plano!, PROXIMA_SEG)!;
    const depois = mudar(arrumada, pedido('2027-03-07'), SEG);
    const nova = semanaDoDia(depois.plano!, PROXIMA_SEG)!;
    expect(nova.treinos!.map(({ data }) => data)).toEqual(antes.treinos!.map(({ data }) => data));
    expect(nova.replanejada).toBe(true);
  });
});

describe('mudar o plano (RN-46)', () => {
  const novo = (estado: Estado, mudanca: RespostasParciais, hoje: string): Pedido => {
    const respostas = mudarRespostas(respostasParaMudar(estado, hoje)!, mudanca);
    return { tipo: 'planoNovo', plano: planoDe(valor(completarRespostas(respostas, hoje))) };
  };

  it('CA-27: de 4 para 3 corridas, plano novo de hoje, com o passado e as marcações', () => {
    const quarta = naSemana3(RESPOSTAS, QUA);
    const depois = mudar(quarta, novo(quarta, { corridasPorSemana: 3 }, QUA), QUA);
    expect(depois.plano).toMatchObject({ id: 'p2', respostas: { inicio: QUA } });
    expect(depois.plano!.semanas[0]).toMatchObject({ numero: 1, inicio: QUA, tipo: 'entrada' });
    expect(depois.anteriores).toHaveLength(1);
    expect(treinoEm(depois, SEG)).toEqual(treinoEm(quarta, SEG));
    expect(semanaDoDia(depois.anteriores[0]!, SEG)).toMatchObject({ fim: TER, corridas: 1 });
    expect(depois.mudancas[0]).toMatchObject({
      descricao: { tipo: 'planoNovo', objetivo: 'completar', distanciaKm: 21.1 },
      primeiroDia: QUA,
      // Dos 17 do plano antigo, faltam 15, os mesmos do novo (P-99).
      plano: { antes: { semanas: 15 }, depois: { semanas: 15 } },
    });
  });

  it('CA-27: se hoje já tem marcação, começa amanhã', () => {
    const quarta = naSemana3(RESPOSTAS, QUA);
    const feito = valor(marcarFeito(quarta, treinoEm(quarta, QUA).id, em(QUA)));
    expect(respostasParaMudar(feito, QUA)!.inicio).toBe(QUI);
    const depois = mudar(feito, novo(feito, { corridasPorSemana: 3 }, QUA), QUA);
    expect(treinoEm(depois, QUA).situacao).toBe('feito');
    expect(depois.plano!.respostas.inicio).toBe(QUI);
    // Hoje já não serve como início.
    const hoje = planoDe(completas({ ...RESPOSTAS, inicio: QUA }, QUA));
    expect(recusa(feito, { tipo: 'planoNovo', plano: hoje }, QUA)).toBe('dataInvalida');
  });

  it('CA-28: desfazer o plano novo devolve o antigo inteiro', () => {
    const quarta = naSemana3(RESPOSTAS, QUA);
    const depois = mudar(quarta, novo(quarta, { corridasPorSemana: 3 }, QUA), QUA);
    // Marcar um treino de um dia que a mudança não tocou não atrapalha, e a marca fica.
    const { id } = treinoEm(depois, TER);
    const marcado = valor(marcarNaoFeito(depois, id, em(QUA)));
    const volta = valor(desfazer(marcado, em(QUA)));
    expect(volta.anteriores).toEqual([]);
    expect(volta.plano!.id).toBe('p1');
    expect(treinoEm(volta, TER).situacao).toBe('naoFeito');
    expect(volta.plano!.semanas.slice(3)).toEqual(quarta.plano!.semanas.slice(3));
  });

  it('RN-46: a corrida mais longa vem da maior marcada, sem o teto da RN-15', () => {
    const iniciante = { ...RESPOSTAS, nivel: 'iniciante', corridaMaisLongaKm: 6 } as const;
    const comData = { ...iniciante, dataDoObjetivo: '2027-08-29' };
    const estado = viver(comecar(comData), '2027-01-04', '2027-06-21');
    const respostas = respostasParaMudar(estado, '2027-06-21')!;
    expect(respostas.corridaMaisLongaKm!).toBeGreaterThan(6);
    expect(respostas.historico).toEqual({
      maiorCorridaKm: respostas.corridaMaisLongaKm,
      etapa: null,
    });
    const plano = planoDe(completas(respostas, '2027-06-21'));
    expect(plano.semanas[0]!.longaoKm).toBe(respostas.corridaMaisLongaKm);
    // Corrigida para mais do que foi marcado, o teto volta a valer.
    const exagero = mudarRespostas(respostas, { corridaMaisLongaKm: 40 });
    expect(planoDe(completas(exagero, '2027-06-21')).semanas[0]!.longaoKm).toBe(
      respostas.corridaMaisLongaKm,
    );
  });

  it('P-07: na corrida e caminhada, o plano novo parte da etapa em que a pessoa está', () => {
    const estado = viver(comecar(PLANO_A), '2027-01-04', '2027-02-08');
    const respostas = respostasParaMudar(estado, '2027-02-08')!;
    expect(respostas.historico!.etapa).toBe(6);
    expect(respostas).not.toHaveProperty('corridaMaisLongaKm');
    const depois = mudar(
      estado,
      novo(estado, { corridasPorSemana: 4 }, '2027-02-08'),
      '2027-02-08',
    );
    expect(depois.plano!.semanas.slice(0, 5).map(({ etapa }) => etapa)).toEqual([6, 7, 8, 9, null]);
    // Quem já passou da última segue na corrida contínua.
    const pronto = viver(comecar(PLANO_A), '2027-01-04', '2027-03-22');
    const plano = planoDe(completas(respostasParaMudar(pronto, '2027-03-22')!, '2027-03-22'));
    expect(plano.semanas[0]).toMatchObject({ etapa: null, longaoKm: 4.5 });
    const naNove = viver(comecar(PLANO_A), '2027-01-04', '2027-03-08');
    expect(respostasParaMudar(naNove, '2027-03-08')!.historico!.etapa).toBe(10);
    const seguinte = planoDe(completas(respostasParaMudar(naNove, '2027-03-08')!, '2027-03-08'));
    expect(seguinte.semanas[0]!.longaoKm).toBe(4);
  });

  it('P-02: antes do início, o plano novo parte da data de início', () => {
    const estado = iniciarPlano(estadoInicial(), planoDe(completas(RESPOSTAS)));
    const hoje = '2027-01-01';
    expect(respostasParaMudar(estado, hoje)).toMatchObject({ inicio: '2027-01-04', idade: 34 });
    const depois = mudar(estado, novo(estado, { idade: 60 }, hoje), hoje);
    expect(depois.plano!.respostas).toMatchObject({ inicio: '2027-01-04', idade: 60 });
    expect(depois.anteriores).toEqual([]);
    expect(valor(desfazer(depois, em(hoje))).plano).toEqual(estado.plano);
    const passado = planoDe(completas({ ...RESPOSTAS, inicio: '2026-12-31' }, '2026-12-31'));
    expect(recusa(estado, { tipo: 'planoNovo', plano: passado }, hoje)).toBe('dataInvalida');
  });

  it('P-04: treino tirado hoje, de um plano já trocado, não volta para um lugar ocupado', () => {
    const estado = naSemana3();
    const { id } = treinoEm(estado, SEG);
    const semLeve = mudar(estado, tirar(estado, SEG), SEG);
    const ocupado = mudar(semLeve, mover(semLeve, SEX, SEG), SEG);
    const trocado = mudar(ocupado, novo(ocupado, { idade: 40 }, SEG), SEG);
    expect(trocado.plano!.respostas.inicio).toBe(TER);
    expect(voltarParaOPlano(trocado, id, em(SEG))).toEqual({ ok: false, erro: 'lugarOcupado' });
  });

  it('RN-46: distingue nada, só a data e outra coisa', () => {
    const estado = naSemana3();
    const atuais = respostasParaMudar(estado, SEG)!;
    const com = (mudanca: RespostasParciais) =>
      classificarMudanca(estado, mudarRespostas(atuais, mudanca), SEG);
    expect(com({})).toBe('nada');
    expect(com({ idade: 34 })).toBe('nada');
    expect(com({ dataDoObjetivo: '2027-05-30' })).toBe('data');
    expect(com({ dataDoObjetivo: '2020-01-01' })).toBe('data');
    expect(com({ idade: 35 })).toBe('plano');
    expect(classificarMudanca(estadoInicial(), {}, SEG)).toBe('nada');
  });

  it('P-40: trocar só a data com a meta sugerida continua o plano, e a meta fica', () => {
    const estado = viver(comecar(PLANO_B), PLANO_B.inicio!, SEG);
    const atuais = respostasParaMudar(estado, SEG)!;
    const so = mudarRespostas(atuais, { dataDoObjetivo: '2027-04-04' });
    expect(classificarMudanca(estado, so, SEG)).toBe('data');
    // Quem devolve a mesma meta antes de perguntar também não mudou nada.
    expect(classificarMudanca(estado, { ...so, metaSegundos: 3410 }, SEG)).toBe('data');
    const comMeta = mudarRespostas(atuais, { metaSegundos: 3300 });
    expect(classificarMudanca(estado, comMeta, SEG)).toBe('plano');
    const depois = mudar(estado, { tipo: 'mudarData', data: '2027-04-04' }, SEG);
    expect(depois.plano!.respostas).toMatchObject({ metaSegundos: 3410, metaSugerida: true });
  });

  it('RN-46: sem plano, não há respostas para mudar', () => {
    expect(respostasParaMudar(estadoInicial(), SEG)).toBeNull();
  });
});

describe('desfazer (RN-47)', () => {
  it('CA-28: volta exatamente ao que era', () => {
    const estado = naSemana3();
    const pedidos: Pedido[] = [
      mover(estado, DOM, SEX),
      tirar(estado, QUA, true),
      { tipo: 'semanaMaisLeve' },
      { tipo: 'mudarData', data: '2027-05-30' },
    ];
    for (const pedido of pedidos) {
      const volta = valor(desfazer(mudar(estado, pedido, SEG), em(SEG)));
      expect(volta.plano).toEqual(estado.plano);
      expect(volta.mudancas[0]!.desfeitaEm).toBe(em(SEG).agora);
    }
  });

  it('CA-28: com um treino afetado já marcado, não dá mais', () => {
    const estado = naSemana3();
    const trocado = mudar(estado, mover(estado, QUA, SEG), SEG);
    const marcado = valor(marcarFeito(trocado, treinoEm(trocado, SEG).id, em(SEG)));
    expect(recusaDeDesfazer(marcado, SEG)).toBe('treinoAfetadoMarcado');
    expect(desfazer(marcado, em(SEG))).toEqual({ ok: false, erro: 'treinoAfetadoMarcado' });
  });

  it('RN-47: depois do primeiro dia afetado, também não', () => {
    const estado = naSemana3();
    const trocado = mudar(estado, mover(estado, QUI, QUA), SEG);
    expect(recusaDeDesfazer(trocado, QUA)).toBeNull();
    expect(recusaDeDesfazer(abrirODia(trocado, em(QUI)), QUI)).toBe('diaAfetadoPassou');
  });

  it('RN-47: só a mais recente, e sem refazer', () => {
    const estado = naSemana3();
    const uma = mudar(estado, mover(estado, SEX, SAB), SEG);
    const duas = mudar(uma, mover(uma, TER, QUI), SEG);
    const volta = valor(desfazer(duas, em(SEG)));
    expect(volta.plano).toEqual(uma.plano);
    expect(recusaDeDesfazer(volta, SEG)).toBe('semMudanca');
    expect(recusaDeDesfazer(estadoInicial(), SEG)).toBe('semMudanca');
  });

  it('RN-47: a marcação feita depois em outro treino fica', () => {
    const estado = naSemana3();
    const trocado = mudar(estado, mover(estado, SEX, SAB), SEG);
    const marcado = valor(marcarFeito(trocado, treinoEm(trocado, SEG).id, em(SEG)));
    const volta = valor(desfazer(marcado, em(SEG)));
    expect(treinoEm(volta, SEG).situacao).toBe('feito');
    expect(noDia(volta, SEX)).toEqual(['leve 6']);
  });

  it('RN-47: "não vou fazer" de hoje, marcado como feito, desfaz a retirada', () => {
    const estado = naSemana3();
    const fora = mudar(estado, tirar(estado, SEG), SEG);
    const fez = valor(marcarFeito(fora, treinoEm(fora, SEG).id, em(SEG)));
    expect(treinoEm(fez, SEG).situacao).toBe('feito');
    expect(fez.mudancas[0]!.desfeitaEm).not.toBeNull();
  });

  it('RN-39 e RN-47: desfeita depois da virada, a semana passa pela conta de novo', () => {
    // Domingo, com o longão da semana perdido: adiar só muda dias da semana que vem.
    const domingo = viver(naSemana3(), SEG, DOM, ({ tipo }) =>
      tipo === 'longao' ? null : 'feito',
    );
    const adiado = mudar(domingo, { tipo: 'mudarData', data: '2027-07-25' }, DOM);
    expect(adiado.mudancas[0]!.primeiroDia > DOM).toBe(true);
    const virada = abrirODia(adiado, em(PROXIMA_SEG));
    const volta = valor(desfazer(virada, em(PROXIMA_SEG)));
    expect(volta.plano!.respostas.dataDoObjetivo).toBe('2027-05-02');
    expect(volta.emCurso).toMatchObject({ segunda: PROXIMA_SEG });
    expect(volta.emCurso!.medida).not.toBeNull();
    expect(abrirODia(volta, em(PROXIMA_SEG))).toBe(volta);
  });
});
