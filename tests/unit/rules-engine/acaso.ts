// Uma pessoa imprevisível: abre o app quando quer, marca, desmarca, move, tira, alivia, muda a data
// e o plano, e desfaz. Depois de cada passo, o estado é conferido contra as regras.
import { isDeepStrictEqual } from 'node:util';

import {
  abrirODia,
  ajusteDaSemana,
  aplicar,
  classificarMudanca,
  completarRespostas,
  dataValida,
  desfazer,
  desmarcar,
  diasDe,
  diasEntre,
  domingoDe,
  editarRespostas,
  efeitoDaEdicao,
  faixaDoHoje,
  GRUPOS,
  iniciarPlano,
  lerEstado,
  limitesParaMudarAData,
  longaoDaSemana,
  marcarFeito,
  marcarNaoFeito,
  momentoDoPlano,
  mudarRespostas,
  opcoesDeDia,
  oQueRegistrar,
  parteDeLeveSemTeto,
  pausaDeHoje,
  pedidoDeRitmo,
  prever,
  recusaDeDesfazer,
  respostasParaMudar,
  riscosEmVigor,
  salvarRegistro,
  segundaDe,
  semanasAnteriores,
  somarDias,
  voltarParaOPlano,
  type DataISO,
  type Estado,
  type MotivoDoAjuste,
  type Pedido,
  type Previa,
  type RespostasParciais,
  type Treino,
  type TreinoDaFaixa,
} from '@app-corrida/rules-engine';

import { em, planoDe, type Sorteio } from './apoio';
import {
  ehCorrida,
  ehDeRecuperacao,
  longaoInicial,
  passoMaximo,
  problemasDoTreino,
  semanaDaVolta,
  sortearRespostas,
  tetoDaLeve,
  tetoInicial,
} from './invariantes';

const QUALIDADE = ['progressivo', 'limiar', 'intervalado', 'ritmoDoObjetivo'];

const treinosDe = (estado: Estado): Treino[] =>
  [...estado.anteriores, ...(estado.plano ? [estado.plano] : [])].flatMap(({ semanas }) =>
    semanas.flatMap(({ treinos }) => treinos ?? []),
  );

/** Só os dados: a ordem dos campos e os ausentes não contam. */
const ordenado = (dados: object): unknown => JSON.parse(JSON.stringify(dados));

/** Os treinos que ainda vão acontecer na semana de hoje. */
const daSemanaDeHoje = ({ plano }: Estado, hoje: DataISO): Treino[] =>
  (plano?.semanas ?? [])
    .flatMap(({ treinos }) => treinos ?? [])
    .filter(
      ({ data, situacao }) => data >= hoje && data <= domingoDe(hoje) && situacao === 'previsto',
    );

const PERNA = ['inferiores', 'ciclismo', 'funcional', 'esporteComBola'];
const LEVES = ['leve', 'corridaECaminhada'];
const puxado = (treino: Treino) => ehCorrida(treino) && !LEVES.includes(treino.tipo);

type LongaoMenor = Extract<MotivoDoAjuste, { tipo: 'longaoMenor' }>;

/**
 * RN-122: o aviso só cita corrida que a pessoa fez, ou de que o plano partiu, e só diz que não há longão
 * desse tamanho quando não há mesmo.
 */
function corridaQueNaoFoiFeita(
  estado: Estado,
  { paraKm, maiorCorridaKm, pelaLeveSemTeto }: LongaoMenor,
  virada: DataISO,
): string[] {
  const { respostas } = estado.plano!;
  const feitas = treinosDe(estado).filter(({ data, situacao, tipo }) => {
    const dias = diasEntre(data, virada);
    if (dias < 1 || dias > 28 || tipo === 'objetivo') return false;
    return situacao === 'feito' || (situacao === 'previsto' && dias <= 7);
  });
  const maior = Math.max(0, ...feitas.map(({ distanciaKm }) => distanciaKm ?? 0));
  if (pelaLeveSemTeto && maior >= paraKm) return [`RN-122: nega a corrida de ${maior} km`];
  const partiu = diasEntre(respostas.inicio, virada) < 28 && !parteDeLeveSemTeto(respostas);
  return maiorCorridaKm > maior && !partiu
    ? [`RN-122: aviso cita ${maiorCorridaKm} km, e a maior foi de ${maior}`]
    : [];
}

/** O que nenhum estado pode ter, por mais que se mexa nele. */
export function problemasDoEstado(estado: Estado, hoje: DataISO): string[] {
  const erros: string[] = [];
  const { plano } = estado;
  if (!plano) return erros;
  const { inicio, dataDoObjetivo } = plano.respostas;
  const doPlano = plano.semanas.flatMap(({ treinos }) => treinos ?? []);
  const ativos = treinosDe(estado).filter(({ situacao }) => situacao !== 'naoFeito');
  const ids = treinosDe(estado).map(({ id }) => id);
  if (new Set(ids).size !== ids.length) erros.push('id repetido');

  for (const data of new Set(ativos.map((treino) => treino.data))) {
    const noDia = ativos.filter((treino) => treino.data === data);
    if (noDia.filter(ehCorrida).length > 1) erros.push(`3: duas corridas em ${data}`);
    if (noDia.length > 2) erros.push(`3: dia cheio em ${data}`);
    if (new Set(noDia.map(({ tipo }) => tipo)).size < noDia.length) erros.push(`3: repetido`);
  }
  for (const { data, tipo } of doPlano) {
    if (data < inicio || (dataDoObjetivo && data > dataDoObjetivo)) erros.push(`2: fora ${data}`);
    if (tipo === 'objetivo' && data !== dataDoObjetivo) erros.push(`2: objetivo em ${data}`);
  }
  const daUltima = plano.semanas.at(-1)!;
  if (dataDoObjetivo && daUltima.treinos) {
    if (!daUltima.treinos.some(({ tipo }) => tipo === 'objetivo')) erros.push('2: sem objetivo');
  }
  erros.push(...doPlano.flatMap(problemasDoTreino));

  // Item 4: puxado seguido e perna na véspera só com aviso.
  const riscos = riscosEmVigor(plano, hoje, estado.anteriores);
  const comRK6 = riscos.some(({ codigo }) => codigo === 'RK-6');
  const futuros = doPlano.filter(({ situacao }) => situacao !== 'naoFeito');
  for (const treino of futuros.filter((t) => puxado(t) && t.data >= hoje)) {
    // A véspera pode ser do plano que saiu (P-76).
    const vespera = ativos.filter(({ data }) => data === somarDias(treino.data, -1));
    const avisado = (motivo: string, dia: DataISO) =>
      riscos.some((r) =>
        r.motivo === 'puxadosSeguidos' && motivo === r.motivo
          ? r.dias[0] === dia
          : r.motivo === 'pernaNaVespera' && motivo === r.motivo && r.data === dia,
      );
    const dia = somarDias(treino.data, -1);
    if (vespera.some(puxado) && !avisado('puxadosSeguidos', dia)) erros.push(`4: seguidos ${dia}`);
    if (vespera.some(({ tipo }) => PERNA.includes(tipo)) && !comRK6) {
      if (!avisado('pernaNaVespera', dia)) erros.push(`4: perna na véspera ${dia}`);
    }
  }

  // RN-41 e item 8: na recuperação, nada além de leves e do objetivo.
  for (const { inicio: semana, treinos } of plano.semanas) {
    const forte = treinos?.find((t) => puxado(t) && t.tipo !== 'objetivo');
    if (ehDeRecuperacao(semana, plano.respostas) && forte)
      erros.push(`8: ${forte.tipo} em ${semana}`);
  }
  // RN-123: nenhum treino forte antes da 3ª semana da volta, a não ser o que a pessoa mudou de dia.
  for (const { data, tipo, antes } of doPlano) {
    const daVolta = semanaDaVolta(data, plano.respostas);
    if (daVolta !== null && daVolta < 3 && QUALIDADE.includes(tipo) && antes === null) {
      erros.push(`RN-123: ${tipo} em ${data}, antes da 3ª semana da volta`);
    }
  }
  // RN-112: até o fim da 2ª semana da volta, a leve respeita o teto. Treino que a pessoa mudou de dia, não.
  for (const { inicio: semana, etapa, leveKm, treinos } of plano.semanas) {
    const teto = etapa === null ? tetoDaLeve(semana, plano.respostas) : Infinity;
    const leves = (treinos ?? []).filter(({ tipo, antes }) => tipo === 'leve' && antes === null);
    const deUma = plano.respostas.corridasPorSemana === 1 ? [] : leves;
    if ([leveKm, ...deUma.map(({ distanciaKm }) => distanciaKm!)].some((km) => km > teto)) {
      erros.push(`RN-112: leve acima de ${teto} km na semana de ${semana}`);
    }
  }
  // RN-116: o longão escrito é o maior que está na semana. Com 1 corrida por semana, é ela.
  for (const semana of plano.semanas) {
    if (!semana.treinos || semana.etapa !== null) continue;
    const soUma = plano.respostas.corridasPorSemana === 1 && semana.longaoKm !== null;
    const km = semana.treinos
      .filter(({ situacao }) => situacao !== 'naoFeito')
      .filter(({ tipo }) => tipo === 'longao' || (soUma && tipo === 'leve'))
      .map(({ distanciaKm }) => distanciaKm!);
    const escrito = longaoDaSemana(plano, semana);
    if (escrito !== (km.length > 0 ? Math.max(...km) : null)) {
      erros.push(`RN-116: longão de ${escrito} na semana de ${semana.inicio}, e nela há ${km}`);
    }
  }
  // P-73: todo treino que passou está à vista, na semana de hoje ou nas anteriores.
  const aVista = new Set(
    semanasAnteriores(estado, hoje).flatMap(({ semanas }) =>
      semanas.flatMap(({ treinos }) => (treinos ?? []).map(({ id }) => id)),
    ),
  );
  const sumiu = treinosDe(estado).find(({ id, data }) => data < segundaDe(hoje) && !aVista.has(id));
  if (sumiu) erros.push(`RN-53: sumiu ${sumiu.id}`);

  // P-74: o longão que o aviso cita está no plano como ele diz.
  const aviso = ajusteDaSemana(estado, hoje)?.descricao;
  for (const motivo of aviso?.tipo === 'ajusteDaSemana' ? aviso.motivos : []) {
    if (motivo.tipo !== 'longaoMenor') continue;
    const certo = futuros.some(
      ({ data, distanciaKm }) => data === motivo.data && distanciaKm === motivo.paraKm,
    );
    if (!certo) erros.push(`RN-39: aviso cita ${motivo.paraKm} km em ${motivo.data}`);
    erros.push(...corridaQueNaoFoiFeita(estado, motivo, estado.emCurso!.virada));
  }
  return erros;
}

/** RN-39: na virada, nenhum longão previsto da semana passa do limite do que foi feito. */
export function longaoAcimaDoLimite(estado: Estado, hoje: DataISO): string[] {
  const { plano, emCurso } = estado;
  if (!plano || !emCurso || emCurso.virada !== hoje || emCurso.recusado) return [];
  const { respostas, semanas } = plano;
  if (semanas[0]!.fim >= hoje || respostas.corridasPorSemana === 1) return [];
  const feitas = treinosDe(estado).filter(({ data, situacao, tipo, etapa }) => {
    const dias = diasEntre(data, hoje);
    if (dias < 1 || dias > 28 || tipo === 'objetivo' || etapa !== null) return false;
    return situacao === 'feito' || (situacao === 'previsto' && dias <= 7);
  });
  const doInicio = diasEntre(respostas.inicio, hoje) < 28 ? longaoInicial(respostas) : 0;
  // Quem acabou de sair da caminhada ainda não tem longão: parte dos 4 km.
  const daCaminhada = semanas.some(({ etapa }) => etapa !== null) ? 4 : 2;
  const maior = Math.max(
    doInicio,
    daCaminhada,
    ...feitas.map(({ distanciaKm }) => distanciaKm ?? 0),
  );
  return daSemanaDeHoje(estado, hoje)
    .filter(({ tipo, distanciaKm }) => tipo === 'longao' && distanciaKm! > passoMaximo(maior))
    .map(({ data, distanciaKm }) => `RN-39: longão de ${distanciaKm} em ${data}, maior ${maior}`);
}

/** RN-40: o que uma mudança não pode trazer para a semana de quem está parado. */
export function devolveuAPausa(antes: Estado, depois: Estado, hoje: DataISO): string[] {
  const { faixa } = pausaDeHoje(antes, hoje);
  // Semana sem ajuste (a pessoa o desfez) já tinha treino forte.
  const jaTinha = new Set(daSemanaDeHoje(antes, hoje).map(({ id }) => id));
  const novos = daSemanaDeHoje(depois, hoje).filter(({ id }) => !jaTinha.has(id));
  const forte = novos.find(({ tipo }) => QUALIDADE.includes(tipo));
  if (faixa >= 1 && forte) return [`RN-40: ${forte.tipo} em ${forte.data}, faixa ${faixa}`];
  if (faixa < 3 || antes.plano?.id !== depois.plano?.id) return [];
  const longa = novos.find(
    ({ tipo, etapa, distanciaKm }) =>
      ehCorrida({ tipo } as Treino) && tipo !== 'objetivo' && etapa === null && distanciaKm! > 3,
  );
  return longa ? [`RN-40: ${longa.distanciaKm} km em ${longa.data}, faixa 3`] : [];
}

/** O que se lê em cada dia de hoje em diante. A duração só estimada pode ficar de fora. */
function porDia(estado: Estado, hoje: DataISO, comEstimativa: boolean): Map<DataISO, string> {
  const dias = new Map<DataISO, string>();
  for (const { data, tipo, etapa, distanciaKm, duracaoMin, situacao } of treinosDe(estado)) {
    if (data < hoje) continue;
    // A medida do que foi tirado não aparece em lugar nenhum.
    const texto =
      situacao === 'naoFeito'
        ? `${tipo} tirado`
        : `${tipo} ${distanciaKm} ${comEstimativa || etapa ? duracaoMin : ''} ${situacao}`;
    dias.set(data, [...(dias.get(data)?.split(' + ') ?? []), texto].sort().join(' + '));
  }
  return dias;
}

/** RN-42.2: a prévia mostra todo dia que muda, e em mudança de plano, só os que mudam. */
export function previaIncompleta(
  antes: Estado,
  depois: Estado,
  previa: Previa,
  hoje: DataISO,
): string[] {
  const { tipo } = previa.descricao;
  // RN-68: dia que só mudou de pace não entra na lista.
  const continua = tipo === 'mudarData' || tipo === 'mudarRitmo';
  const [de, para] = [porDia(antes, hoje, !continua), porDia(depois, hoje, !continua)];
  const mudaram = [...new Set([...de.keys(), ...para.keys()])].filter(
    (data) => de.get(data) !== para.get(data),
  );
  const mostrados = new Set(previa.dias.map(({ data }) => data));
  const escondido = mudaram.find((data) => !mostrados.has(data));
  if (escondido) return [`RN-42.2: ${escondido} muda e a prévia não mostra`];
  const refeito = continua || tipo === 'planoNovo';
  const sobra = [...mostrados].find((data) => data >= hoje && !mudaram.includes(data));
  return refeito && sobra ? [`RN-42.2: ${sobra} não muda e a prévia mostra`] : [];
}

/** O que desfazer pode mexer: o treino que a mudança deixou como não feito, mesmo que o dia já passou. */
function livresAoDesfazer({ mudancas: [mudanca] }: Estado): string[] {
  const postos = mudanca!.dias.flatMap(({ depois }) => depois);
  return [
    mudanca!.naoFeito ?? '',
    ...postos.filter(({ situacao }) => situacao === 'naoFeito').map(({ id }) => id),
  ];
}

function mudouOPassado(
  antes: Estado,
  depois: Estado,
  hoje: DataISO,
  livres: readonly string[],
): string[] {
  const agora = new Map(treinosDe(depois).map((treino) => [treino.id, treino]));
  return treinosDe(antes)
    .filter(
      ({ data, situacao, id }) => (data < hoje || situacao === 'feito') && !livres.includes(id),
    )
    .filter((treino) => !isDeepStrictEqual(agora.get(treino.id), treino))
    .map(({ id, data }) => `7: mexeu em ${id}, de ${data}`);
}

/** RN-85: nenhuma mudança apaga nem troca um comentário, e o treino dele continua existindo. */
function comentarioSumiu(antes: Estado, depois: Estado, livre?: string): string[] {
  const agora = new Map(depois.registros.map((registro) => [registro.treinoId, registro]));
  const existem = new Set(treinosDe(depois).map(({ id }) => id));
  return antes.registros
    .filter(({ comentario, treinoId }) => comentario !== null && treinoId !== livre)
    .filter(
      ({ comentario, treinoId }) =>
        agora.get(treinoId)?.comentario !== comentario || !existem.has(treinoId),
    )
    .map(({ treinoId }) => `RN-85: sumiu o comentário de ${treinoId}`);
}

/** RN-95 e RN-96: ninguém tem mais direito que o principal, e o não feito fica por último nos outros. */
function foraDeOrdem([principal, ...outros]: readonly TreinoDaFaixa[]): boolean {
  if (!principal) return false;
  const corrida = ({ treino }: TreinoDaFaixa) => treino.blocos.length > 0;
  const tirado = ({ situacao }: TreinoDaFaixa) => situacao === 'naoFeito';
  const passa = (outro: TreinoDaFaixa) =>
    corrida(outro) === corrida(principal)
      ? tirado(principal) && !tirado(outro)
      : corrida(outro) && !corrida(principal);
  const primeiroTirado = outros.findIndex(tirado);
  return outros.some(passa) || (primeiroTirado >= 0 && !outros.slice(primeiroTirado).every(tirado));
}

/** RN-89: todo treino está na faixa, uma vez, e dia sem detalhe nunca vira descanso. */
function problemasDaFaixa(estado: Estado, hoje: DataISO, abertos: ReadonlySet<DataISO>): string[] {
  const { semanas } = faixaDoHoje(estado, hoje);
  const dias = semanas.flatMap((semana) => semana.dias);
  const erros: string[] = [];
  if (dias.some(({ data }, i) => data !== somarDias(dias[0]!.data, i))) erros.push('RN-89: pulou');
  const naFaixa = dias.flatMap(({ treinos }) => treinos.map(({ treino }) => treino.id)).sort();
  const todos = treinosDe(estado).map(({ id }) => id);
  if (!isDeepStrictEqual(naFaixa, todos.sort())) erros.push('RN-89: treino fora da faixa');
  for (const { data, treinos } of dias) {
    if (foraDeOrdem(treinos)) erros.push(`RN-95: ordem errada em ${data}`);
  }
  const semDetalhe = (estado.plano?.semanas ?? []).filter(({ treinos }) => treinos === null);
  const errado = dias.find(
    ({ data, tipo }) =>
      tipo === 'descanso' && semDetalhe.some(({ inicio, fim }) => data >= inicio && data <= fim),
  );
  if (errado) erros.push(`RN-89: ${errado.data} parece descanso`);
  // Os dias ganham treinos quando o app abre neles, antes deles na semana ou na semana anterior.
  const comTreinos = (data: DataISO) =>
    diasDe(somarDias(segundaDe(data), -7), data).some((dia) => abertos.has(dia));
  // As duas primeiras semanas de um plano já nascem com treinos.
  const nasceuAssim = (data: DataISO) =>
    [...estado.anteriores, ...(estado.plano ? [estado.plano] : [])].some(({ semanas }) =>
      semanas.slice(0, 2).some(({ inicio, fim }) => data >= inicio && data <= fim),
    );
  for (const { data, tipo } of dias) {
    if (tipo === 'appFechado' && comTreinos(data)) erros.push(`RN-89: o app abriu em ${data}`);
    if (tipo === 'descanso' && !comTreinos(data) && !nasceuAssim(data)) {
      erros.push(`RN-89: ${data} passou com o app fechado, e diz descanso`);
    }
  }
  return erros;
}

export interface Resumo {
  readonly erros: string[];
  readonly acoes: Map<string, number>;
}

/** Vive `passos` ações e para no primeiro problema, com a história para reproduzir. */
export function viverAoAcaso(
  s: Sorteio,
  inicial: Estado,
  comeco: DataISO,
  passos: number,
  /** Os dias em que o app já tinha sido aberto. */
  jaAbertos: readonly DataISO[] = [],
): Resumo {
  let estado = inicial;
  let hoje = comeco;
  const historia: string[] = [];
  const abertos = new Set([...jaAbertos, comeco]);
  const acoes = new Map<string, number>();
  const falhar = (erros: string[]): Resumo => ({
    erros: erros.map((erro) => `${erro} | hoje ${hoje} | ${historia.slice(-6).join(' > ')}`),
    acoes,
  });

  const trocar = (
    nome: string,
    novo: Estado,
    livre: string | readonly string[] = [],
    apagado?: string,
  ): string[] => {
    historia.push(`${hoje.slice(5)} ${nome}`);
    acoes.set(nome.split(' ')[0]!, (acoes.get(nome.split(' ')[0]!) ?? 0) + 1);
    const erros = [
      ...mudouOPassado(estado, novo, hoje, typeof livre === 'string' ? [livre] : livre),
      ...problemasDoEstado(novo, hoje),
      ...comentarioSumiu(estado, novo, apagado),
      ...(abrirODia(novo, em(hoje, '20:00')) === novo ? [] : ['abrir de novo mudou algo']),
    ];
    // Gravar e ler custa caro: uma vez a cada 4 passos basta.
    if (historia.length % 4 === 0) {
      erros.push(...problemasDaFaixa(novo, hoje, abertos));
      const lido = lerEstado(JSON.stringify(novo));
      if (!lido.ok) erros.push(`não leu: ${lido.erro}`);
      else if (!isDeepStrictEqual(lido.valor.registros, novo.registros)) {
        erros.push('RN-93: o registro não voltou igual');
      } else if (abrirODia(lido.valor, em(hoje, '21:00')) !== lido.valor) {
        erros.push('abrir depois de ler mudou algo');
      }
    }
    estado = novo;
    return erros;
  };

  const pedir = (pedido: Pedido): string[] => {
    const antes = JSON.stringify(estado);
    const previa = prever(estado, pedido, em(hoje));
    if (JSON.stringify(estado) !== antes) return ['prever mudou o estado'];
    if (!previa.ok) {
      return previa.erro === 'incoerente' ? [`incoerente em ${pedido.tipo}`] : [];
    }
    const novo = aplicar(estado, previa.valor, em(hoje));
    if (!novo.ok) return [`não aplicou ${pedido.tipo}: ${novo.erro}`];
    // CA-28: desfazer logo depois devolve o mesmo plano.
    const volta = desfazer(novo.valor, em(hoje));
    if (!volta.ok) return [`não desfez ${pedido.tipo}: ${volta.erro}`];
    const erros = [
      ...previaIncompleta(estado, novo.valor, previa.valor, hoje),
      ...devolveuAPausa(estado, novo.valor, hoje),
      ...comentarioSumiu(estado, volta.valor),
    ];
    if (erros.length > 0) return erros.map((erro) => `${erro} em ${pedido.tipo}`);
    if (!isDeepStrictEqual(volta.valor.plano, estado.plano)) {
      return [`desfazer ${pedido.tipo} não voltou ao que era`];
    }
    const id = 'treinoId' in pedido ? pedido.treinoId : undefined;
    return trocar(`${pedido.tipo} ${id ?? ''}`, novo.valor, id);
  };

  const umTreino = (serve: (treino: Treino) => boolean): Treino | null => {
    const lista = treinosDe(estado).filter(serve);
    return lista.length > 0 ? s.um(lista) : null;
  };

  /** RN-83 e RN-84: comenta, edita, apaga ou troca os grupos, e nada mais muda. */
  const registrar = (): string[] => {
    const treino = umTreino(({ id, data }) => {
      const pode = oQueRegistrar(estado, id, hoje);
      return Math.abs(diasEntre(data, hoje)) <= 9 && (pode.comentario || pode.grupos);
    });
    if (!treino) return [];
    const { comentario, grupos } = oQueRegistrar(estado, treino.id, hoje);
    const registro = {
      ...(comentario ? { comentario: s.chance(0.15) ? null : `texto ${s.inteiro(1, 1e6)}` } : {}),
      ...(grupos ? { grupos: GRUPOS.filter(() => s.chance(0.3)) } : {}),
    };
    const novo = salvarRegistro(estado, treino.id, registro, em(hoje));
    if (!novo.ok) return [`não registrou: ${novo.erro}`];
    const { registros, revisao } = estado;
    const mexeu = !isDeepStrictEqual({ ...novo.valor, registros, revisao }, estado);
    return [
      ...(mexeu ? ['RN-83: o registro mudou o plano'] : []),
      ...trocar('registrar', novo.valor, undefined, treino.id),
    ];
  };

  /**
   * O caminho em que um comentário mais corre risco: hoje, feito, comentado e desmarcado, às vezes levado
   * para depois, e logo uma mudança do plano inteiro ou o desfazer.
   */
  const arriscar = (): string[] => {
    const treino = umTreino(({ situacao, data }) => situacao === 'previsto' && data === hoje);
    if (!treino) return [];
    const { id } = treino;
    const feito = marcarFeito(estado, id, em(hoje));
    if (!feito.ok) return [];
    const comTexto = salvarRegistro(feito.valor, id, { comentario: 'texto' }, em(hoje));
    if (!comTexto.ok) return ['não comentou'];
    const sem = desmarcar(comTexto.valor, id, em(hoje));
    if (!sem.ok) return [];
    const erros = trocar('desmarcar', sem.valor, id, id);
    if (erros.length > 0 || momentoDoPlano(estado, hoje) !== 'emAndamento') return erros;
    const livres = opcoesDeDia(estado, id, em(hoje)).filter(({ recusa }) => recusa === null);
    if (livres.length > 0 && s.chance(0.4)) {
      erros.push(...pedir({ tipo: 'mover', treinoId: id, para: s.um(livres).data }));
    }
    if (erros.length > 0) return erros;
    if (recusaDeDesfazer(estado, hoje) === null && s.chance(0.3)) {
      const voltou = desfazer(estado, em(hoje));
      return voltou.ok ? trocar('desfazer', voltou.valor, livresAoDesfazer(estado)) : [];
    }
    if (s.chance(0.5)) return planoNovo();
    const { min, max } = limitesParaMudarAData(estado.plano!, hoje);
    const folga = Math.max(0, Math.min(diasEntre(min, max), s.chance(0.6) ? 6 : 200));
    return pedir({ tipo: 'mudarData', data: somarDias(min, s.inteiro(0, folga)) });
  };

  const agir = (concluido: boolean): string[] => {
    if (!concluido && s.chance(0.04)) return arriscar();
    if (s.chance(0.12)) return registrar();
    // Com o plano concluído, só resta abrir e marcar.
    const acao = s.inteiro(1, concluido ? 58 : 100);
    if (acao <= 30) {
      hoje = somarDias(hoje, s.chance(0.08) ? s.inteiro(5, 40) : s.inteiro(1, 3));
      abertos.add(hoje);
      const aberto = abrirODia(estado, em(hoje));
      return [...trocar('abrir', aberto), ...longaoAcimaDoLimite(aberto, hoje)];
    }
    if (acao <= 58) {
      const recente = ({ data }: Treino) => data <= hoje && diasEntre(data, hoje) <= 12;
      const treino = umTreino(recente);
      if (!treino) return [];
      const marcar = s.chance(0.7) ? marcarFeito : s.chance(0.7) ? marcarNaoFeito : desmarcar;
      const novo = marcar(estado, treino.id, em(hoje));
      return novo.ok ? trocar(marcar.name, novo.valor, treino.id) : [];
    }
    if (acao <= 74) {
      const treino = umTreino(
        ({ situacao, data }) => situacao === 'previsto' && data >= somarDias(hoje, -7),
      );
      const dias = treino ? opcoesDeDia(estado, treino.id, em(hoje)) : [];
      const livres = dias.filter(({ acao: tipo }) => tipo !== 'indisponivel');
      return livres.length > 0
        ? pedir({ tipo: 'mover', treinoId: treino!.id, para: s.um(livres).data })
        : [];
    }
    if (acao <= 84) {
      const treino = umTreino(
        ({ situacao, data }) => situacao === 'previsto' && data >= somarDias(hoje, -5),
      );
      return treino ? pedir({ tipo: 'tirar', treinoId: treino.id, encaixar: s.chance(0.6) }) : [];
    }
    if (acao <= 88) return pedir({ tipo: 'semanaMaisLeve' });
    if (acao <= 91) {
      const { min, max } = limitesParaMudarAData(estado.plano!, hoje);
      const folga = Math.max(0, Math.min(diasEntre(min, max), s.chance(0.5) ? 14 : 200));
      return pedir({ tipo: 'mudarData', data: somarDias(min, s.inteiro(0, folga)) });
    }
    if (acao <= 92) return planoNovo();
    if (acao <= 94) return editar();
    if (acao <= 95) return outroRitmo();
    if (acao <= 97) {
      if (recusaDeDesfazer(estado, hoje) !== null) return [];
      const livres = livresAoDesfazer(estado);
      const { automatica } = estado.mudancas[0]!;
      const novo = desfazer(estado, em(hoje));
      if (!novo.ok) return [];
      // Desfazer o próprio ajuste é escolha da pessoa; o resto não devolve o que a pausa tirou.
      const erros =
        automatica || novo.valor.emCurso?.recusado ? [] : devolveuAPausa(estado, novo.valor, hoje);
      return [...erros, ...trocar('desfazer', novo.valor, livres)];
    }
    const tirado = umTreino(({ situacao, data }) => situacao === 'naoFeito' && data >= hoje);
    const novo = tirado && voltarParaOPlano(estado, tirado.id, em(hoje));
    if (!novo?.ok) return [];
    const erros = estado.emCurso?.recusado ? [] : devolveuAPausa(estado, novo.valor, hoje);
    return [...erros, ...trocar('voltar', novo.valor, tirado!.id)];
  };

  /** RN-68: informa, corrige ou tira o tempo recente, às vezes com meta ou data junto. */
  const outroRitmo = (): string[] => {
    const { respostas } = estado.plano!;
    const tempoKm = s.um([1.5, 5, 10, 21.1]);
    const segundos = Math.round(tempoKm * s.um([170, 240, 336, 450, 620]));
    const { min, max } = limitesParaMudarAData(estado.plano!, hoje);
    const data = somarDias(min, s.inteiro(0, Math.max(0, Math.min(200, diasEntre(min, max)))));
    const distanciaKm = respostas.distanciaKm ?? 10;
    return pedir({
      tipo: 'mudarRitmo',
      tempoRecente: s.chance(0.2) ? null : { distanciaKm: tempoKm, segundos },
      ...(s.chance(0.3) ? { meta: Math.round(distanciaKm * s.inteiro(160, 800)) } : {}),
      ...(respostas.dataDoObjetivo && s.chance(0.3) ? { data } : {}),
    });
  };

  const planoNovo = (): string[] => {
    const atuais = respostasParaMudar(estado, hoje)!;
    if (classificarMudanca(estado, atuais, hoje) !== 'nada') return ['classificou sem mudança'];
    const outras = sortearRespostas(s, hoje);
    const campo = s.um(['corridasPorSemana', 'idade', 'atividades'] as const);
    const mudanca: RespostasParciais = s.chance(0.6)
      ? { [campo]: outras[campo] }
      : { ...outras, inicio: atuais.inicio! };
    const completas = completarRespostas(mudarRespostas(atuais, mudanca), hoje);
    if (!completas.ok) return [];
    return pedir({ tipo: 'planoNovo', plano: planoDe(completas.valor) });
  };

  /** RN-78 a RN-81: troca respostas ao acaso; voltar atrás é nada, e a prévia cumpre o que a edição disse. */
  const editar = (): string[] => {
    const inicio = respostasParaMudar(estado, hoje)!;
    const outras = sortearRespostas(s, hoje);
    const campos = ['objetivo', 'distanciaKm', 'nivel', 'corridaMaisLongaKm', 'idade'] as const;
    const mais = ['corridasPorSemana', 'atividades', 'tempoRecente', 'dataDoObjetivo'] as const;
    let respostas = inicio;
    const trocarUma = (mudanca: RespostasParciais) => {
      respostas = editarRespostas(estado, respostas, mudanca, hoje);
    };
    const trocados = [...campos, ...mais].filter(() => s.chance(0.3));
    for (const campo of trocados)
      if (outras[campo] !== undefined) trocarUma({ [campo]: outras[campo] });
    if (s.chance(0.2)) trocarUma({ metaSegundos: Math.round((respostas.distanciaKm ?? 10) * 330) });
    const editadas = respostas;
    // Uma por uma, em outra ordem, até ficar como estava.
    const deVolta = ['metaSegundos', ...mais, ...[...campos].reverse()] as const;
    for (const campo of deVolta) trocarUma({ [campo]: inicio[campo] });
    if (inicio.metaSugerida !== true) trocarUma({ metaSegundos: inicio.metaSegundos });
    if (!isDeepStrictEqual(ordenado(respostas), ordenado(inicio))) {
      return [`RN-78: voltou ${JSON.stringify(respostas)}, era ${JSON.stringify(inicio)}`];
    }
    if (efeitoDaEdicao(estado, respostas, hoje).tipo !== 'nada') return ['RN-80: voltou e mudou'];

    const efeito = efeitoDaEdicao(estado, editadas, hoje);
    if (efeito.tipo === 'nada' || efeito.tipo === 'incompleta') return [];
    const tipo = classificarMudanca(estado, editadas, hoje);
    const pedido: Pedido =
      tipo === 'ritmo'
        ? pedidoDeRitmo(editadas)
        : tipo === 'data'
          ? { tipo: 'mudarData', data: editadas.dataDoObjetivo! }
          : { tipo: 'planoNovo', plano: planoDe(efeito.depois) };
    const previa = prever(estado, pedido, em(hoje));
    if (!previa.ok) return [`RN-80: a edição disse ${efeito.tipo}, e a prévia, ${previa.erro}`];
    // O primeiro longão da prévia é o do plano já montado.
    const { parteDe } = efeito;
    const dito = efeito;
    const previsto = { ...previa.valor.efeito!, parteDe };
    if (!isDeepStrictEqual(ordenado(previsto), ordenado(dito))) {
      return [`RN-81: disse ${JSON.stringify(dito)}, e será ${JSON.stringify(previsto)}`];
    }
    return pedir(pedido);
  };

  /** RN-41: depois do objetivo, outro plano, às vezes alguns dias depois. */
  const recomecar = (): string[] => {
    const respostas = respostasParaMudar(estado, hoje)!;
    const outras = sortearRespostas(s, hoje);
    const inicio = somarDias(hoje, s.chance(0.6) ? 0 : s.inteiro(1, 9));
    const mudanca = s.chance(0.5)
      ? { inicio, distanciaKm: outras.distanciaKm ?? 10, dataDoObjetivo: somarDias(inicio, 60) }
      : { ...outras, inicio };
    const completas = completarRespostas(mudarRespostas(respostas, mudanca), hoje);
    if (!completas.ok) return [];
    const plano = planoDe(completas.valor);
    const primeiro = plano.semanas.find(({ longaoKm }) => longaoKm !== null);
    const erros =
      primeiro && primeiro.longaoKm! > tetoInicial(completas.valor) ? ['8: longão inicial'] : [];
    return [...erros, ...trocar('recomecar', abrirODia(iniciarPlano(estado, plano), em(hoje)))];
  };

  for (let i = 0; i < passos; i++) {
    if (!dataValida(hoje)) break;
    const concluido = momentoDoPlano(estado, hoje) === 'concluido';
    const erros = concluido && s.chance(0.7) ? recomecar() : agir(concluido);
    if (erros.length > 0) return falhar(erros);
  }
  return { erros: [], acoes };
}

/**
 * Vive algumas semanas, para de correr por `dias` e então muda a data ou o plano: nada do que a
 * pausa tirou pode voltar (RN-40). Metade abre o app todo dia, e metade só na volta. Nulo quando o
 * plano acabou antes ou a pessoa não chegou a correr.
 */
export function pararEMudar(
  s: Sorteio,
  inicial: Estado,
  comeco: DataISO,
  dias: number,
): string[] | null {
  const faltaParaParar = s.inteiro(8, 40);
  const parada = somarDias(comeco, faltaParaParar);
  let estado = inicial;
  for (const dia of diasDe(comeco, parada)) {
    estado = abrirODia(estado, em(dia));
    if (momentoDoPlano(estado, dia) === 'concluido') return null;
    for (const { id, data, situacao } of treinosDe(estado)) {
      if (data !== dia || situacao !== 'previsto' || s.chance(0.15)) continue;
      const feito = marcarFeito(estado, id, em(dia));
      if (feito.ok) estado = feito.valor;
    }
  }
  const ultima = treinosDe(estado)
    .filter((t) => ehCorrida(t) && t.situacao === 'feito')
    .at(-1)?.data;
  if (ultima === undefined) return null;
  const hoje = somarDias(ultima, dias);
  if (hoje <= parada) return null;
  if (s.chance(0.5)) for (const dia of diasDe(parada, hoje)) estado = abrirODia(estado, em(dia));
  estado = abrirODia(estado, em(hoje));
  if (momentoDoPlano(estado, hoje) !== 'emAndamento') return null;

  const erros: string[] = [];
  const { min, max } = limitesParaMudarAData(estado.plano!, hoje);
  const atuais = respostasParaMudar(estado, hoje)!;
  const pedidos: Pedido[] = [
    { tipo: 'mudarData', data: somarDias(hoje, s.inteiro(1, 10)) },
    { tipo: 'mudarData', data: somarDias(min, s.inteiro(0, Math.max(0, diasEntre(min, max)))) },
  ];
  const completas = completarRespostas(mudarRespostas(atuais, { idade: s.um([30, 65]) }), hoje);
  if (completas.ok) {
    const plano = planoDe(completas.valor);
    pedidos.push({ tipo: 'planoNovo', plano });
    // De 14 a 27 dias, parte de 70% da maior marcada, ou do que o plano usava; depois, do mínimo.
    const maior = Math.max(
      longaoInicial(estado.plano!.respostas),
      ...treinosDe(estado)
        .filter((t) => t.situacao === 'feito' && t.etapa === null && t.tipo !== 'objetivo')
        .map(({ distanciaKm }) => distanciaKm ?? 0),
    );
    const teto = dias >= 28 ? 4 : dias >= 14 ? Math.max(4, maior * 0.7) : Infinity;
    const primeiro = plano.semanas.find(({ longaoKm }) => longaoKm !== null)?.longaoKm ?? 0;
    if (primeiro > teto) erros.push(`RN-40: plano novo parte de ${primeiro}, teto ${teto}`);
  }
  for (const pedido of pedidos) {
    const previa = prever(estado, pedido, em(hoje));
    if (!previa.ok) {
      if (previa.erro === 'incoerente') erros.push(`incoerente em ${pedido.tipo}`);
      continue;
    }
    const novo = aplicar(estado, previa.valor, em(hoje));
    if (!novo.ok) return [`não aplicou ${pedido.tipo}`];
    erros.push(
      ...devolveuAPausa(estado, novo.valor, hoje),
      ...problemasDoEstado(novo.valor, hoje),
      ...previaIncompleta(estado, novo.valor, previa.valor, hoje),
    );
    // Na semana seguinte, sem ter corrido, continua valendo.
    const depois = abrirODia(novo.valor, em(somarDias(domingoDe(hoje), 1)));
    if (momentoDoPlano(depois, somarDias(domingoDe(hoje), 1)) !== 'emAndamento') continue;
    erros.push(...longaoAcimaDoLimite(depois, somarDias(domingoDe(hoje), 1)));
  }
  return erros.map((erro) => `${erro} | parou em ${ultima}, hoje ${hoje}`);
}
