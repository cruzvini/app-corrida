// Replanejar em dois tempos (RN-42 a RN-46, ADR 0245): `prever` mostra o antes e o depois, e
// `aplicar` refaz a mesma conta e guarda. Nada muda no meio.
import { ehDePerna } from './alocacao';
import { montarCaminhada, montarCorrida } from './blocos';
import { incoerencias, mexeNoPassado } from './coerencia';
import { reorganizar, riscosDeReplanejar } from './conflitos';
import {
  dataValida,
  diasDe,
  diasEntre,
  domingoDe,
  menorData,
  maiorData,
  segundaDe,
  somarDias,
} from './datas';
import { ehVespera, pertoDoObjetivo, quadrosAte } from './dias';
import { estruturarAte, estruturarPlano, pontoDepoisDe } from './estrutura';
import { abrirODia, comMedidaDeHoje, comMudanca, idDoProximoPlano, planoConcluido } from './estado';
import { kmParaBaixo, paraBaixo, somarKm } from './numeros';
import { CORRIDA_MINIMA_KM, DIA_A_DIA, ETAPAS, REPLANEJAR, SEMANA } from './parametros';
import { arquivar, comId, medidaDoPlano } from './plano';
import { pontoDeRetorno } from './retorno';
import { riscoDePrazo, riscosDoPlano } from './riscos';
import { detalharSemana, ehPuxado, ehQualidade } from './semana';
import { completarRespostas, limitesDaData, paraEditar } from './setup';
import {
  acharTreino,
  ativo,
  comparar,
  comTreinos,
  ehDeCorrida,
  emOrdem,
  iguais,
  indiceDaSemana,
  mudarTreino,
  podeMudar,
  resumoDe,
  todosOsTreinos,
  treinosDoPlano,
} from './treinos';
import { continuarDe, diasSemCorrer, etapaAtual, garantirDetalhe, maiorCorrida } from './virada';
import type {
  Ajuste,
  Contexto,
  DataISO,
  Descricao,
  Estado,
  MotivoDeRecusa,
  Mudanca,
  OpcaoDeDia,
  Pedido,
  Plano,
  Previa,
  Respostas,
  RespostasParciais,
  Resultado,
  Risco,
  Semana,
  Treino,
  TreinoNoDia,
} from './tipos';

type Resposta<T> = Resultado<T, MotivoDeRecusa>;
const sim = <T>(valor: T): Resposta<T> => ({ ok: true, valor });
const nao = (erro: MotivoDeRecusa): Resposta<never> => ({ ok: false, erro });

/** O plano depois do pedido, ainda sem ter sido guardado. */
interface Simulacao {
  readonly plano: Plano;
  readonly descricao: Descricao;
  readonly ajustes: readonly Ajuste[];
  readonly naoFeito: string | null;
  /** Só em plano novo: o trecho vivido do plano que sai. */
  readonly arquivado?: Plano | null;
}

/** O plano em andamento, ou o motivo de não dar para mexer nele. */
function planoAtivo({ plano }: Estado, hoje: DataISO): Resposta<Plano> {
  if (!plano) return nao('semPlano');
  return planoConcluido(plano, hoje) ? nao('planoConcluido') : sim(plano);
}

// --- Um treino por vez (RN-43 e RN-44) -----------------------------------------------------------

/** Pendente: o dia passou sem resposta. Pode ser refeito em outro dia. */
function ehPendente({ situacao, data }: Treino, hoje: DataISO): boolean {
  return situacao === 'previsto' && data < hoje;
}

/** Dia protegido pelo objetivo, para este treino. */
function objetivoImpede(treino: Treino, dia: DataISO, objetivo: DataISO | null): boolean {
  if (objetivo === null) return false;
  if (dia >= objetivo || ehVespera(dia, objetivo)) return true;
  return (ehPuxado(treino.tipo) || ehDePerna(treino.tipo)) && pertoDoObjetivo(dia, objetivo);
}

/** Uma cópia do pendente em outro dia. O original fica não feito no dia dele. */
function refazer(treino: Treino, para: DataISO, usados: readonly Treino[]): Treino {
  const ids = new Set(usados.map(({ id }) => id));
  let id = `${treino.id}r`;
  while (ids.has(id)) id += 'r';
  return {
    ...treino,
    id,
    data: para,
    antes: treino.antes ?? { ...resumoDe(treino), data: treino.data },
  };
}

interface Movimento {
  readonly treinos: Treino[];
  /** Id do treino no dia novo. */
  readonly movidoId: string;
  readonly naoFeito: string | null;
}

/** Leva o treino ao dia, tirando `sai` ou pondo `troca` no lugar dele. */
function levar(
  treino: Treino,
  para: DataISO,
  treinos: readonly Treino[],
  hoje: DataISO,
  { sai, troca }: { sai?: Treino; troca?: Treino } = {},
): Movimento {
  const pendente = ehPendente(treino, hoje);
  const movido = pendente ? refazer(treino, para, treinos) : mudarTreino(treino, { data: para });
  const novos = treinos
    .filter(({ id }) => id !== sai?.id)
    .map((atual) => {
      if (atual.id === troca?.id) return mudarTreino(atual, { data: treino.data });
      if (atual.id !== treino.id) return atual;
      return pendente ? { ...atual, situacao: 'naoFeito' as const, passouPara: para } : movido;
    });
  if (pendente) novos.push(movido);
  return {
    treinos: emOrdem(novos),
    movidoId: movido.id,
    naoFeito: pendente ? treino.id : null,
  };
}

/** Reorganiza a semana depois do movimento e monta o plano (RN-42.3). */
function acomodar(
  { anteriores }: Estado,
  plano: Plano,
  { treinos, movidoId, naoFeito }: Movimento,
  datas: readonly DataISO[],
  descricao: Descricao,
  hoje: DataISO,
): Simulacao {
  const antes = treinosDoPlano(plano);
  const vizinhos = anteriores.flatMap(treinosDoPlano);
  const reorganizado = reorganizar(antes, treinos, movidoId, plano, hoje, vizinhos);
  // Um ajuste pode cair na semana vizinha, como a perna de domingo antes de um longão na segunda.
  const mexidas = reorganizado.ajustes.map((ajuste) =>
    ajuste.tipo === 'pernaMudouDeDia' ? ajuste.de : ajuste.data,
  );
  const semanas = comTreinos(
    plano.semanas,
    reorganizado.treinos,
    new Set([...datas, ...mexidas].map(segundaDe)),
  );
  return { plano: { ...plano, semanas }, descricao, ajustes: reorganizado.ajustes, naoFeito };
}

function mover(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  para: DataISO,
  hoje: DataISO,
): Resposta<Simulacao> {
  const { inicio, dataDoObjetivo } = plano.respostas;
  if (treino.situacao !== 'previsto' || treino.tipo === 'objetivo') return nao('treinoNaoMuda');
  if (para === treino.data) return nao('mesmoDia');
  const semana = plano.semanas[indiceDaSemana(plano, para)];
  const limite = somarDias(treino.data, REPLANEJAR.diasParaMover);
  if (para < maiorData(hoje, inicio) || para > limite || !semana?.treinos) {
    return nao('foraDoPrazo');
  }
  if (objetivoImpede(treino, para, dataDoObjetivo)) return nao('pertoDoObjetivo');

  const treinos = treinosDoPlano(plano);
  const noDia = treinos.filter((outro) => outro.data === para && ativo(outro));
  const cheio = noDia.length >= SEMANA.atividadesPorDia;
  const de = treino.data;
  const resumo = resumoDe(treino);
  const simples = () =>
    sim(
      acomodar(
        estado,
        plano,
        levar(treino, para, treinos, hoje),
        [de, para],
        { tipo: 'mover', treino: resumo, de, para },
        hoje,
      ),
    );

  if (!ehDeCorrida(treino)) {
    if (noDia.some(({ tipo }) => tipo === treino.tipo)) return nao('temMesmaAtividade');
    return cheio ? nao('temDuasAtividades') : simples();
  }
  const corrida = noDia.find(ehDeCorrida);
  const mesmaSemana = segundaDe(de) === segundaDe(para);
  if (corrida?.situacao === 'feito') return nao('jaTreinou');
  if (!corrida) {
    if (!mesmaSemana) return nao('soNoLugarDeLeve');
    return cheio ? nao('temDuasAtividades') : simples();
  }
  if (ehPendente(treino, hoje) || !mesmaSemana) {
    if (ehPuxado(corrida.tipo)) return nao('temPuxado');
    return sim(
      acomodar(
        estado,
        plano,
        levar(treino, para, treinos, hoje, { sai: corrida }),
        [de, para],
        { tipo: 'encaixar', treino: resumo, de, para, noLugarDe: resumoDe(corrida) },
        hoje,
      ),
    );
  }
  if (objetivoImpede(corrida, de, dataDoObjetivo)) return nao('pertoDoObjetivo');
  return sim(
    acomodar(
      estado,
      plano,
      levar(treino, para, treinos, hoje, { troca: corrida }),
      [de, para],
      { tipo: 'trocar', treino: resumo, com: resumoDe(corrida), de, para },
      hoje,
    ),
  );
}

/** RN-43: o primeiro dia da semana em que o puxado cabe no lugar de uma leve, sem conflito. */
function encaixar(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  hoje: DataISO,
): Resposta<Simulacao> {
  if (treino.tipo !== 'longao' && !ehQualidade(treino.tipo)) return nao('treinoNaoMuda');
  const { dataDoObjetivo } = plano.respostas;
  const treinos = treinosDoPlano(plano);
  const leves = treinos.filter(
    (leve) =>
      leve.tipo === 'leve' &&
      podeMudar(leve, hoje) &&
      segundaDe(leve.data) === segundaDe(treino.data) &&
      !objetivoImpede(treino, leve.data, dataDoObjetivo),
  );
  const { anteriores } = estado;
  const conflitos = riscosDeReplanejar(plano, hoje, anteriores).length;
  for (const leve of leves) {
    const { data: de } = treino;
    const { data: para } = leve;
    const simulacao = acomodar(
      estado,
      plano,
      levar(treino, para, treinos, hoje, { sai: leve }),
      [de, para],
      { tipo: 'encaixar', treino: resumoDe(treino), de, para, noLugarDe: resumoDe(leve) },
      hoje,
    );
    const limpo =
      simulacao.ajustes.every(({ tipo }) => tipo === 'pernaMudouDeDia') &&
      riscosDeReplanejar(simulacao.plano, hoje, anteriores).length <= conflitos;
    if (limpo) return sim(simulacao);
  }
  return nao('soNoLugarDeLeve');
}

function tirar(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  querEncaixar: boolean,
  hoje: DataISO,
): Resposta<Simulacao> {
  if (treino.situacao !== 'previsto' || treino.tipo === 'objetivo') return nao('treinoNaoMuda');
  if (querEncaixar) return encaixar(estado, plano, treino, hoje);
  // "Não fiz" sem mais nada mudar é marcação, e não mudança: ver `marcarNaoFeito`.
  if (treino.data < hoje) return nao('treinoNaoMuda');
  const semanas = plano.semanas.map((semana) => ({
    ...semana,
    treinos:
      semana.treinos?.map((atual) =>
        atual.id === treino.id ? { ...atual, situacao: 'naoFeito' as const } : atual,
      ) ?? null,
  }));
  return sim({
    plano: { ...plano, semanas },
    descricao: { tipo: 'tirar', treino: resumoDe(treino), data: treino.data },
    ajustes: [],
    naoFeito: treino.id,
  });
}

// --- Semana mais leve (RN-45) --------------------------------------------------------------------

function maisLeve(treino: Treino, respostas: Respostas): Treino {
  const fracao = REPLANEJAR.semanaMaisLeve;
  if (treino.etapa !== null) {
    // Na etapa 1 não há anterior: menos repetições (P-14).
    const [principal] = treino.blocos.filter(({ papel }) => papel !== 'caminhada');
    if (treino.etapa > 1) return mudarTreino(treino, montarCaminhada(treino.etapa - 1));
    if (principal!.vezes < ETAPAS[0]!.vezes) return treino;
    return mudarTreino(treino, montarCaminhada(1, paraBaixo(principal!.vezes * fracao)));
  }
  const distanciaKm = Math.min(
    treino.distanciaKm!,
    Math.max(CORRIDA_MINIMA_KM, kmParaBaixo(treino.distanciaKm! * fracao)),
  );
  const tipo = treino.tipo === 'longao' ? 'longao' : 'leve';
  if (distanciaKm === treino.distanciaKm && tipo === treino.tipo) return treino;
  return mudarTreino(treino, montarCorrida({ tipo, distanciaKm, volumeKm: 0 }, respostas));
}

function semanaMaisLeve(plano: Plano, hoje: DataISO): Resposta<Simulacao> {
  if (hoje < plano.respostas.inicio) return nao('antesDoInicio');
  const indice = indiceDaSemana(plano, hoje);
  const semana = plano.semanas[indice]!;
  if (semana.tipo === 'objetivo') return nao('semanaDoObjetivo');
  if (semana.maisLeve) return nao('semanaJaMaisLeve');
  const treinos = semana.treinos ?? [];
  const vale = (treino: Treino) => ehDeCorrida(treino) && podeMudar(treino, hoje);
  if (!treinos.some(vale)) return nao('semCorridaAteDomingo');

  const novos = treinos.map((treino) =>
    vale(treino) ? maisLeve(treino, plano.respostas) : treino,
  );
  if (novos.every((treino, i) => treino === treinos[i])) return nao('jaNoMinimo');
  const semanas = plano.semanas.map((atual, i) =>
    i === indice ? { ...atual, treinos: novos, maisLeve: true } : atual,
  );
  return sim({
    plano: { ...plano, semanas },
    descricao: { tipo: 'semanaMaisLeve', semana: semana.numero },
    ajustes: [],
    naoFeito: null,
  });
}

/** Por que "Semana mais leve" não vale agora, ou nulo. */
export function recusaDaSemanaMaisLeve(estado: Estado, hoje: DataISO): MotivoDeRecusa | null {
  const ativoAgora = planoAtivo(estado, hoje);
  if (!ativoAgora.ok) return ativoAgora.erro;
  const resposta = semanaMaisLeve(ativoAgora.valor, hoje);
  return resposta.ok ? null : resposta.erro;
}

// --- Data do objetivo (RN-46) --------------------------------------------------------------------

/** Primeira e última data para o objetivo de um plano em andamento. */
export function limitesParaMudarAData(
  { respostas }: Plano,
  hoje: DataISO,
): { min: DataISO; max: DataISO } {
  const { min, max } = limitesDaData(respostas.inicio);
  return { min: maiorData(min, somarDias(hoje, 1)), max };
}

/** A semana de hoje deixa de ter o objetivo: no dia dele fica uma corrida leve (P-15). */
function semOObjetivo(semana: Semana, respostas: Respostas): Semana {
  const treinos = (semana.treinos ?? []).map((treino) => {
    if (treino.tipo !== 'objetivo') return treino;
    const leve =
      semana.etapa === null
        ? montarCorrida({ tipo: 'leve', distanciaKm: semana.leveKm, volumeKm: 0 }, respostas)
        : montarCaminhada(semana.etapa);
    return mudarTreino(treino, leve);
  });
  const corridas = treinos.filter(ehDeCorrida);
  return {
    ...semana,
    fim: domingoDe(semana.inicio),
    tipo: 'polimento',
    treinos,
    volumeKm: somarKm(corridas.map(({ distanciaKm }) => distanciaKm)),
    replanejada: true,
  };
}

/**
 * O objetivo passa para a semana de hoje ou para os 3 dias depois dela: os dias que faltam viram
 * polimento, com a véspera livre (P-15).
 */
function comOObjetivoPerto(
  plano: Plano,
  indice: number,
  respostas: Respostas,
  hoje: DataISO,
  sufixo: string,
): Semana[] {
  const antes = plano.semanas.slice(0, indice);
  const semana = plano.semanas[indice]!;
  const [nova, ...seguintes] = estruturarAte(
    quadrosAte(semana.numero, semana.inicio, respostas.dataDoObjetivo!),
    pontoDepoisDe(antes, respostas),
    antes,
    respostas,
  );
  const fixos = (semana.treinos ?? []).filter((treino) => !podeFicarDeFora(treino, hoje));
  const desde = fixos.some(({ data }) => data === hoje) ? somarDias(hoje, 1) : hoje;
  const detalhada = detalharSemana(nova!, [...antes, nova!], respostas, plano.id, desde);
  const novos = detalhada.treinos!.map((treino) => ({ ...treino, id: `${treino.id}${sufixo}` }));
  return [
    ...antes,
    { ...detalhada, treinos: emOrdem([...fixos, ...novos]), replanejada: true },
    ...seguintes,
  ];
}

function podeFicarDeFora(treino: Treino, hoje: DataISO): boolean {
  return treino.data >= hoje && treino.situacao !== 'feito';
}

function mudarData(
  plano: Plano,
  data: DataISO,
  hoje: DataISO,
  sufixo: string,
): Resposta<Simulacao> {
  const atual = plano.respostas.dataDoObjetivo;
  if (atual === null || !dataValida(data)) return nao('dataInvalida');
  if (data === atual) return nao('nadaMudou');
  const { min, max } = limitesParaMudarAData(plano, hoje);
  if (data < min || data > max) return nao('dataInvalida');
  const doObjetivo = treinosDoPlano(plano).find(({ tipo }) => tipo === 'objetivo');
  if (doObjetivo?.situacao === 'feito') return nao('planoConcluido');

  const respostas: Respostas = {
    ...plano.respostas,
    dataDoObjetivo: data,
    dataSugerida: false,
  };
  const comecou = hoje >= respostas.inicio;
  const indice = comecou ? indiceDaSemana(plano, hoje) : 0;
  let semanas: Semana[];
  if (!comecou) semanas = estruturarPlano(respostas);
  else if (pertoDoObjetivo(domingoDe(hoje), data) || data <= domingoDe(hoje)) {
    semanas = comOObjetivoPerto(plano, indice, respostas, hoje, sufixo);
  } else {
    const deHoje = plano.semanas[indice]!;
    // A semana já estava arrumada para o objetivo antigo, e os dias dela ficam.
    const eraPerto = deHoje.tipo === 'objetivo' || pertoDoObjetivo(domingoDe(hoje), atual);
    const semana = deHoje.tipo === 'objetivo' ? semOObjetivo(deHoje, respostas) : deHoje;
    const mantida = eraPerto ? { ...semana, replanejada: true } : semana;
    const mantidas = [...plano.semanas.slice(0, indice), mantida];
    const ponto = pontoDepoisDe(mantidas, respostas);
    semanas = [...mantidas, ...continuarDe(mantidas, ponto, respostas, hoje)];
  }

  /** Os dias arrumados em volta do objetivo antigo, ou que ficam perto do novo, não servem. */
  const aproveitavel = ({ inicio, treinos }: Semana) => {
    const domingo = domingoDe(inicio);
    return pertoDoObjetivo(domingo, atual) || pertoDoObjetivo(domingo, data) ? null : treinos;
  };
  const mantidas = semanas.slice(0, indice + 1);
  const { etapas, longaoKm } = pontoDepoisDe(comecou ? mantidas : [], respostas);
  const prazo = riscoDePrazo(
    semanas.slice(indice),
    respostas,
    etapas.length > 0 ? 0 : longaoKm,
    semanas.length,
  );
  return sim({
    plano: garantirDetalhe(
      { ...plano, respostas, semanas, riscos: riscosDoPlano(respostas, prazo) },
      hoje,
      plano.semanas.map((semana) => ({ ...semana, treinos: aproveitavel(semana) })),
    ),
    descricao: { tipo: 'mudarData', de: atual, para: data },
    ajustes: [],
    naoFeito: null,
  });
}

// --- Plano novo (RN-46) --------------------------------------------------------------------------

/** Hoje, ou amanhã se algum treino de hoje já tem marcação. Antes do início, o próprio início. */
export function inicioDoPlanoNovo(estado: Estado, hoje: DataISO): DataISO {
  const { plano } = estado;
  if (plano && !planoConcluido(plano, hoje) && hoje < plano.respostas.inicio) {
    return plano.respostas.inicio;
  }
  const marcado = todosOsTreinos(estado).some(
    ({ data, situacao }) => data === hoje && situacao !== 'previsto',
  );
  return marcado ? somarDias(hoje, 1) : hoje;
}

function planoNovo(estado: Estado, novo: Plano, hoje: DataISO): Resposta<Simulacao> {
  const antigo = estado.plano!;
  const { respostas } = novo;
  const { inicio } = respostas;
  const comecou = hoje >= antigo.respostas.inicio;
  const vale = comecou ? inicio === inicioDoPlanoNovo(estado, hoje) : inicio >= hoje;
  if (!vale) return nao('dataInvalida');
  return sim({
    plano: comId(novo, idDoProximoPlano(estado)),
    descricao: {
      tipo: 'planoNovo',
      objetivo: respostas.objetivo,
      distanciaKm: respostas.distanciaKm,
      data: respostas.dataDoObjetivo,
      metaSegundos: respostas.metaSegundos,
    },
    ajustes: [],
    naoFeito: null,
    arquivado: arquivar(antigo, inicio),
  });
}

/**
 * As respostas do plano, prontas para editar em "Mudar o plano" ou num plano depois do concluído.
 * A corrida mais longa vem da maior marcada como feita nos últimos 28 dias; nos primeiros 28 dias
 * do plano, a informada no setup ainda vale.
 */
export function respostasParaMudar(estado: Estado, hoje: DataISO): RespostasParciais | null {
  const { plano } = estado;
  if (!plano) return null;
  const { respostas } = plano;
  const editaveis = paraEditar(respostas);
  if (hoje < respostas.inicio) return editaveis;

  const amanha = somarDias(hoje, 1);
  const treinos = todosOsTreinos(estado);
  const marcada = maiorCorrida(treinos, null, amanha, { comPendentes: false });
  const doSetup =
    diasEntre(respostas.inicio, hoje) < DIA_A_DIA.janelaDaMaiorCorrida
      ? Math.max(respostas.corridaMaisLongaKm ?? 0, respostas.historico?.maiorCorridaKm ?? 0)
      : 0;
  const maiorCorridaKm = Math.max(marcada, doSetup);
  const parou = diasSemCorrer(treinos, respostas.inicio, hoje, true) >= DIA_A_DIA.volta.recomecar;
  const novas: RespostasParciais = {
    ...editaveis,
    ...(respostas.nivel === 'naoPraticante' ? {} : { corridaMaisLongaKm: maiorCorridaKm }),
    inicio: inicioDoPlanoNovo(estado, hoje),
    historico: {
      maiorCorridaKm,
      etapa: parou ? null : etapaAtual(plano, amanha, { comPendentes: true }),
    },
  };
  if (!planoConcluido(plano, hoje)) return novas;
  // Depois do objetivo, início, data e meta são escolhas novas (RN-41).
  const doPlanoAntigo = [
    'inicio',
    'dataDoObjetivo',
    'dataSugerida',
    'metaSegundos',
    'metaSugerida',
  ];
  return Object.fromEntries(
    Object.entries(novas).filter(([campo]) => !doPlanoAntigo.includes(campo)),
  );
}

/**
 * O que a pessoa mudou em "Mudar o plano": nada, só a data do objetivo (o plano continua) ou outra
 * coisa (plano novo).
 */
export function classificarMudanca(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
): 'nada' | 'data' | 'plano' {
  const antes = respostasParaMudar(estado, hoje) ?? {};
  const semData = (r: RespostasParciais) => ({
    ...r,
    dataDoObjetivo: null,
    dataSugerida: null,
    metaSegundos: null,
    metaSugerida: null,
  });
  // A meta sugerida acompanha a data: sumir junto com ela não é resposta mudada (P-40).
  const metaCaiu = antes.metaSugerida === true && respostas.metaSegundos === undefined;
  if (!metaCaiu && antes.metaSegundos !== respostas.metaSegundos) return 'plano';
  if (!iguais(semData(antes), semData(respostas))) return 'plano';
  const completas = completarRespostas(respostas, hoje);
  const data = completas.ok ? completas.valor.dataDoObjetivo : (respostas.dataDoObjetivo ?? null);
  return data === (antes.dataDoObjetivo ?? null) ? 'nada' : 'data';
}

// --- Prever e aplicar ----------------------------------------------------------------------------

function simular(estado: Estado, pedido: Pedido, hoje: DataISO): Resposta<Simulacao> {
  const vigente = planoAtivo(estado, hoje);
  if (!vigente.ok) return vigente;
  const plano = vigente.valor;
  if (pedido.tipo === 'semanaMaisLeve') return semanaMaisLeve(plano, hoje);
  if (pedido.tipo === 'mudarData') {
    return mudarData(plano, pedido.data, hoje, `d${estado.revisao + 1}`);
  }
  if (pedido.tipo === 'planoNovo') return planoNovo(estado, pedido.plano, hoje);

  const treino = treinosDoPlano(plano).find(({ id }) => id === pedido.treinoId);
  // Treino de um plano anterior só se marca.
  if (!treino)
    return nao(acharTreino(estado, pedido.treinoId) ? 'treinoNaoMuda' : 'treinoNaoExiste');
  return pedido.tipo === 'mover'
    ? mover(estado, plano, treino, pedido.para, hoje)
    : tirar(estado, plano, treino, pedido.encaixar, hoje);
}

/** A última barreira: nada incoerente é mostrado nem guardado (RN-31). */
function conferir(estado: Estado, simulacao: Simulacao, hoje: DataISO): Resposta<Simulacao> {
  const { plano, arquivado, naoFeito } = simulacao;
  const antes = todosOsTreinos(estado);
  const depois = [...(arquivado ? treinosDoPlano(arquivado) : []), ...treinosDoPlano(plano)];
  const doPassado = [...estado.anteriores.flatMap(treinosDoPlano), ...depois];
  return incoerencias(plano, hoje).length > 0 || mexeNoPassado(antes, doPassado, naoFeito, hoje)
    ? nao('incoerente')
    : sim(simulacao);
}

function diferencaDe(estado: Estado, { plano, arquivado }: Simulacao) {
  const depois = [...(arquivado ? treinosDoPlano(arquivado) : []), ...treinosDoPlano(plano)];
  return comparar(treinosDoPlano(estado.plano!), depois);
}

function riscosNovos(estado: Estado, simulacao: Simulacao, hoje: DataISO): Risco[] {
  const { plano, descricao } = simulacao;
  if (descricao.tipo === 'planoNovo') return [...plano.riscos];
  const { anteriores } = estado;
  const antes = estado.plano!;
  const jaHavia = [...antes.riscos, ...riscosDeReplanejar(antes, hoje, anteriores)];
  const agora = [...plano.riscos, ...riscosDeReplanejar(plano, hoje, anteriores)];
  return agora.filter(
    (risco) => risco.codigo === 'RK-1' || !jaHavia.some((outro) => iguais(outro, risco)),
  );
}

function temRisco(riscos: readonly Risco[]): boolean {
  return riscos.some(({ codigo }) => codigo === 'RK-7');
}

/** Outro dia da mesma semana, sem risco e sem mexer em mais nada; o mais perto do escolhido. */
function diaMelhor(estado: Estado, treinoId: string, para: DataISO, hoje: DataISO): DataISO | null {
  const perto = diasDe(segundaDe(para), domingoDe(para))
    .filter((dia) => dia !== para)
    .sort((a, b) => Math.abs(diasEntre(a, para)) - Math.abs(diasEntre(b, para)));
  return (
    perto.find((dia) => {
      const outra = simular(estado, { tipo: 'mover', treinoId, para: dia }, hoje);
      return (
        outra.ok &&
        outra.valor.ajustes.length === 0 &&
        !temRisco(riscosNovos(estado, outra.valor, hoje))
      );
    }) ?? null
  );
}

/** O antes e o depois de um pedido (RN-42.2). Não muda o estado. */
export function prever(estado: Estado, pedido: Pedido, { hoje }: Contexto): Resposta<Previa> {
  const simulada = simular(estado, pedido, hoje);
  const conferida = simulada.ok ? conferir(estado, simulada.valor, hoje) : simulada;
  if (!conferida.ok) return conferida;
  const simulacao = conferida.valor;
  const { dias, treinos } = diferencaDe(estado, simulacao);
  const riscos = riscosNovos(estado, simulacao, hoje);
  const proprios =
    pedido.tipo === 'mover' || pedido.tipo === 'tirar'
      ? new Set([pedido.treinoId, ...idsDoMovido(simulacao, pedido.treinoId)])
      : null;
  return sim({
    pedido,
    hoje,
    revisao: estado.revisao,
    descricao: simulacao.descricao,
    ajustes: simulacao.ajustes,
    dias,
    plano: medidas(estado.plano!, simulacao),
    riscos,
    diaMelhor:
      pedido.tipo === 'mover' && temRisco(riscos)
        ? diaMelhor(estado, pedido.treinoId, pedido.para, hoje)
        : null,
    soOProprioTreino: proprios !== null && treinos.every((id) => proprios.has(id)),
  });
}

/** O pendente refeito tem outro id no dia novo. */
function idsDoMovido({ plano }: Simulacao, treinoId: string): string[] {
  return treinosDoPlano(plano)
    .map(({ id }) => id)
    .filter((id) => id.startsWith(treinoId) && /^r+$/.test(id.slice(treinoId.length)));
}

function medidas(antes: Plano, { plano, descricao }: Simulacao): Mudanca['plano'] {
  return descricao.tipo === 'mudarData' || descricao.tipo === 'planoNovo'
    ? { antes: medidaDoPlano(antes), depois: medidaDoPlano(plano) }
    : null;
}

/**
 * Guarda a mudança mostrada na prévia. Se o dia virou ou o plano mudou desde então, recusa: a tela
 * prevê de novo e mostra outra vez.
 */
export function aplicar(estado: Estado, previa: Previa, contexto: Contexto): Resposta<Estado> {
  const { hoje, agora } = contexto;
  if (previa.hoje !== hoje || previa.revisao !== estado.revisao) return nao('previaVencida');
  const simulada = simular(estado, previa.pedido, hoje);
  const conferida = simulada.ok ? conferir(estado, simulada.valor, hoje) : simulada;
  if (!conferida.ok) return conferida;
  const { plano, descricao, ajustes, naoFeito, arquivado } = conferida.valor;

  const { dias, treinos } = diferencaDe(estado, conferida.valor);
  const id = `m${estado.revisao + 1}`;
  const ehPlanoNovo = descricao.tipo === 'planoNovo';
  const primeiroMexido = dias.find(({ data }) => data >= hoje)?.data;
  const mudanca: Mudanca = {
    id,
    quando: agora,
    data: hoje,
    automatica: false,
    descricao,
    ajustes,
    dias,
    plano: medidas(estado.plano!, conferida.valor),
    primeiroDia: ehPlanoNovo
      ? plano.respostas.inicio
      : (primeiroMexido ?? primeiraSemanaDiferente(estado.plano!, plano)),
    treinos: treinos.filter((treinoId) => treinoId !== naoFeito),
    naoFeito,
    desfeitaEm: null,
  };
  const novo = comMudanca(estado, {
    plano,
    anteriores: arquivado ? [...estado.anteriores, arquivado] : estado.anteriores,
    mudancas: [mudanca, ...estado.mudancas],
    retorno: pontoDeRetorno(id, estado, ehPlanoNovo ? (arquivado ?? null) : plano),
    emCurso: ehPlanoNovo ? null : estado.emCurso,
  });
  return sim(ehPlanoNovo ? abrirODia(novo, contexto) : comMedidaDeHoje(novo, hoje));
}

/** Data nova que só muda semanas sem detalhe: vale desfazer até a primeira delas começar. */
function primeiraSemanaDiferente(antes: Plano, depois: Plano): DataISO {
  const i = antes.semanas.findIndex((semana, n) => !iguais(semana, depois.semanas[n]));
  const semana =
    i < 0 ? depois.semanas[antes.semanas.length] : (depois.semanas[i] ?? antes.semanas[i]);
  return semana!.inicio;
}

// --- Lista de dias (RN-44) -----------------------------------------------------------------------

const ACAO: Readonly<Partial<Record<Descricao['tipo'], OpcaoDeDia['acao']>>> = {
  mover: 'livre',
  trocar: 'troca',
  encaixar: 'noLugarDe',
};

function noDiaDe({ situacao, ...treino }: Treino): TreinoNoDia {
  return { ...resumoDe(treino), situacao };
}

/** Os dias de "Fazer em outro dia", com o que acontece em cada um. Vazio se o treino não muda. */
export function opcoesDeDia(estado: Estado, treinoId: string, { hoje }: Contexto): OpcaoDeDia[] {
  const vigente = planoAtivo(estado, hoje);
  if (!vigente.ok) return [];
  const plano = vigente.valor;
  const treinos = treinosDoPlano(plano);
  const treino = treinos.find(({ id }) => id === treinoId);
  if (!treino || treino.situacao !== 'previsto' || treino.tipo === 'objetivo') return [];

  const detalhadas = plano.semanas.filter((semana) => semana.treinos !== null);
  const ultimo = menorData(
    somarDias(treino.data, REPLANEJAR.diasParaMover),
    domingoDe(detalhadas.at(-1)!.inicio),
  );
  return diasDe(maiorData(hoje, plano.respostas.inicio), ultimo)
    .filter((data) => data !== treino.data)
    .map((data): OpcaoDeDia => {
      const resposta = simular(estado, { tipo: 'mover', treinoId, para: data }, hoje);
      const conferida = resposta.ok ? conferir(estado, resposta.valor, hoje) : resposta;
      const comum = {
        data,
        semanaQueVem: segundaDe(data) > segundaDe(hoje),
        noDia: treinos.filter((outro) => outro.data === data && ativo(outro)).map(noDiaDe),
      };
      if (!conferida.ok) {
        return {
          ...comum,
          acao: 'indisponivel',
          com: null,
          recusa: conferida.erro,
          mexeEmOutros: false,
          riscos: [],
        };
      }
      const { descricao, ajustes } = conferida.valor;
      return {
        ...comum,
        acao: ACAO[descricao.tipo]!,
        com:
          descricao.tipo === 'trocar'
            ? descricao.com
            : descricao.tipo === 'encaixar'
              ? descricao.noLugarDe
              : null,
        recusa: null,
        mexeEmOutros: ajustes.length > 0,
        riscos: riscosNovos(estado, conferida.valor, hoje).filter(
          ({ codigo }) => codigo === 'RK-7',
        ),
      };
    });
}
