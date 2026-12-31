// O que cada tela mostra, com planos gerados pelo motor de verdade. Os textos são os de 2-ux.md.
import * as motor from '@app-corrida/rules-engine';
import type { Estado, RespostasParciais } from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  acharTreino,
  diasDesdeAUltimaCorrida,
  montarConfirmacao,
  montarDetalhe,
  montarDia,
  montarDias,
  montarHoje,
  montarMudancas,
  montarMudarData,
  montarMudarOPlano,
  montarMudarTreino,
  montarNaoVouFazer,
  montarPerfil,
  montarPrevia,
  montarPreviaDoPlano,
  montarTelaDoPlano,
  textoDaSemanaMaisLeve,
  trechosDoTreino,
  type CardDoTreino,
  type DiaDaTela,
  type FolhaDaPrevia,
} from '../../../../apps/mobile/src/estado';
import {
  comPlano,
  comum,
  contexto,
  corridaDe,
  PLANO_A,
  PLANO_B,
  sem,
  treinosDe,
  viver,
} from './apoio';

const certo = <T,>(resultado: motor.Resultado<T, unknown>): T => {
  if (!resultado.ok) throw new Error(String(resultado.erro));
  return resultado.valor;
};
const hojeEm = (estado: Estado, data: string, respondidos?: string[]) =>
  montarHoje(motor.abrirODia(estado, contexto(data)), contexto(data), respondidos)!;
/** "Limiar 7,5 + musculacao feito": o nome, o destaque e o segundo treino de um dia da faixa. */
const naFaixa = ({ destaque, nome, segundo }: DiaDaTela) =>
  [
    nome && [nome.texto, nome.continuacao].filter(Boolean).join(' '),
    destaque && lerDestaque(destaque),
    segundo && ['+', segundo.desenho, segundo.marca].filter(Boolean).join(' '),
  ]
    .filter(Boolean)
    .join(' ');
const lerDestaque = (destaque: NonNullable<DiaDaTela['destaque']>) =>
  'medida' in destaque
    ? `${destaque.medida.numero} ${destaque.medida.unidade}`
    : 'marca' in destaque
      ? destaque.marca
      : destaque.atividade;
const diaDaFaixa = (estado: Estado, data: string, hoje: string) =>
  hojeEm(estado, hoje).faixa!.aoAbrir.dias.find(({ chave }) => chave === data)!;
const cardDe = (estado: Estado, data: string) => hojeEm(estado, data).principal as CardDoTreino;
const diasDaFolha = ({ dias }: Pick<FolhaDaPrevia, 'dias'>) => dias.flatMap((grupo) => grupo.dias);
const aplicar = (estado: Estado, pedido: motor.Pedido, data: string): Estado => {
  const previa = certo(motor.prever(estado, pedido, contexto(data)));
  return certo(motor.aplicar(estado, previa, contexto(data)));
};

/** A linha "Deixar a semana mais leve" de "Mudar o plano", sem nada mudado. */
const semanaMaisLeveDe = (estado: Estado, hoje: string) =>
  montarMudarOPlano(estado, contexto(hoje), {
    respostas: motor.respostasParaMudar(estado, hoje)!,
    recomecar: false,
    semMarcar: false,
    mudou: false,
    mexeu: false,
  })!.semanaMaisLeve;

describe('Hoje', () => {
  test('sem plano não há tela: é o setup', () => {
    expect(montarHoje(motor.estadoInicial(), contexto('2027-01-06'))).toBeNull();
    expect(montarTelaDoPlano(motor.estadoInicial(), contexto('2027-01-06'))).toBeNull();
    expect(montarPerfil(motor.estadoInicial(), contexto('2027-01-06'))).toBeNull();
    expect(diasDesdeAUltimaCorrida(motor.estadoInicial(), '2027-01-06')).toBeNull();
  });

  test('corrida prevista, com a outra atividade resumida e o plano pronto', async () => {
    const tela = hojeEm(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06');
    expect(comum(tela.data)).toBe('Quarta, 6 jan');
    expect(comum(tela.rotulo)).toBe('Semana 1 de 10, fase de base');
    expect(tela.principal).toMatchObject({
      tipo: 'treino',
      situacao: 'previsto',
      titulo: 'Leve',
      medida: { numero: '5', unidade: 'km' },
      blocos: [
        { valor: 'Bem leve', tipoDoValor: 'apagado' },
        { valor: '6:45 a 7:35/km', tipoDoValor: 'pace', zona: 'zona\u00A02' },
        { valor: 'Bem leve', tipoDoValor: 'apagado' },
      ],
    });
    expect(tela.outras).toMatchObject([
      { nome: 'Inferiores', situacao: 'previsto', rotuloDeMarcar: 'Marcar inferiores como feito' },
    ]);
    expect(comum(tela.planoPronto?.texto)).toBe('10 semanas, até domingo, 14 mar.');
    expect(tela).toMatchObject({ volta: null, mudou: null, pendentes: null });
  });

  test('o aviso de plano pronto some ao marcar, ao abrir o Plano e no dia seguinte', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const { chave } = hojeEm(estado, '2027-01-06').planoPronto!;
    const { id } = corridaDe(estado, '2027-01-06');
    const marcado = certo(motor.marcarFeito(estado, id, contexto('2027-01-06')));
    expect(hojeEm(marcado, '2027-01-06').planoPronto).toBeNull();
    expect(hojeEm(motor.dispensarAviso(estado, chave), '2027-01-06').planoPronto).toBeNull();
    expect(hojeEm(estado, '2027-01-07').planoPronto).toBeNull();
  });

  test('feito: a semana e o próximo treino', async () => {
    const inicial = await comPlano(PLANO_B, '2027-01-06');
    const feito = cardDe(viver(inicial, '2027-01-06', '2027-01-06'), '2027-01-06');
    // Os blocos ficam: a tela só os troca quando a linha acaba de encher. A estimativa também, mas só
    // para guardar o espaço dela (RN-107).
    expect(feito).toMatchObject({ situacao: 'feito' });
    expect(comum(feito.apoio)).toBe(comum(cardDe(inicial, '2027-01-06').apoio));
    expect(feito.blocos).toHaveLength(3);
    expect(comum(feito.texto)).toBe('Na semana: 1 de 3 corridas, 5 de 15 km.');
    expect(comum(feito.proximo)).toBe('Próximo treino: sexta, leve 5 km');
    expect(feito.rotuloDeAcessibilidade).toBe('Leve, 5 quilômetros, feito. Abre o detalhe');

    const domingo = cardDe(viver(inicial, '2027-01-06', '2027-01-10'), '2027-01-10');
    expect(comum(domingo.texto)).toBe('Semana completa: 3 corridas e 15 km.');
  });

  test('não feito: sem cobrança, com volta enquanto dá (P-04)', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const treinoId = corridaDe(estado, '2027-01-06').id;
    const pedido = { tipo: 'tirar', treinoId, encaixar: false } as const;
    const card = cardDe(aplicar(estado, pedido, '2027-01-06'), '2027-01-06');
    // A outra atividade de hoje, que ainda vale, passa à frente do que saiu do plano.
    expect(card.titulo).toBe('Inferiores');
    const semOutra = await comPlano({ ...PLANO_B, atividades: {} }, '2027-01-06');
    const naoFeito = cardDe(aplicar(semOutra, pedido, '2027-01-06'), '2027-01-06');
    expect(naoFeito).toMatchObject({ situacao: 'naoFeito', podeVoltar: true });
    expect(comum(naoFeito.texto)).toBe('Tudo bem. O próximo é sexta, leve 5 km.');
  });

  test('descanso mostra o próximo treino', async () => {
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-08');
    const { principal, faixa } = hojeEm(estado, '2027-01-09');
    expect(principal).toMatchObject({ tipo: 'descanso', titulo: 'Dia de descanso' });
    if (principal.tipo !== 'descanso') return;
    expect(comum(principal.proximo?.texto)).toBe('Próximo treino: amanhã, leve 5 km');
    expect(principal.proximo?.rotuloDeAcessibilidade).toBe(
      'Próximo treino: amanhã, leve 5 quilômetros. Abre o detalhe',
    );
    const { dias } = faixa!.aoAbrir;
    // CA-110, CA-112 e CA-121: antes de hoje, o sinal; depois, a distância ou o ícone.
    expect(dias.map((dia) => `${dia.dia} ${dia.numero} ${naFaixa(dia)}`)).toEqual([
      'Qua 6 Leve feito + musculacao feito',
      'Qui 7 Superior feito',
      'Sex 8 Leve feito',
      'Hoje 9 Descanso',
      'Dom 10 Leve 5 km',
      'Seg 11 Leve 5 km + musculacao',
      'Ter 12 Superior musculacao',
    ]);
    // P-220: o leitor de tela diz o nome inteiro, e não o da coluna.
    expect(dias[0]?.rotuloDeAcessibilidade).toBe(
      'Quarta, 6 de janeiro. Leve, 5 quilômetros, feito. Inferiores, feito',
    );
    expect(dias.find(({ hoje }) => hoje)?.numero).toBe(9);
  });

  test('antes do início: quando começa e o primeiro treino', async () => {
    const estado = await comPlano(PLANO_A, '2026-12-31');
    const tela = hojeEm(estado, '2026-12-31');
    expect(tela.principal).toMatchObject({ tipo: 'antesDoInicio' });
    if (tela.principal.tipo !== 'antesDoInicio') return;
    // P-113: a data em destaque, e a frase que a apresenta, menor.
    expect(tela.principal.sobre).toBe('Seu plano começa');
    expect(comum(tela.principal.titulo)).toBe('segunda, 4 jan 2027');
    expect(comum(tela.principal.primeiro?.texto)).toBe(
      'Primeiro treino: corrida e caminhada 34 min',
    );
    expect(comum(tela.rotulo)).toBe('Faltam 4 dias');
    expect(tela.faixa?.aoAbrir.dias[0]).toMatchObject({
      destaque: null,
      nome: { texto: 'Sem', continuacao: 'plano' },
      segundo: null,
      treinos: [],
      rotuloDeAcessibilidade: 'Segunda, 28 de dezembro. O plano ainda não começou',
    });
    expect(comum(hojeEm(estado, '2027-01-03').rotulo)).toBe('Falta 1 dia');
  });

  test('CA-16: pendentes de ontem, respondidos sem sair do Hoje', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const tela = hojeEm(estado, '2027-01-07');
    expect(tela.pendentes?.titulo).toBe('Você fez estes treinos?');
    expect(tela.pendentes?.linhas.map(({ texto }) => comum(texto))).toEqual([
      'Ontem, leve 5 km',
      'Ontem, inferiores',
    ]);
    const [leve] = tela.pendentes!.linhas;
    expect(leve).toMatchObject({
      resposta: null,
      rotuloDeFiz: 'Fiz, leve 5 quilômetros de ontem',
      rotuloDeNaoFiz: 'Não fiz, leve 5 quilômetros de ontem',
    });
    expect(naFaixa(tela.faixa!.aoAbrir.dias[2]!)).toBe('Leve semResposta + musculacao semResposta');

    const respondido = certo(motor.marcarFeito(estado, leve!.id, contexto('2027-01-07')));
    expect(hojeEm(respondido, '2027-01-07', [leve!.id]).pendentes?.linhas).toMatchObject([
      { id: leve!.id, resposta: 'feito' },
      { resposta: null },
    ]);
    expect(hojeEm(respondido, '2027-01-07').pendentes?.titulo).toBe('Você fez este treino?');

    const inferiores = treinosDe(respondido).find(
      ({ data, tipo }) => data === '2027-01-06' && tipo === 'inferiores',
    )!;
    const respondidos = certo(
      motor.marcarNaoFeito(respondido, inferiores.id, contexto('2027-01-07')),
    );
    expect(naFaixa(diaDaFaixa(respondidos, '2027-01-06', '2027-01-07'))).toBe(
      'Leve feito + musculacao naoFeito',
    );
  });

  test('CA-94, CA-113, CA-116 e CA-117: o sinal toma o lugar da distância, e o segundo leva o dele', async () => {
    const hoje = '2027-01-06';
    const estado = await comPlano(PLANO_B, hoje);
    const [corrida, outra] = motor.treinosDoDia(estado, hoje).map(({ id }) => id);
    const deHoje = (atual: Estado, em = hoje) => naFaixa(diaDaFaixa(atual, hoje, em));
    const feito = (atual: Estado, id: string, em = hoje) =>
      certo(motor.marcarFeito(atual, id, contexto(em)));
    expect(deHoje(estado)).toBe('Leve 5 km + musculacao');
    const corri = feito(estado, corrida!);
    expect(deHoje(corri)).toBe('Leve feito + musculacao');
    expect(deHoje(certo(motor.desmarcar(corri, corrida!, contexto(hoje))))).toBe(
      'Leve 5 km + musculacao',
    );
    expect(deHoje(feito(estado, outra!))).toBe('Leve 5 km + musculacao feito');
    const tirada = aplicar(estado, { tipo: 'tirar', treinoId: corrida!, encaixar: false }, hoje);
    expect(deHoje(tirada)).toBe('Leve naoFeito + musculacao');
    expect(deHoje(feito(tirada, outra!))).toBe('Leve naoFeito + musculacao feito');
    expect(deHoje(tirada, '2027-01-07')).toBe('Leve naoFeito + musculacao semResposta');
    // A corrida que saiu continua no dia: o alto do Hoje não diz que ele não tem corrida.
    expect(cardDe(tirada, hoje)).toMatchObject({ titulo: 'Inferiores', apoio: null });
  });

  test('CA-112: corrida e caminhada mostra o tempo, com a unidade', async () => {
    const estado = await comPlano(PLANO_A, '2027-01-04');
    expect(naFaixa(diaDaFaixa(estado, '2027-01-04', '2027-01-04'))).toBe('Corrida 34 min');
  });

  test('CA-114: um treino futuro que saiu mostra não feito, e a distância volta com ele', async () => {
    const [hoje, sexta] = ['2027-01-06', '2027-01-08'];
    const estado = await comPlano(PLANO_B, hoje);
    const treinoId = corridaDe(estado, sexta).id;
    const tirado = aplicar(estado, { tipo: 'tirar', treinoId, encaixar: false }, hoje);
    expect(naFaixa(diaDaFaixa(tirado, sexta, hoje))).toBe('Leve naoFeito');
    const devolvido = certo(motor.voltarParaOPlano(tirado, treinoId, contexto(hoje)));
    expect(naFaixa(diaDaFaixa(devolvido, sexta, hoje))).toBe('Leve 5 km');
  });

  test('CA-119, CA-120, UX-73 e UX-78: o longão no dia de um leve que saiu', async () => {
    const [segunda, sexta] = ['2027-01-11', '2027-01-15'];
    const trocarEm = async (atividades: RespostasParciais['atividades']) => {
      const inicial = viver(
        await comPlano({ ...PLANO_B, atividades: atividades! }, '2027-01-06'),
        '2027-01-06',
        '2027-01-10',
      );
      const estado = motor.abrirODia(inicial, contexto(segunda));
      const leve = corridaDe(estado, sexta).id;
      const longao = corridaDe(estado, '2027-01-17').id;
      const semLeve = aplicar(estado, { tipo: 'tirar', treinoId: leve, encaixar: false }, segunda);
      return aplicar(semLeve, { tipo: 'mover', treinoId: longao, para: sexta }, segunda);
    };
    const doDia = (estado: Estado) =>
      hojeEm(estado, segunda)
        .faixa!.semanaEm(1)
        .dias.find(({ chave }) => chave === sexta)!;

    const dois = doDia(await trocarEm({}));
    expect(naFaixa(dois)).toBe('Longão 8 km + corrida naoFeito');
    expect(dois.treinos).toHaveLength(2);

    const estado = await trocarEm({ superiores: 7 });
    const tres = doDia(estado);
    expect(naFaixa(tres)).toBe('Longão 8 km + musculacao');
    expect(tres.treinos).toHaveLength(3);
    expect(tres.rotuloDeAcessibilidade).toBe(
      'Sexta, 15 de janeiro. Longão, 8 quilômetros, treino puxado, previsto. Superiores, previsto. Leve, 5 quilômetros, não feito',
    );
    // A folha do dia tem os três, na ordem do plano.
    const { linhas } = montarDia(estado, contexto(segunda), sexta);
    expect(linhas.map(({ nome }) => nome)).toEqual(['Leve', 'Longão', 'Superiores']);
  });

  test('CA-19: 30 dias parado propõe recomeçar, e o aviso continua na semana seguinte', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const { volta, mudou, principal } = hojeEm(estado, '2027-02-05');
    expect(comum(volta?.titulo)).toBe('Faz 30 dias desde a sua última corrida');
    expect(volta?.acoes.slice(0, 2)).toEqual(['recomecar', 'corriENaoMarquei']);
    expect(mudou).toBeNull();
    expect(principal).toMatchObject({ medida: { numero: '3', unidade: 'km' } });

    const depois = motor.abrirODia(estado, contexto('2027-02-05'));
    expect(comum(hojeEm(depois, '2027-02-11').volta?.titulo)).toBe(
      'Faz 36 dias desde a sua última corrida',
    );
    // Correu: a frase deixaria de ser verdade.
    const correu = viver(depois, '2027-02-12', '2027-02-12');
    expect(hojeEm(correu, '2027-02-13').volta).toBeNull();
  });

  test('uma semana parado: aviso no topo, que "Entendi" dispensa', async () => {
    const ateDia17 = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-17');
    const parado = motor.abrirODia(ateDia17, contexto('2027-01-25'));
    const { volta } = hojeEm(parado, '2027-01-25');
    expect(volta?.titulo).toBe('Semana para voltar aos poucos');
    expect(comum(volta?.texto)).toMatch(/^Faz 8 dias desde a sua última corrida\./);
    expect(volta?.texto).toMatch(/Responda abaixo, e a conta é refeita\.$/);
    expect(volta?.mudancaId).toBe(parado.mudancas[0]?.id);
    const dispensado = motor.dispensarAviso(parado, volta!.chave);
    expect(hojeEm(dispensado, '2027-01-25').volta).toBeNull();
  });

  test('CA-17: longão perdido faz o próximo ficar menor, com o motivo abaixo do treino', async () => {
    const semLongao = viver(
      await comPlano({ ...PLANO_B, atividades: {} }, '2027-01-06'),
      '2027-01-06',
      '2027-02-14',
      ({ tipo }) => tipo !== 'longao',
    );
    const aberto = motor.abrirODia(semLongao, contexto('2027-02-15'));
    const pendentes = motor.pendentesRecentes(aberto, '2027-02-15');
    const respondido = pendentes.reduce(
      (atual, { id }) => certo(motor.marcarNaoFeito(atual, id, contexto('2027-02-15'))),
      aberto,
    );
    const { mudou, volta } = hojeEm(respondido, '2027-02-15');
    expect(volta).toBeNull();
    expect(mudou?.titulo).toBe('O longão de domingo ficou menor');
    expect(comum(mudou?.texto)).toMatch(/^Passou de [\d,]+ para [\d,]+ km\./);
    const longao = corridaDe(respondido, '2027-02-21');
    expect(comum(cardDe(viver(respondido, '2027-02-15', '2027-02-20'), '2027-02-21').nota)).toBe(
      `Era longão ${String(longao.antes?.distanciaKm).replace('.', ',')} km.`,
    );
  });

  test('CA-12 e CA-21: o dia do objetivo e o plano concluído', async () => {
    const vespera = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-03-13');
    const oDia = cardDe(vespera, '2027-03-14');
    expect(oDia).toMatchObject({ titulo: 'É hoje:', medida: { numero: '10' }, blocos: [] });
    expect(oDia.objetivo?.map(comum)).toEqual([
      'Meta de 56:50, ritmo de 5:41/km',
      'Forte, só palavras soltas, zona 4',
      'Comece mais devagar do que dá vontade.',
    ]);
    expect(oDia.rotuloDeAcessibilidade).toMatch(/^É hoje: 10 quilômetros\. Meta de 56 minutos/);

    const chegou = viver(vespera, '2027-03-14', '2027-03-14');
    const feito = cardDe(chegou, '2027-03-14');
    expect(comum(feito.texto)).toBe('Você chegou aos 10 km.');
    expect(feito.proximo).toBeNull();

    const concluido = hojeEm(chegou, '2027-03-15');
    expect(concluido).toMatchObject({ rotulo: null, faixa: null, pendentes: null, outras: [] });
    if (concluido.principal.tipo !== 'concluido') throw new Error(concluido.principal.tipo);
    expect(comum(concluido.principal.texto)).toMatch(
      /^Foram 10 semanas até os 10 km, com (\d+) de \1 treinos e [\d,]+ km\.$/,
    );
    expect(concluido.principal.feito).toEqual(concluido.principal.previsto);

    // Sem resposta no objetivo, só ele é perguntado.
    expect(
      hojeEm(vespera, '2027-03-15').pendentes?.linhas.map(({ texto }) => comum(texto)),
    ).toEqual(['Ontem, objetivo 10 km']);
  });
});

describe('Detalhe', () => {
  test('previsto de hoje, futuro, pendente e feito', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const id = corridaDe(estado, '2027-01-06').id;
    const detalhe = (data: string, atual = estado) =>
      montarDetalhe(motor.abrirODia(atual, contexto(data)), contexto(data), id)!;

    const hoje = detalhe('2027-01-06');
    expect(comum(hoje.subtitulo)).toBe('Quarta, 6 jan. Semana 1 de 10, fase de base');
    expect(hoje).toMatchObject({
      titulo: 'Leve',
      rotuloDoTitulo: 'Leve, previsto',
      apoioDaSituacao: null,
      acoes: ['marcar', 'mudar'],
      nota: null,
    });
    expect(hoje.comoFazer).toMatch(/^Corra num ritmo/);

    const futuro = montarDetalhe(
      estado,
      contexto('2027-01-06'),
      corridaDe(estado, '2027-01-08').id,
    );
    expect(futuro).toMatchObject({ acoes: ['mudar'] });
    expect(futuro?.apoioDaSituacao).toMatch(/^Dá para marcar como feito no dia\./);

    const pendente = detalhe('2027-01-07');
    expect(pendente).toMatchObject({
      situacao: 'semResposta',
      rotuloDoTitulo: 'Leve, sem resposta',
      acoes: ['fiz', 'naoFiz', 'outroDia'],
    });
    expect(detalhe('2027-02-20').acoes).toEqual(['fiz', 'naoFiz']);

    const feito = certo(motor.marcarFeito(estado, id, contexto('2027-01-06')));
    expect(detalhe('2027-01-06', feito)).toMatchObject({
      acoes: ['desmarcar'],
      rotuloDoTitulo: 'Leve, feito',
    });
    const naoFeito = certo(motor.marcarNaoFeito(estado, id, contexto('2027-01-07')));
    expect(detalhe('2027-01-07', naoFeito)).toMatchObject({
      acoes: ['marcar', 'desmarcar'],
      rotuloDoTitulo: 'Leve, não feito',
    });
    expect(montarDetalhe(estado, contexto('2027-01-06'), 'nao-existe')).toBeNull();
  });

  test('tirado de hoje em diante: dá para voltar para o plano', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const treinoId = corridaDe(estado, '2027-01-08').id;
    const pedido = { tipo: 'tirar', treinoId, encaixar: false } as const;
    const tirado = aplicar(estado, pedido, '2027-01-06');
    expect(montarDetalhe(tirado, contexto('2027-01-06'), treinoId)?.acoes).toEqual([
      'voltarParaOPlano',
    ]);
    expect(montarDetalhe(tirado, contexto('2027-01-08'), treinoId)?.acoes).toEqual([
      'marcar',
      'voltarParaOPlano',
    ]);
  });

  test('treino que veio de outro dia aponta para a mudança', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const treinoId = corridaDe(estado, '2027-01-08').id;
    const movido = aplicar(estado, { tipo: 'mover', treinoId, para: '2027-01-09' }, '2027-01-06');
    expect(montarDetalhe(movido, contexto('2027-01-06'), treinoId)?.nota).toEqual({
      texto: 'Veio de sexta.',
      mudancaId: movido.mudancas[0]?.id,
    });
  });

  test('objetivo cumprido, no detalhe', async () => {
    const fim = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-03-14');
    const { id } = corridaDe(fim, '2027-03-14');
    const detalhe = montarDetalhe(fim, contexto('2027-03-15'), id);
    expect(comum(detalhe?.apoioDaSituacao)).toBe('Você chegou aos 10 km.');
  });
});

describe('Plano', () => {
  test('objetivo, esta semana, a próxima e as fases', async () => {
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-20');
    const tela = montarTelaDoPlano(estado, contexto('2027-01-21'))!;
    expect(comum(tela.objetivo.data)).toBe('Domingo, 14 mar. Faltam 52 dias.');
    expect(tela.objetivo).toMatchObject({ medida: { numero: '10' }, meta: 'Meta de 56:50' });
    expect(comum(tela.estaSemana?.progresso)).toBe('11 de 25 km feitos');
    expect(comum(tela.estaSemana?.apoio)).toBe('18 a 24 jan. Semana 3 de 10, fase de base');
    expect(
      tela.estaSemana?.dias.map(({ dia, nome, medida, atividade, apoio }) =>
        [dia ? `${dia.nome} ${dia.numero}` : '-', nome, medida?.numero ?? atividade, apoio]
          .filter(Boolean)
          .join(' '),
      ),
    ).toEqual([
      'Seg 18 Leve 5,5 Feito',
      '- Superiores musculacao Feito',
      'Ter 19 Superiores musculacao Feito',
      'Qua 20 Progressivo 5,5 Feito',
      'Qui 21 Inferiores musculacao Hoje',
      'Sex 22 Leve 5,5',
      'Sáb 23 Descanso',
      'Dom 24 Longão 8,5',
    ]);
    expect(comum(tela.semanaQueVem?.apoio)).toBe('25 a 31 jan. 4 corridas, 27 km.');
    expect(tela.semanaQueVem?.dias).toHaveLength(8);
    expect(tela.grafico).toEqual({
      previsto: [15, 23, 25, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
      feito: [15, 23, 11],
      atual: 2,
    });
    expect(comum(tela.anteriores?.titulo)).toBe('Semanas anteriores, 1 e 2');
    expect(comum(tela.anteriores?.apoio)).toBe('38 de 38 km feitos');
    // Um plano só: as semanas direto, da mais nova à mais antiga.
    expect(tela.anteriores?.planos).toHaveLength(1);
    expect(tela.anteriores?.planos[0]).toMatchObject({ titulo: null, apoio: null });
    expect(tela.anteriores?.planos[0]?.semanas.map(({ chave }) => chave)).toEqual(['2', '1']);
    expect(tela.anteriores?.planos[0]?.semanas[0]?.dias).not.toBeNull();
    expect(tela.grupos.map(({ titulo }) => comum(titulo))).toEqual([
      'Base, semanas 1 a 4',
      'Construção, semanas 5 a 7',
      'Específica, semanas 8 e 9',
      'Polimento, semana 10',
    ]);
    expect(tela.grupos[0]?.semanas.map(({ titulo }) => comum(titulo))).toEqual([
      'Semana 3, 18 a 24 jan, esta semana',
      'Semana 4, 25 a 31 jan',
    ]);
    expect(tela.mudancas).toEqual({
      texto: 'Nenhuma mudança até agora.',
      apoio: null,
      desfeita: false,
    });
  });

  test('corrida e caminhada conta em treinos e minutos', async () => {
    const estado = viver(await comPlano(PLANO_A, '2027-01-04'), '2027-01-04', '2027-01-12');
    const tela = montarTelaDoPlano(estado, contexto('2027-01-13'))!;
    expect(comum(tela.estaSemana?.progresso)).toBe('1 de 3 treinos feitos');
    expect(comum(tela.anteriores?.apoio)).toBe('3 de 3 treinos feitos');
    expect(comum(tela.semanaQueVem?.apoio)).toBe('18 a 24 jan. 3 treinos de 34 min.');
    const semanas = tela.grupos.flatMap((grupo) => grupo.semanas);
    // Da etapa 2 à 9, e depois a corrida contínua.
    expect(semanas.slice(0, 9).map(({ apoio }) => comum(apoio))).toEqual([
      '3 treinos de 35 min',
      '3 treinos de 34 min',
      '3 treinos de 35 min',
      '3 treinos de 38 min',
      '3 treinos de 40 min',
      '3 treinos de 38 min',
      '3 treinos de 35 min',
      '3 treinos de 40 min',
      '9 km, longão de 4 km',
    ]);
    expect(comum(cardDe(estado, '2027-01-14').apoio)).toMatch(/^cerca de [\d,]+ km$/);
  });

  test('antes do início, a primeira semana é a que vem', async () => {
    const tela = montarTelaDoPlano(await comPlano(PLANO_A, '2026-12-31'), contexto('2026-12-31'))!;
    expect(tela.estaSemana).toBeNull();
    expect(comum(tela.semanaQueVem?.apoio)).toBe('4 a 10 jan. 3 treinos de 34 min.');
    expect(tela.grafico).toMatchObject({ feito: [], atual: null });
  });

  test('sem objetivo: as próximas 4 semanas, sem fases', async () => {
    const outras = sem(PLANO_B, 'distanciaKm', 'dataDoObjetivo', 'tempoRecente');
    const respostas: RespostasParciais = { ...outras, objetivo: 'semObjetivo' };
    const estado = await comPlano(respostas, '2027-01-06');
    const tela = montarTelaDoPlano(estado, contexto('2027-01-06'))!;
    expect(tela.objetivo).toMatchObject({
      medida: null,
      titulo: 'Correr com regularidade',
      data: 'Sem data final',
    });
    expect(tela.grupos).toHaveLength(1);
    expect(tela.grupos[0]).toMatchObject({ titulo: null });
    expect(tela.grupos[0]?.semanas).toHaveLength(4);
    expect(comum(hojeEm(estado, '2027-01-06').planoPronto?.texto)).toBe(
      'As próximas 4 semanas já estão no Plano.',
    );
  });

  test('CA-05 e CA-21: risco aceito e plano concluído', async () => {
    const comRisco = await comPlano(
      { ...PLANO_B, objetivo: 'completar', distanciaKm: 21.1, dataDoObjetivo: '2027-02-28' },
      '2027-01-06',
    );
    expect(comum(montarTelaDoPlano(comRisco, contexto('2027-01-06'))?.objetivo.riscos)).toBe(
      'Você seguiu com: prazo curto para 21,1 km.',
    );
    const fim = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-03-14');
    expect(comum(montarTelaDoPlano(fim, contexto('2027-03-14'))?.objetivo.data)).toBe(
      'Domingo, 14 mar. É hoje.',
    );
    const tela = montarTelaDoPlano(fim, contexto('2027-03-15'))!;
    expect(comum(tela.objetivo.data)).toBe('Domingo, 14 mar. Plano concluído.');
    expect(tela).toMatchObject({
      concluido: true,
      botao: 'Montar um plano novo',
      estaSemana: null,
      semanaQueVem: null,
      anteriores: null,
    });
    expect(tela.grupos.flatMap(({ semanas }) => semanas)).toHaveLength(10);
    expect(tela.grafico.feito).toHaveLength(10);
  });

  test('CA-27: plano trocado no meio da semana mantém os dias que passaram', async () => {
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-12');
    const respostas = motor.mudarRespostas(motor.respostasParaMudar(estado, '2027-01-13')!, {
      corridasPorSemana: 3,
    });
    const novo = await comPlano(respostas, '2027-01-13');
    const trocado = aplicar(estado, { tipo: 'planoNovo', plano: novo.plano! }, '2027-01-13');
    const dias = montarTelaDoPlano(trocado, contexto('2027-01-13'))!.estaSemana!.dias;
    expect(dias[0]).toMatchObject({ dia: { nome: 'Seg', numero: 11 }, apoio: 'Feito' });
    const antigo = montarDetalhe(trocado, contexto('2027-01-13'), dias[0]!.treinoId!)!;
    expect(comum(antigo.subtitulo)).toBe('Segunda, 11 jan');
    expect(montarMudancas(trocado, contexto('2027-01-13')).mudancas[0]?.linhasDoPlano).not.toEqual(
      [],
    );
  });
});

describe('CA-107 e UX-67: app fechado de 12/01 a 12/02, uma sexta', () => {
  const SEXTA = '2027-02-12';
  const naVolta = async () =>
    motor.abrirODia(
      viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-12'),
      contexto(SEXTA),
    );

  test('a faixa diz "App fechado", ao abrir e na semana, sem marca, ícone nem toque', async () => {
    const { faixa } = hojeEm(await naVolta(), SEXTA);
    const daSemana = faixa!.semanaEm(Math.floor(faixa!.posicaoDeHoje / 7)).dias;
    const fechados = [...faixa!.aoAbrir.dias.slice(0, 3), ...daSemana.slice(0, 4)];
    expect(fechados.map(({ dia }) => dia)).toEqual([
      'Ter',
      'Qua',
      'Qui',
      'Seg',
      'Ter',
      'Qua',
      'Qui',
    ]);
    for (const fechado of fechados) {
      expect(fechado).toMatchObject({
        nome: { texto: 'App', continuacao: 'fechado', tom: 'apoio' },
        destaque: null,
        segundo: null,
        treinos: [],
      });
      expect(fechado.rotuloDeAcessibilidade).toMatch(/O app ficou fechado$/);
    }
    const deHoje = [...faixa!.aoAbrir.dias.slice(3), ...daSemana.slice(4)];
    expect(deHoje.map(naFaixa)).toContain('Descanso');
  });

  test('o Plano diz "O app ficou fechado", nesta semana e depois, e o descanso de verdade fica', async () => {
    const estado = await naVolta();
    const nomes = (dias: readonly { nome: string }[]) => dias.map(({ nome }) => nome);
    const { estaSemana } = montarTelaDoPlano(estado, contexto(SEXTA))!;
    const fechado = 'O app ficou fechado';
    expect(nomes(estaSemana!.dias).slice(0, 4)).toEqual(Array(4).fill(fechado));
    expect(nomes(estaSemana!.dias).slice(4)).toContain('Descanso');
    expect(estaSemana!.dias[0]).toMatchObject({
      treinoId: null,
      apoio: null,
      rotuloDeAcessibilidade: 'Segunda, 8 de fevereiro, o app ficou fechado',
    });
    const depois = '2027-02-16';
    const { anteriores } = montarTelaDoPlano(viver(estado, SEXTA, depois), contexto(depois))!;
    expect(nomes(anteriores!.planos[0]!.semanas[0]!.dias!).slice(0, 4)).toEqual(
      Array(4).fill(fechado),
    );
  });
});

describe('Mudar treino', () => {
  const HOJE = '2027-01-20'; // quarta, com progressivo; domingo é o longão
  const preparar = async () =>
    motor.abrirODia(
      viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-19'),
      contexto(HOJE),
    );

  test('opções do treino de hoje, de um futuro e do objetivo', async () => {
    const estado = await preparar();
    const opcoes = (data: string, hoje = HOJE) =>
      montarMudarTreino(estado, contexto(hoje), corridaDe(estado, data).id)?.opcoes.map(
        ({ opcao, apoio, inativa }) => comum(`${opcao}: ${apoio}${inativa ? ' (inativa)' : ''}`),
      );
    expect(opcoes(HOJE)).toEqual([
      'outroDia: Você escolhe o dia e vê o que muda.',
      'naoVouFazer: Não precisa compensar depois.',
      'semanaMaisLeve: As corridas até domingo ficam 30% menores.',
    ]);
    expect(opcoes('2027-01-22')?.[0]).toBe('fazerHoje: Troca com progressivo 5,5 km de hoje.');
    expect(opcoes('2027-01-24')?.[0]).toBe('fazerHoje: Troca com progressivo 5,5 km de hoje.');
    expect(opcoes('2027-01-27')?.[0]).toMatch(/^fazerHoje: .*\(inativa\)$/);
    // Só na semana atual.
    expect(opcoes('2027-01-25')).not.toContainEqual(expect.stringMatching(/^semanaMaisLeve/));

    const naProva = viver(estado, HOJE, '2027-03-08');
    const objetivo = corridaDe(naProva, '2027-03-14');
    expect(montarMudarTreino(naProva, contexto('2027-03-08'), objetivo.id)?.opcoes).toMatchObject([
      { opcao: 'mudarData', nome: 'Mudar a data do objetivo' },
    ]);
    const { id } = corridaDe(estado, '2027-01-18');
    expect(montarMudarTreino(estado, contexto(HOJE), id)).toBeNull();
  });

  test('UX-07: semana mais leve pedida de novo aparece com o motivo', async () => {
    const leve = aplicar(await preparar(), { tipo: 'semanaMaisLeve' }, HOJE);
    expect(semanaMaisLeveDe(leve, HOJE)).toMatchObject({
      inativa: true,
      nota: 'Esta semana já está mais leve.',
    });
    expect(comum(montarConfirmacao(leve, contexto(HOJE), leve.mudancas[0]!.id)?.texto)).toBe(
      'Pronto. A semana 3 ficou mais leve.',
    );
  });

  test('dias, em dois grupos, com o que acontece em cada um', async () => {
    const estado = await preparar();
    const grupos = montarDias(estado, contexto(HOJE), corridaDe(estado, HOJE).id);
    expect(grupos.map(({ titulo }) => titulo)).toEqual(['Esta semana', 'Semana que vem']);
    const linhas = grupos.flatMap(({ dias }) =>
      dias.map(({ dia, nome, inativa }) => comum(`${dia.nome} ${nome}${inativa ? ' (não)' : ''}`)),
    );
    expect(linhas).toContain('Sex Troca com leve 5,5 km');
    expect(linhas).toContain('Qua Já tem treino puxado (não)');
    expect(linhas).toContain('Ter Só no lugar de um leve (não)');
    expect(linhas).toContain('Sáb Livre');
    expect(grupos[0]?.dias[1]?.rotuloDeAcessibilidade).toMatch(/^Sexta, 22 de janeiro\. Troca com/);
    expect(montarDias(estado, contexto(HOJE), 'nao-existe')).toEqual([]);
  });

  test('CA-22: o antes e o depois de todos os dias, com os ajustes', async () => {
    const estado = await preparar();
    const pedido = {
      tipo: 'mover',
      treinoId: corridaDe(estado, HOJE).id,
      para: '2027-01-22',
    } as const;
    const previa = certo(motor.prever(estado, pedido, contexto(HOJE)));
    const folha = montarPrevia(estado, previa);
    expect(comum(folha.titulo)).toBe('Progressivo 5,5 km e leve 5,5 km trocam de dia');
    expect(folha.botao).toBe('Mudar para sexta');
    expect(folha.nadaMais).toBeNull();
    expect(
      diasDaFolha(folha).map(({ dia, antes, depois }) =>
        comum(`${dia}: ${antes.texto} > ${depois?.texto}`),
      ),
    ).toContain('Sex: Leve 5,5 km > Progressivo 5,5 km');
  });

  test('CA-23: só o próprio treino muda', async () => {
    const estado = await preparar();
    const treinoId = corridaDe(estado, '2027-01-22').id;
    const pedido = { tipo: 'tirar', treinoId, encaixar: false } as const;
    const folha = montarPrevia(estado, certo(motor.prever(estado, pedido, contexto(HOJE))));
    expect(folha).toMatchObject({ dias: [], nadaMais: 'Nenhum outro treino muda.' });
    const naoVou = montarNaoVouFazer(estado, contexto(HOJE), treinoId);
    expect(comum(naoVou?.titulo)).toBe('Tirar leve 5,5 km de sexta?');
    expect(naoVou).toMatchObject({ encaixar: null, botao: 'Tirar este treino' });
    expect(montarNaoVouFazer(estado, contexto(HOJE), 'nao-existe')).toBeNull();
  });

  test('o próprio treino vira leve para caber: os dias mostram', async () => {
    const estado = await preparar();
    const pedido = {
      tipo: 'mover',
      treinoId: corridaDe(estado, HOJE).id,
      para: '2027-01-23',
    } as const;
    const folha = montarPrevia(estado, certo(motor.prever(estado, pedido, contexto(HOJE))));
    expect(folha.nadaMais).toBeNull();
    expect(comum(folha.ajustes[0])).toBe(
      'Progressivo de sábado vira leve, com a mesma distância, para não ter dois treinos puxados seguidos.',
    );
    expect(comum(diasDaFolha(folha).at(-1)?.depois?.texto)).toBe('Leve 5,5 km');
  });

  test('CA-24: a qualidade de quarta pode passar para sexta', async () => {
    const estado = await preparar();
    const folha = montarNaoVouFazer(estado, contexto(HOJE), corridaDe(estado, HOJE).id)!;
    expect(folha.titulo).toBe('Dá para encaixar na sexta');
    expect(comum(folha.texto)).toBe(
      'Progressivo 5,5 km entra no lugar de leve 5,5 km. Nenhuma corrida cresce para compensar.',
    );
    expect(folha).toMatchObject({
      botao: 'Passar para sexta',
      outroBotao: 'Seguir sem esse treino',
    });
    const encaixado = certo(motor.aplicar(estado, folha.encaixar!, contexto(HOJE)));
    const [mudanca] = montarMudancas(encaixado, contexto(HOJE)).mudancas;
    expect(comum(mudanca?.frase)).toBe(
      'Progressivo 5,5 km passou de quarta, 20 jan para sexta, 22 jan, no lugar de leve 5,5 km.',
    );
  });

  test('mudar a data mostra o que muda, inclusive a semana atual parada (CA-26)', async () => {
    const estado = await preparar();
    const pedido = { tipo: 'mudarData', data: '2027-03-28' } as const;
    const folha = montarPrevia(estado, certo(motor.prever(estado, pedido, contexto(HOJE))));
    expect(folha.dataNova?.dias).toBe('Esta semana e a próxima: sem mudança');
    expect(folha.dataNova?.linhas.map(comum)).toEqual([
      'Plano: 10 para 12 semanas',
      expect.stringMatching(/^Maior longão: /),
    ]);
    expect(folha.dias).toEqual([]);
    expect(comum(folha.botao)).toBe('Mudar para 28 mar');
    expect(folha.apoio).toBe('Esta semana e a próxima não mudam.');
  });

  test('P-72 e CA-36: data nova nesta semana diz quantos dias mudam e mostra cada um', async () => {
    const quarta = '2027-01-13';
    const estado = motor.abrirODia(
      viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-12'),
      contexto(quarta),
    );
    const folhaDe = (data: string) => {
      const previa = certo(motor.prever(estado, { tipo: 'mudarData', data }, contexto(quarta)));
      return { previa, folha: montarPrevia(estado, previa) };
    };
    const { folha } = folhaDe('2027-01-17');
    const dias = diasDaFolha(folha);
    // UX-12: o número é o das linhas de antes e depois.
    expect(comum(folha.dataNova?.dias)).toBe(`Esta semana e a próxima: ${dias.length} dias mudam`);
    expect(
      dias.map(({ dia, antes, depois }) => comum(`${dia}: ${antes.texto} > ${depois?.texto}`)),
    ).toEqual(
      expect.arrayContaining([
        'Qua: Leve 5 km > Leve 3,5 km',
        'Sex: Leve 5 km > Leve 3,5 km',
        expect.stringMatching(/^Dom: Longão .* > Objetivo 10 km$/),
      ]),
    );
    expect(folha.dias.map(({ titulo }) => titulo)).toEqual(['Esta semana', 'Semana que vem']);
    expect(folha.apoio).toBe('Os dias abaixo mudam.');
    // Em qualquer data, dia que muda aparece, e nenhum texto diz que a semana não muda.
    for (const data of ['2027-01-19', '2027-01-24', '2027-02-07', '2027-04-04']) {
      const { previa, folha: outra } = folhaDe(data);
      const mostrados = diasDaFolha(outra).map(({ chave }) => chave);
      const diferentes = previa.dias.filter(
        ({ antes, depois }) => JSON.stringify(antes) !== JSON.stringify(depois),
      );
      expect(mostrados).toEqual(diferentes.map((dia) => dia.data));
      const textos = `${outra.apoio} ${outra.dataNova?.dias}`;
      expect(/sem mudança|não mudam/.test(textos)).toBe(mostrados.length === 0);
    }
  });

  test('P-81: semana mais leve na corrida e caminhada fala do tempo, e não de etapa', async () => {
    const estado = await comPlano(PLANO_A, '2027-01-04');
    expect(textoDaSemanaMaisLeve(estado, contexto('2027-01-04')).texto).toMatch(
      /você corre menos tempo em cada treino\. Os dias não mudam\.$/,
    );
    expect(semanaMaisLeveDe(estado, '2027-01-04').nota).toBe(
      'Você corre menos tempo em cada treino até domingo.',
    );
    const emB = await preparar();
    expect(textoDaSemanaMaisLeve(emB, contexto(HOJE)).texto).toMatch(/30% menores/);
  });
});

describe('Mudanças no plano', () => {
  test('CA-31: a mais recente pode ser desfeita; desfeita, continua na lista', async () => {
    const HOJE = '2027-01-06';
    const estado = await comPlano(PLANO_B, HOJE);
    expect(montarMudancas(estado, contexto(HOJE))).toEqual({ mudancas: [], nota: null });

    const tirar = (data: string) =>
      ({ tipo: 'tirar', treinoId: corridaDe(estado, data).id, encaixar: false }) as const;
    const duas = aplicar(aplicar(estado, tirar('2027-01-08'), HOJE), tirar('2027-01-10'), HOJE);
    const { mudancas, nota } = montarMudancas(duas, contexto(HOJE));
    expect(mudancas.map(({ podeDesfazer }) => podeDesfazer)).toEqual([true, false]);
    expect(comum(mudancas[0]?.autoria)).toBe('Você mudou, hoje às 7:42');
    expect(mudancas[0]?.dias[0]?.depois?.texto).toBe('Descanso');
    expect(nota).toBe('Só a mudança mais recente pode ser desfeita.');
    expect(montarTelaDoPlano(duas, contexto(HOJE))?.mudancas.texto).toBe(mudancas[0]?.frase);

    const desfeito = certo(motor.desfazer(duas, contexto(HOJE)));
    const [desfeita] = montarMudancas(desfeito, contexto(HOJE)).mudancas;
    expect(comum(desfeita?.desfeita)).toBe('Desfeita hoje às 7:42');
    expect(desfeita).toMatchObject({ podeDesfazer: false, recusa: null });
    expect(montarConfirmacao(desfeito, contexto(HOJE), desfeita!.id)).toBeNull();
    expect(montarConfirmacao(desfeito, contexto(HOJE), null)).toBeNull();
  });

  test('quando o dia afetado passa, diz por que não dá mais', async () => {
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const treinoId = corridaDe(estado, '2027-01-06').id;
    const movido = aplicar(estado, { tipo: 'mover', treinoId, para: '2027-01-07' }, '2027-01-06');
    const { mudancas } = montarMudancas(
      motor.abrirODia(movido, contexto('2027-01-08')),
      contexto('2027-01-08'),
    );
    expect(mudancas[0]).toMatchObject({
      podeDesfazer: false,
      recusa: 'Não dá mais para desfazer: um dia afetado já passou.',
    });
  });

  test('ajuste automático traz o motivo', async () => {
    const estado = motor.abrirODia(await comPlano(PLANO_B, '2027-01-06'), contexto('2027-01-18'));
    const automatica = montarMudancas(estado, contexto('2027-01-18')).mudancas[0];
    expect(automatica?.autoria).toMatch(/^Ajuste da semana, segunda/);
    expect(automatica?.motivo[0]).toMatch(/^Faz/);
  });
});

describe('folha do dia e data nova', () => {
  test('dois treinos no mesmo dia', async () => {
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-06');
    const { titulo, linhas } = montarDia(estado, contexto('2027-01-07'), '2027-01-06');
    expect(comum(titulo)).toBe('Quarta, 6 jan');
    expect(linhas).toMatchObject([
      { nome: 'Leve', medida: { numero: '5', unidade: 'km' }, apoio: 'Feito', dia: null },
      { nome: 'Inferiores', medida: null, atividade: 'musculacao', apoio: 'Feito', dia: null },
    ]);
    // Na tela, a medida fica à direita; para o leitor de tela, ela segue o nome.
    expect(linhas[0]?.rotuloDeAcessibilidade).toBe(
      'Quarta, 6 de janeiro, leve, 5 quilômetros, feito',
    );
  });

  test('limites do seletor', async () => {
    const data = montarMudarData(await comPlano(PLANO_B, '2027-01-06'), contexto('2027-01-20'));
    expect(data).toMatchObject({ data: '2027-03-14', min: '2027-01-21' });
    expect(comum(data?.escrever('2027-03-28'))).toBe('Domingo, 28 mar');
    expect(montarMudarData(motor.estadoInicial(), contexto('2027-01-20'))).toBeNull();
  });

  test('plano novo: os dias desta semana e da que vem, cada um no seu título', async () => {
    const HOJE = '2027-01-12';
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-11');
    const respostas = motor.mudarRespostas(motor.respostasParaMudar(estado, HOJE)!, {
      corridasPorSemana: 3,
    });
    const plano = (await comPlano(respostas, HOJE)).plano!;
    const previa = certo(motor.prever(estado, { tipo: 'planoNovo', plano }, contexto(HOJE)));
    const folha = montarPreviaDoPlano(estado, previa)!;
    expect(folha.titulo).toBe('O plano recomeça hoje');
    expect(comum(folha.apoio[0])).toMatch(
      /^A contagem volta para a semana 1, mas você não volta do zero: o primeiro longão é de [\d,]+ km, a partir do que você já corre\. O que você já fez fica no Plano, em Semanas anteriores\.$/,
    );
    expect(folha.dias.map(({ titulo }) => titulo)).toEqual(['Esta semana', 'Semana que vem']);
    const [esta, queVem] = folha.dias;
    expect(esta!.dias.every(({ chave }) => chave >= HOJE && chave <= '2027-01-17')).toBe(true);
    expect(queVem!.dias.every(({ chave }) => chave >= '2027-01-18')).toBe(true);
    // Num plano refeito, só entra o dia em que algo muda.
    expect(diasDaFolha(folha).every(({ depois }) => depois !== null)).toBe(true);
  });

  test('P-99 e UX-15: mesma data, e as semanas até o objetivo não viram outra conta', async () => {
    const HOJE = '2027-02-10';
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-02-09');
    const linhasCom = async (mudanca: RespostasParciais) => {
      const deAgora = motor.respostasParaMudar(estado, HOJE)!;
      const plano = (await comPlano(motor.mudarRespostas(deAgora, mudanca), HOJE)).plano!;
      const previa = certo(motor.prever(estado, { tipo: 'planoNovo', plano }, contexto(HOJE)));
      return montarPreviaDoPlano(estado, previa)!.linhas;
    };
    const mesmaData = await linhasCom({ corridasPorSemana: 3 });
    expect(mesmaData.map(({ rotulo }) => rotulo)).not.toContain('Semanas até o objetivo');
    const outraData = await linhasCom({ corridasPorSemana: 3, dataDoObjetivo: '2027-03-28' });
    // De 10/02 a 14/03 são 5 semanas, e a 28/03, 7: as duas contam de hoje.
    expect(outraData.find(({ rotulo }) => rotulo === 'Semanas até o objetivo')).toMatchObject({
      antes: expect.stringMatching(/^5\s/),
      valor: expect.stringMatching(/^7\s/),
    });
    const semData = await linhasCom({ objetivo: 'semObjetivo', distanciaKm: undefined });
    expect(semData.map(({ rotulo }) => rotulo)).toContain('Data');
    expect(semData.map(({ rotulo }) => rotulo)).not.toContain('Semanas até o objetivo');
  });
});

describe('depois de uma parada', () => {
  const PARADO = '2027-02-05'; // sexta, 16 ou 17 dias depois da última corrida
  const parado = async (respostas: RespostasParciais) => {
    const inicio = respostas.inicio!;
    const correu = viver(await comPlano(respostas, inicio), inicio, '2027-01-20');
    return motor.abrirODia(correu, contexto(PARADO));
  };

  test('P-100 e UX-17: na corrida e caminhada, nenhum texto fala de treino forte', async () => {
    const estado = await parado(PLANO_A);
    const aviso = hojeEm(estado, PARADO).volta;
    expect(comum(aviso?.texto)).toMatch(
      /^Faz 17 dias desde a sua última corrida\. Os treinos desta semana voltam para uma etapa anterior\./,
    );
    const { mudancas } = montarMudancas(estado, contexto(PARADO));
    expect(mudancas.flatMap(({ motivo }) => motivo).join(' ')).not.toContain('treino forte');
  });

  test('P-75: a folha da data diz por que a semana continua leve', async () => {
    const linhas = async (respostas: RespostasParciais, data: string) => {
      const estado = await parado(respostas);
      const pedido = { tipo: 'mudarData', data } as const;
      return montarPrevia(
        estado,
        certo(motor.prever(estado, pedido, contexto(PARADO))),
      ).dataNova?.linhas.map(comum);
    };
    expect(await linhas(PLANO_B, '2027-03-21')).toContain(
      'Faz 16 dias desde a sua última corrida, então esta semana continua sem treino forte.',
    );
    expect(await linhas(PLANO_A, '2027-06-27')).toContain(
      'Faz 17 dias desde a sua última corrida, então esta semana continua numa etapa anterior.',
    );
  });

  test('o que a versão anterior guardou continua abrindo, sem os campos novos', async () => {
    const guardado = JSON.stringify(await parado(PLANO_B)).replaceAll(
      /("tipo":"voltaAosPoucos"[^}]*),"etapa":null/g,
      '$1',
    );
    expect(guardado).not.toMatch(/voltaAosPoucos"[^}]*etapa/);
    const lido = certo(motor.lerEstado(guardado))!;
    expect(comum(hojeEm(lido, PARADO).volta?.texto)).toMatch(
      /Esta semana fica sem treino forte, e o longão, em [\d,]+ km\./,
    );
    expect(montarMudancas(lido, contexto(PARADO)).mudancas).toHaveLength(1);
    expect(montarTelaDoPlano(lido, contexto(PARADO))?.anteriores).not.toBeNull();
  });
});

describe('Perfil e desenho', () => {
  test('dados do perfil, com o tempo recente sempre visível (P-204)', async () => {
    const hoje = contexto('2027-01-06');
    const estado = await comPlano(PLANO_B, '2027-01-06');
    const perfil = montarPerfil(estado, hoje);
    expect(perfil?.dados.map(({ rotulo, valor }) => comum(`${rotulo}: ${valor}`))).toEqual([
      'Nível: Intermediário',
      'Idade: 34 anos',
      'Corridas por semana: 4',
      'Outras atividades: Superiores 2, inferiores 1',
    ]);
    expect(comum(perfil?.tempoRecente.valor)).toBe('5 km em 28:00');
    expect(perfil?.tempoRecente.acao).toEqual({
      rotulo: 'Editar',
      rotuloDeAcessibilidade: 'Editar tempo recente',
    });
    expect(
      montarPerfil(await comPlano(PLANO_A, '2027-01-04'), contexto('2027-01-04'))?.tempoRecente,
    ).toMatchObject({ valor: 'Não informado', acao: { rotulo: 'Informar' } });
    // Concluído: só o valor, porque não há corrida para mudar.
    expect(montarPerfil(estado, contexto('2027-03-15'))?.tempoRecente.acao).toBeNull();
  });

  test('os trechos levam a zona e o papel de cada um, com as repetições abertas', async () => {
    const estado = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-03-02');
    const trechos = trechosDoTreino(corridaDe(estado, '2027-03-03'));
    // Limiar de 7,5 km: aquecimento, leve, 3 × 1 km com dois trotes e desaquecimento.
    expect(
      trechos.map(({ esforco, tamanho, zona, papel }) =>
        [esforco, tamanho, zona ? `${zona.de}-${zona.ate}` : '-', papel ?? '-'].join(' '),
      ),
    ).toEqual([
      'bemLeve 1.5 1-2 -',
      'leve 1.5 2-2 -',
      'forte 1 4-4 repeticao',
      'bemLeve 0.25 - trote',
      'forte 1 4-4 repeticao',
      'bemLeve 0.25 - trote',
      'forte 1 4-4 repeticao',
      'bemLeve 1 1-2 -',
    ]);
    const natacao = { tipo: 'natacao', blocos: [] } as const;
    expect(trechosDoTreino(natacao)).toEqual([]);
  });

  test('corrida e caminhada: um trecho por minuto andado e corrido, os dois como repetição', async () => {
    const estado = await comPlano(PLANO_A, '2027-01-04');
    const trechos = trechosDoTreino(corridaDe(estado, '2027-01-04'));
    // 5 min andando, 8 × (1 + 2) e 5 min andando.
    expect(trechos).toHaveLength(18);
    expect(trechos.reduce((soma, { tamanho }) => soma + tamanho, 0)).toBe(34);
    expect(trechos.slice(0, 3)).toEqual([
      { esforco: 'caminhada', tamanho: 5, zona: { de: 1, ate: 1 } },
      { esforco: 'leve', tamanho: 1, zona: { de: 2, ate: 2 }, papel: 'repeticao' },
      { esforco: 'caminhada', tamanho: 2, zona: { de: 1, ate: 1 }, papel: 'repeticao' },
    ]);
    expect(acharTreino(estado, 'nao-existe')).toBeNull();
  });
});
