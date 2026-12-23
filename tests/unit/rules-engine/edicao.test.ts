// "Mudar o plano": o que o app sabe fica (RN-78), o que falta (RN-79), continua ou recomeça (RN-80) e
// uma prévia que diz o que será gravado (RN-81).
import { describe, expect, it } from '@jest/globals';

import {
  aceitarAlternativa,
  avisosDoSetup,
  classificarMudanca,
  completarRespostas,
  dataNaEdicao,
  desfazer,
  editarRespostas,
  efeitoDaEdicao,
  estadoInicial,
  limitesNaEdicao,
  marcarFeito,
  metaAoSair,
  pedidoDeRitmo,
  respostasParaMudar,
  somarDias,
  sugerirPrazo,
  type EfeitoNoPlano,
  type Estado,
  type Pedido,
  type RespostasParciais,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comecar,
  completas,
  em,
  HOJE,
  mudar,
  PLANO_A,
  PLANO_B,
  planoDe,
  treinoEm,
  valor,
  verPrevia,
  viver,
} from './apoio';

const cinco = (minutos: number) => ({ distanciaKm: 5, segundos: minutos * 60 });

/** A edição aberta, com uma troca depois da outra. */
function editando(estado: Estado, hoje = HOJE, recomecar = false) {
  const trocar = (respostas: RespostasParciais, ...mudancas: RespostasParciais[]) =>
    mudancas.reduce(
      (atuais, mudanca) => editarRespostas(estado, atuais, mudanca, hoje, { recomecar }),
      respostas,
    );
  const inicio = respostasParaMudar(estado, hoje)!;
  return {
    inicio,
    trocar: (...mudancas: RespostasParciais[]) => trocar(inicio, ...mudancas),
    efeito: (respostas: RespostasParciais) =>
      efeitoDaEdicao(estado, respostas, hoje, { recomecar }),
    data: (respostas: RespostasParciais) => dataNaEdicao(estado, respostas, hoje),
    tipo: (respostas: RespostasParciais) => classificarMudanca(estado, respostas, hoje),
  };
}

/** O pedido que a loja faz para as respostas editadas. */
function pedidoDe(estado: Estado, respostas: RespostasParciais, hoje: string): Pedido {
  const tipo = classificarMudanca(estado, respostas, hoje);
  if (tipo === 'ritmo') return pedidoDeRitmo(respostas);
  if (tipo === 'data') return { tipo: 'mudarData', data: respostas.dataDoObjetivo! };
  return { tipo: 'planoNovo', plano: planoDe(completas(respostas, hoje)) };
}

const plano = (efeito: ReturnType<typeof efeitoDaEdicao>): EfeitoNoPlano => {
  if (efeito.tipo !== 'continua' && efeito.tipo !== 'recomeca') throw new Error(efeito.tipo);
  return efeito;
};

describe('o que o app já sabe fica (RN-78)', () => {
  const COMPLETAR: RespostasParciais = { ...BASE, atividades: { superiores: 2 } };

  it('CA-76 e CA-81: completar → melhorar o tempo mantém data, distância e o resto', () => {
    const estado = comecar(COMPLETAR);
    const { inicio, trocar, efeito, data } = editando(estado);
    expect(inicio.dataSugerida).toBe(true);
    const respostas = trocar({ objetivo: 'melhorarTempo' });
    expect(respostas).toEqual({ ...inicio, objetivo: 'melhorarTempo' });
    expect(data(respostas)).toEqual({ tipo: 'doPlano', data: inicio.dataDoObjetivo });
    // Sem o tempo recente, dá para confirmar.
    expect(plano(efeito(respostas))).toMatchObject({
      tipo: 'recomeca',
      mudou: ['objetivo'],
      naoMuda: ['data', 'corridasPorSemana', 'atividades', 'corridaHoje'],
      depois: { metaSegundos: null, tempoRecente: null },
    });
    const novo = mudar(estado, pedidoDe(estado, respostas, HOJE), HOJE);
    expect(novo.plano!.respostas.dataDoObjetivo).toBe(inicio.dataDoObjetivo);
  });

  it('CA-77: com o tempo já informado, a meta sugerida já vem pronta', () => {
    const { trocar, efeito } = editando(comecar({ ...COMPLETAR, tempoRecente: cinco(28) }));
    const { depois, mudou } = plano(efeito(trocar({ objetivo: 'melhorarTempo' })));
    expect(depois.tempoRecente).toEqual(cinco(28));
    expect(depois.metaSegundos).toBeGreaterThan(3000);
    expect(depois.metaSugerida).toBe(true);
    expect(mudou).toEqual(['objetivo', 'meta']);
  });

  it('CA-78: meta à mão, "Completar" e voltar: a meta é a mesma, e nada mudou', () => {
    const { inicio, trocar, efeito } = editando(comecar({ ...PLANO_B, metaSegundos: 3300 }));
    const completar = trocar({ objetivo: 'completar' });
    expect(plano(efeito(completar)).depois.metaSegundos).toBeNull();
    const voltou = trocar({ objetivo: 'completar' }, { objetivo: 'melhorarTempo' });
    expect(voltou).toEqual(inicio);
    expect(voltou.metaSegundos).toBe(3300);
    expect(efeito(voltou)).toEqual({ tipo: 'nada' });
  });

  it.each<[string, RespostasParciais, RespostasParciais[]]>([
    ['objetivo e distância', PLANO_B, [{ objetivo: 'semObjetivo' }, { objetivo: 'melhorarTempo' }]],
    [
      'distância, com meta à mão',
      { ...PLANO_B, metaSegundos: 3300 },
      [{ distanciaKm: 5 }, { distanciaKm: 10 }],
    ],
    ['distância, com meta sugerida', PLANO_B, [{ distanciaKm: 21.1 }, { distanciaKm: 10 }]],
    ['tempo recente', PLANO_B, [{ tempoRecente: cinco(25) }, { tempoRecente: cinco(28) }]],
    [
      'tirar e devolver o tempo',
      PLANO_B,
      [{ tempoRecente: undefined }, { tempoRecente: cinco(28) }],
    ],
    ['meta', PLANO_B, [{ metaSegundos: 3300 }, { metaSegundos: undefined }]],
    ['data', BASE, [{ dataDoObjetivo: '2027-06-06' }, { dataDoObjetivo: undefined }]],
    ['atividades', BASE, [{ atividades: { natacao: 1 } }, { atividades: { natacao: 0 } }]],
    ['nível', BASE, [{ nivel: 'naoPraticante' }, { nivel: 'intermediario' }]],
  ])('trocar e voltar é nada mudou: %s', (_, respostas, mudancas) => {
    const { trocar, tipo, efeito } = editando(comecar(respostas));
    expect(tipo(trocar(mudancas[0]!))).not.toBe('nada');
    const voltou = trocar(...mudancas);
    expect(tipo(voltou)).toBe('nada');
    expect(efeito(voltou)).toEqual({ tipo: 'nada' });
  });

  it('a meta à mão cai com outra distância, e vem a sugestão dela', () => {
    const { trocar, efeito } = editando(comecar({ ...PLANO_B, metaSegundos: 3300 }));
    const respostas = trocar({ distanciaKm: 5 });
    expect(respostas).not.toHaveProperty('metaSegundos');
    const { depois } = plano(efeito(respostas));
    expect(depois).toMatchObject({ metaSugerida: true, distanciaKm: 5 });
    expect(depois.metaSegundos).toBeLessThan(28 * 60);
    // Outra resposta, com a mesma distância, não mexe nela.
    expect(trocar({ corridasPorSemana: 3 }).metaSegundos).toBe(3300);
  });

  it('CA-79: a data fica com outra distância, e a sugerida se aceita pelo aviso', () => {
    const estado = comecar({ ...BASE, distanciaKm: 5 });
    const { inicio, trocar, data } = editando(estado);
    const meia = trocar({ distanciaKm: 21.1 });
    expect(meia.dataDoObjetivo).toBe(inicio.dataDoObjetivo);
    const prazo = avisosDoSetup(meia, HOJE).find(({ risco }) => risco.codigo === 'RK-1')!;
    const comData = prazo.alternativas.find(({ tipo }) => tipo === 'data')!;
    const aceita = aceitarAlternativa(estado, meia, comData.respostas, HOJE);
    expect(aceita).toMatchObject({
      distanciaKm: 21.1,
      dataDoObjetivo: sugerirPrazo(meia, HOJE)!.data,
    });
    expect(data(aceita)).toEqual({
      tipo: 'trocada',
      data: aceita.dataDoObjetivo,
      antes: inicio.dataDoObjetivo,
    });
    // Aceita, é escolha da pessoa: outra resposta não a desfaz.
    const depois = editarRespostas(estado, aceita, { idade: 40 }, HOJE);
    expect(depois.dataDoObjetivo).toBe(aceita.dataDoObjetivo);
    // As outras alternativas não levam a data embora.
    const menor = prazo.alternativas.find(({ tipo }) => tipo === 'distancia');
    if (menor) {
      const comMenor = aceitarAlternativa(estado, meia, menor.respostas, HOJE);
      expect(comMenor.dataDoObjetivo).toBe(inicio.dataDoObjetivo);
    }
  });

  it('P-340: só outra distância válida tira a meta; a de sempre, digitada de novo, não', () => {
    const estado = comecar({ ...PLANO_B, metaSegundos: 3300 });
    const { inicio } = editando(estado);
    const como = { distanciaDaMeta: 10 };
    const digitar = (respostas: RespostasParciais, distanciaKm: number | undefined) =>
      editarRespostas(estado, respostas, { distanciaKm }, HOJE, como);
    const comOutra = editarRespostas(estado, inicio, { metaSegundos: 3000 }, HOJE, como);
    for (const passagem of [undefined, 0, 1000]) {
      const noMeio = digitar(comOutra, passagem);
      expect(noMeio.metaSegundos).toBe(3000);
      expect(digitar(noMeio, 10).metaSegundos).toBe(3000);
      expect(digitar(noMeio, 12)).not.toHaveProperty('metaSegundos');
    }
  });

  it('P-345: meta apagada ou incompleta ao sair volta à última válida, e a inteira fica', () => {
    const estado = comecar(PLANO_B);
    const { inicio, trocar, tipo } = editando(estado);
    const deAntes = { metaSegundos: inicio.metaSegundos!, metaSugerida: true };
    const sair = (metaSegundos: number, antes: Parameters<typeof metaAoSair>[2]) =>
      metaAoSair(estado, trocar({ metaSegundos }), antes, HOJE);
    for (const incompleta of [0, 5, 350]) {
      // A sugerida do plano volta a ser sugerida.
      expect(sair(incompleta, deAntes)).toEqual(inicio);
      expect(sair(incompleta, { metaSegundos: 3300 }).metaSegundos).toBe(3300);
    }
    expect(sair(3000, deAntes).metaSegundos).toBe(3000);
    // Sem nenhuma antes, a sugestão: com outra distância, a dela.
    const longe = trocar({ distanciaKm: 21.1 }, { metaSegundos: 0 });
    const semMeta = metaAoSair(estado, longe, {}, HOJE);
    expect(semMeta).not.toHaveProperty('metaSegundos');
    expect(tipo(semMeta)).toBe('plano');
  });

  it('a meta que o aviso oferece é a que fica', () => {
    const estado = comecar(PLANO_B);
    const { trocar, efeito } = editando(estado);
    const puxada = trocar({ metaSegundos: 2700, corridasPorSemana: 3 });
    const aviso = avisosDoSetup(puxada, HOJE).find(({ risco }) => risco.codigo === 'RK-5')!;
    const [alternativa] = aviso.alternativas;
    if (alternativa?.tipo !== 'meta') throw new Error('sem alternativa de meta');
    const aceita = aceitarAlternativa(estado, puxada, alternativa.respostas, HOJE);
    expect(plano(efeito(aceita)).depois.metaSegundos).toBe(alternativa.metaSegundos);
    expect(aceita.corridasPorSemana).toBe(3);
  });

  it('CA-80: de "Sem objetivo" desde o começo, falta só a distância, e a data vem sugerida', () => {
    const estado = comecar({ ...BASE, objetivo: 'semObjetivo', distanciaKm: undefined });
    const { inicio, trocar, efeito, data } = editando(estado);
    expect(inicio).not.toHaveProperty('distanciaKm');
    const semDistancia = trocar({ objetivo: 'melhorarTempo' });
    expect(efeito(semDistancia)).toEqual({
      tipo: 'incompleta',
      erros: [
        { campo: 'distanciaKm', codigo: 'obrigatorio' },
        { campo: 'dataDoObjetivo', codigo: 'obrigatorio' },
      ],
    });
    expect(data(semDistancia)).toEqual({ tipo: 'faltaDistancia' });
    const dez = trocar({ objetivo: 'melhorarTempo' }, { distanciaKm: 10 });
    const prazo = sugerirPrazo(dez, HOJE)!;
    expect(data(dez)).toEqual({ tipo: 'sugerida', data: prazo.data, prazo });
    // Sem data do plano, a sugerida acompanha as respostas; a escolhida, não.
    const vinteUm = trocar(
      { objetivo: 'melhorarTempo' },
      { distanciaKm: 10 },
      { distanciaKm: 21.1 },
    );
    expect(vinteUm.dataDoObjetivo).toBe(sugerirPrazo(vinteUm, HOJE)!.data);
    expect(vinteUm.dataDoObjetivo).not.toBe(prazo.data);
    const escolhida = trocar(
      { objetivo: 'completar', distanciaKm: 10 },
      { dataDoObjetivo: '2027-06-06' },
      { distanciaKm: 12 },
    );
    expect(data(escolhida)).toEqual({ tipo: 'trocada', data: '2027-06-06', antes: null });
    expect(data(trocar({ objetivo: 'semObjetivo' }))).toEqual({ tipo: 'semData' });
  });

  it('a data escolhida e abandonada não atrapalha o tempo recente em "Sem objetivo"', () => {
    const estado = comecar({ ...BASE, objetivo: 'semObjetivo' });
    const { trocar, efeito } = editando(estado);
    const respostas = trocar(
      { objetivo: 'completar', distanciaKm: 10, dataDoObjetivo: '2027-06-06' },
      { objetivo: 'semObjetivo' },
      { tempoRecente: cinco(28) },
    );
    expect(plano(efeito(respostas)).mudou).toEqual(['tempoRecente']);
    const novo = mudar(estado, pedidoDe(estado, respostas, HOJE), HOJE);
    expect(novo.plano!.respostas).toMatchObject({ dataDoObjetivo: null, tempoRecente: cinco(28) });
  });

  it('de "Sem objetivo", vem a distância do plano mais recente que teve uma', () => {
    const primeiro = comecar({ ...BASE, distanciaKm: 12 });
    const feito = valor(marcarFeito(primeiro, treinoEm(primeiro, HOJE).id, em(HOJE)));
    const livre = { ...respostasParaMudar(feito, HOJE)!, objetivo: 'semObjetivo' } as const;
    const amanha = somarDias(HOJE, 1);
    const pedido: Pedido = { tipo: 'planoNovo', plano: planoDe(completas(livre, HOJE)) };
    const estado = mudar(feito, pedido, HOJE);
    const { inicio, trocar, efeito, tipo } = editando(estado, amanha);
    expect(estado.plano!.respostas.distanciaKm).toBeNull();
    expect(inicio.distanciaKm).toBe(12);
    expect(tipo(inicio)).toBe('nada');
    expect(plano(efeito(trocar({ objetivo: 'completar' }))).depois.distanciaKm).toBe(12);
  });

  it('a data que não cabe no plano novo dá lugar à sugerida, com o motivo, e volta se couber', () => {
    // Hoje já tem marcação: o plano novo começaria amanhã, que é o dia do objetivo.
    const objetivo = somarDias(HOJE, 1);
    const inicial = comecar({ ...PLANO_B, dataDoObjetivo: objetivo });
    const estado = valor(marcarFeito(inicial, treinoEm(inicial, HOJE).id, em(HOJE)));
    const { inicio, trocar, data } = editando(estado);
    expect(inicio).toMatchObject({ inicio: objetivo, dataDoObjetivo: objetivo });
    const outra = trocar({ corridasPorSemana: 3 });
    expect(data(outra)).toMatchObject({
      tipo: 'naoCabe',
      antes: objetivo,
      motivo: 'antesDoInicio',
      data: sugerirPrazo(outra, HOJE)!.data,
    });
    expect(trocar({ corridasPorSemana: 3 }, { corridasPorSemana: 4 })).toEqual(inicio);
    // Só o tempo recente: o plano continua, e a data é a dele.
    expect(trocar({ tempoRecente: cinco(27) }).dataDoObjetivo).toBe(objetivo);
  });

  it('antes do início, um começo mais tarde pode deixar a data sem lugar', () => {
    const inicio = '2027-02-01';
    const estado = comecar({ ...BASE, inicio, dataDoObjetivo: '2027-02-07' }, HOJE);
    const { trocar, data, efeito, inicio: abertas } = editando(estado);
    const depois = trocar({ inicio: '2027-02-10' });
    expect(data(depois)).toMatchObject({ tipo: 'naoCabe', motivo: 'antesDoInicio' });
    expect(plano(efeito(depois))).toMatchObject({
      tipo: 'recomeca',
      antesDoInicio: true,
      desde: '2027-02-10',
      mudou: ['data', 'inicio'],
    });
    expect(trocar({ inicio: '2027-02-10' }, { inicio })).toEqual(abertas);

    const longe = comecar({ ...BASE, inicio, dataDoObjetivo: '2028-01-31' }, HOJE);
    const cedo = editando(longe).trocar({ inicio: HOJE });
    expect(editando(longe).data(cedo)).toMatchObject({ tipo: 'naoCabe', motivo: 'longeDemais' });
  });

  it('sem plano, vale a edição do setup', () => {
    const sugerida = { ...BASE, dataDoObjetivo: '2027-03-14', dataSugerida: true };
    expect(editarRespostas(estadoInicial(), sugerida, { distanciaKm: 5 }, HOJE)).not.toHaveProperty(
      'dataDoObjetivo',
    );
    expect(efeitoDaEdicao(estadoInicial(), sugerida, HOJE)).toEqual({ tipo: 'nada' });
  });
});

describe('continua ou recomeça (RN-80)', () => {
  const SEG = '2027-02-15';
  const planoB = viver(comecar(PLANO_B), HOJE, SEG);

  it('data, tempo e meta continuam, em qualquer combinação', () => {
    const { trocar, efeito } = editando(planoB, SEG);
    const data = { dataDoObjetivo: '2027-04-11' };
    const casos: [RespostasParciais, string[]][] = [
      [data, ['data']],
      [{ tempoRecente: cinco(27) }, ['tempoRecente', 'meta']],
      [{ metaSegundos: 3300 }, ['meta']],
      [{ ...data, tempoRecente: cinco(27), metaSegundos: 3300 }, ['data', 'tempoRecente', 'meta']],
      [{ tempoRecente: undefined }, ['tempoRecente', 'meta']],
    ];
    for (const [mudanca, mudou] of casos) {
      expect(plano(efeito(trocar(mudanca)))).toMatchObject({
        tipo: 'continua',
        desde: SEG,
        parteDe: { longaoKm: null, etapa: null },
        mudou,
      });
    }
  });

  it.each<[string, RespostasParciais, string[]]>([
    ['objetivo', { objetivo: 'completar' }, ['objetivo', 'meta']],
    ['distância', { distanciaKm: 12 }, ['objetivo', 'meta']],
    ['nível', { nivel: 'avancado' }, ['corridaHoje']],
    ['corrida mais longa', { corridaMaisLongaKm: 6 }, ['corridaHoje']],
    ['idade', { idade: 35 }, ['corridaHoje']],
    ['corridas', { corridasPorSemana: 5 }, ['corridasPorSemana']],
    ['atividades', { atividades: { natacao: 1 } }, ['atividades']],
    [
      'corridas e data',
      { corridasPorSemana: 5, dataDoObjetivo: '2027-04-11' },
      ['data', 'corridasPorSemana'],
    ],
  ])('%s recomeça', (_, mudanca, mudou) => {
    const { trocar, efeito } = editando(planoB, SEG);
    const recomeco = plano(efeito(trocar(mudanca)));
    expect(recomeco).toMatchObject({ tipo: 'recomeca', desde: SEG, mudou, antesDoInicio: false });
    expect(recomeco.parteDe.longaoKm).toBeGreaterThan(0);
    expect(recomeco.naoMuda.some((campo) => mudou.includes(campo))).toBe(false);
  });

  it('com treino marcado hoje, recomeça amanhã; na corrida e caminhada, diz a etapa', () => {
    const feito = valor(marcarFeito(planoB, treinoEm(planoB, SEG).id, em(SEG)));
    const { trocar, efeito } = editando(feito, SEG);
    expect(plano(efeito(trocar({ idade: 40 }))).desde).toBe(somarDias(SEG, 1));

    const caminhada = editando(comecar(PLANO_A), PLANO_A.inicio);
    const { parteDe } = plano(caminhada.efeito(caminhada.trocar({ corridasPorSemana: 4 })));
    expect(parteDe).toEqual({ longaoKm: null, etapa: 1 });
  });

  it('"Recomeçar do meu ponto de hoje" recomeça sem trocar nada', () => {
    const { trocar, efeito } = editando(planoB, SEG, true);
    expect(plano(efeito(trocar({})))).toMatchObject({ tipo: 'recomeca', mudou: [] });
  });

  it('resposta errada não vira efeito', () => {
    const { trocar, efeito } = editando(planoB, SEG);
    expect(efeito(trocar({ tempoRecente: cinco(5) }))).toMatchObject({
      tipo: 'incompleta',
      erros: [{ campo: 'tempoRecente', codigo: 'paceImpossivel' }],
    });
    expect(efeito(trocar({ metaSegundos: 60 }))).toMatchObject({
      tipo: 'incompleta',
      erros: [{ campo: 'metaSegundos' }],
    });
  });

  it('a data que a pessoa põe fora do limite fica, com o erro', () => {
    const { trocar, efeito, inicio } = editando(planoB, SEG);
    const tarde = trocar({ dataDoObjetivo: '2028-12-31' });
    expect(tarde.dataDoObjetivo).toBe('2028-12-31');
    const erroDe = (codigo: string) => ({
      tipo: 'incompleta',
      erros: [{ campo: 'dataDoObjetivo', codigo }],
    });
    expect(efeito(tarde)).toEqual(erroDe('longeDemais'));
    expect(efeito(trocar({ dataDoObjetivo: SEG }))).toEqual(erroDe('antesDoInicio'));
    expect(efeito(trocar({ dataDoObjetivo: '2028-12-31', idade: 40 }))).toEqual(
      erroDe('longeDemais'),
    );
    // Na troca seguinte, a que não cabe dá lugar à do plano.
    expect(trocar({ dataDoObjetivo: SEG }, { idade: 40 }).dataDoObjetivo).toBe(
      inicio.dataDoObjetivo,
    );
  });

  it('as datas que cabem são as do plano que vai existir', () => {
    const { inicio, trocar } = editando(planoB, SEG);
    expect(limitesNaEdicao(planoB, inicio, SEG)).toEqual({
      min: somarDias(SEG, 1),
      max: somarDias(HOJE, 364),
    });
    expect(limitesNaEdicao(planoB, trocar({ idade: 40 }), SEG).max).toBe(somarDias(SEG, 364));
  });
});

describe('uma prévia, uma confirmação (RN-81)', () => {
  const QUA = '2027-02-17';

  it('CA-83 e P-270: só a data para 11/04, e a meta mostrada é a de antes', () => {
    const estado = viver(comecar(PLANO_B), HOJE, QUA);
    const { metaSegundos } = estado.plano!.respostas;
    const { trocar, efeito } = editando(estado, QUA);
    const respostas = trocar({ dataDoObjetivo: '2027-04-11' });
    // A tela completa as respostas da edição para mostrar o objetivo: a meta já é a certa.
    expect(valor(completarRespostas(respostas, QUA)).metaSegundos).toBe(metaSegundos);
    expect(plano(efeito(respostas)).depois.metaSegundos).toBe(metaSegundos);
    const novo = mudar(estado, pedidoDe(estado, respostas, QUA), QUA);
    expect(novo.plano!.respostas.metaSegundos).toBe(metaSegundos);
  });

  it('CA-82: objetivo e data juntos: um registro só, e desfazer volta tudo', () => {
    const estado = viver(comecar(PLANO_B), HOJE, QUA);
    const { trocar } = editando(estado, QUA);
    const respostas = trocar({ objetivo: 'completar', dataDoObjetivo: '2027-04-11' });
    const previa = verPrevia(estado, pedidoDe(estado, respostas, QUA), QUA);
    const primeiro = planoDe(completas(respostas, QUA)).semanas.find((s) => s.longaoKm !== null)!;
    expect(previa.efeito).toMatchObject({
      tipo: 'recomeca',
      desde: QUA,
      parteDe: { longaoKm: primeiro.longaoKm, etapa: null },
      mudou: ['objetivo', 'data', 'meta'],
      naoMuda: ['tempoRecente', 'corridasPorSemana', 'corridaHoje'],
    });
    const novo = mudar(estado, previa.pedido, QUA);
    expect(novo.mudancas).toHaveLength(estado.mudancas.length + 1);
    expect(novo.mudancas[0]).not.toHaveProperty('efeito');
    expect(valor(desfazer(novo, em(QUA))).plano).toEqual(estado.plano);
  });

  it('P-310: corridas por semana e atividades aparecem na prévia', () => {
    const estado = comecar(BASE);
    const { trocar } = editando(estado);
    const respostas = trocar({ corridasPorSemana: 3, atividades: { natacao: 2 } });
    const { efeito } = verPrevia(estado, pedidoDe(estado, respostas, HOJE), HOJE);
    expect(efeito).toMatchObject({
      mudou: ['corridasPorSemana', 'atividades'],
      antes: { corridasPorSemana: 4, atividades: {} },
      depois: { corridasPorSemana: 3, atividades: { natacao: 2 } },
    });
  });

  it('mudança de um treino só não tem efeito no plano', () => {
    const estado = comecar(BASE);
    const { id } = treinoEm(estado, HOJE);
    expect(verPrevia(estado, { tipo: 'semanaMaisLeve' }, HOJE).efeito).toBeNull();
    const tirar: Pedido = { tipo: 'tirar', treinoId: id, encaixar: false };
    expect(verPrevia(estado, tirar, HOJE).efeito).toBeNull();
  });
});
