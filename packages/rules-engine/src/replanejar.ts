// Replanejar em dois tempos (RN-42 a RN-46, ADR 0245): `prever` mostra o antes e o depois, e
// `aplicar` refaz a mesma conta e guarda. Nada muda no meio.
import { ehDePerna } from './alocacao';
import { comBlocosDeAgora, semZona } from './atualizacao';
import { montarCaminhada, montarCorrida } from './blocos';
import { incoerencias, mexeNoPassado, novasIncoerencias } from './coerencia';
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
import { estruturarAte, estruturarPlano, pontoDepoisDe, type Ponto } from './estrutura';
import { abrirODia, comMedidaDeHoje, comMudanca, idDoProximoPlano, planoConcluido } from './estado';
import { kmParaBaixo, paraBaixo, somarKm } from './numeros';
import { CORRIDA_MINIMA_KM, DIA_A_DIA, ETAPAS, REPLANEJAR, SEMANA } from './parametros';
import { arquivar, comId, medidaDoPlano } from './plano';
import { etapasAPartirDe, leveDoLongao, pontoDePartida } from './partida';
import { diasDeRecuperacao, emRecuperacao } from './recuperacao';
import { pontoDeRetorno } from './retorno';
import { riscoDePrazo, riscosDoPlano } from './riscos';
import { comPacesNovos, metaEscolhida, mudaOPico, respostasComRitmo } from './ritmo';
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
import {
  continuarDe,
  deRetomada,
  diasSemCorrer,
  etapaAtual,
  faixaDaPausa,
  garantirDetalhe,
  jaCorreSeguido,
  limiteDaVolta,
  maiorCorrida,
  medirHoje,
  naEtapa,
  semanasDentroDosLimites,
  type Faixa,
} from './virada';
import type {
  Ajuste,
  Contexto,
  DataISO,
  Descricao,
  Estado,
  Historico,
  MotivoDeRecusa,
  Mudanca,
  OpcaoDeDia,
  Pedido,
  PedidoDeRitmo,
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

/**
 * Nenhuma mudança devolve o que a pausa ou a recuperação tiraram (RN-40 e RN-41): a semana de volta
 * não recebe treino mais puxado que o dela. Mudar de dia o que já está previsto nela, pode.
 */
function semanaNaoRecebe(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  para: DataISO,
  hoje: DataISO,
): boolean {
  const mesmaSemana = segundaDe(treino.data) === segundaDe(para);
  if (!ehDeCorrida(treino) || (mesmaSemana && !ehPendente(treino, hoje))) return false;
  const destino = plano.semanas[indiceDaSemana(plano, para)]!;
  const forte = ehQualidade(treino.tipo);
  if (emRecuperacao(destino.inicio, plano.respostas)) return forte || treino.tipo === 'longao';
  const maisDificil = treino.etapa !== null && treino.etapa > (destino.etapa ?? ETAPAS.length);
  const maisLonga = treino.etapa === null && treino.distanciaKm! > DIA_A_DIA.leveDaRetomadaKm;
  if (destino.retomada) return forte || maisDificil || maisLonga;
  if (segundaDe(para) !== segundaDe(hoje)) return false;

  const { pausa, medida } = medirHoje(plano, todosOsTreinos(estado), estado.emCurso, hoje);
  if (pausa.faixa === 0) return false;
  const longaoDemais = treino.tipo === 'longao' && treino.distanciaKm! > limiteDaVolta(medida);
  return forte || longaoDemais || (pausa.faixa > 1 && maisDificil);
}

/**
 * Uma cópia do pendente em outro dia, com os blocos e o pace de hoje. O original fica não feito no
 * dia dele.
 */
function refazer(
  treino: Treino,
  para: DataISO,
  usados: readonly Treino[],
  respostas: Respostas,
): Treino {
  const ids = new Set(usados.map(({ id }) => id));
  let id = `${treino.id}r`;
  while (ids.has(id)) id += 'r';
  return {
    ...comBlocosDeAgora(treino, respostas),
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
  { respostas, semanas }: Plano,
  hoje: DataISO,
  { sai, troca }: { sai?: Treino; troca?: Treino } = {},
): Movimento {
  const treinos = treinosDoPlano({ semanas });
  const pendente = ehPendente(treino, hoje);
  const movido = pendente
    ? refazer(treino, para, treinos, respostas)
    : mudarTreino(semZona(treino) ? comBlocosDeAgora(treino, respostas) : treino, { data: para });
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
  if (semanaNaoRecebe(estado, plano, treino, para, hoje)) return nao('semanaDeVolta');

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
        levar(treino, para, plano, hoje),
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
        levar(treino, para, plano, hoje, { sai: corrida }),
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
      levar(treino, para, plano, hoje, { troca: corrida }),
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
  if (semanaNaoRecebe(estado, plano, treino, treino.data, hoje)) return nao('semanaDeVolta');
  const { anteriores } = estado;
  const conflitos = riscosDeReplanejar(plano, hoje, anteriores).length;
  for (const leve of leves) {
    const { data: de } = treino;
    const { data: para } = leve;
    const simulacao = acomodar(
      estado,
      plano,
      levar(treino, para, plano, hoje, { sai: leve }),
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

/**
 * A etapa mais alta com menos minutos correndo e que não dura mais no total. Nem sempre é a
 * anterior: a 6 corre tanto quanto a 7 e dura mais. Nula na primeira.
 */
function etapaMaisLeve(etapa: number): number | null {
  const correndoMin = (e: number) => ETAPAS[e - 1]!.vezes * ETAPAS[e - 1]!.correMin;
  const totalMin = (e: number) => montarCaminhada(e).duracaoMin!;
  for (let menor = etapa - 1; menor >= 1; menor--) {
    if (correndoMin(menor) < correndoMin(etapa) && totalMin(menor) <= totalMin(etapa)) return menor;
  }
  return null;
}

function maisLeve(treino: Treino, respostas: Respostas): Treino {
  const fracao = REPLANEJAR.semanaMaisLeve;
  if (treino.etapa !== null) {
    const menor = etapaMaisLeve(treino.etapa);
    if (menor !== null) return mudarTreino(treino, montarCaminhada(menor));
    // Na etapa 1 não há mais leve: menos repetições (P-14).
    const [principal] = treino.blocos.filter(({ papel }) => papel !== 'caminhada');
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
 * polimento, com a véspera livre (P-15). O que a pausa tirou continua fora (RN-40).
 */
function comOObjetivoPerto(
  estado: Estado,
  plano: Plano,
  indice: number,
  respostas: Respostas,
  hoje: DataISO,
): Semana[] {
  const antes = plano.semanas.slice(0, indice);
  const semana = plano.semanas[indice]!;
  const [nova, ...seguintes] = estruturarAte(
    quadrosAte(semana.numero, semana.inicio, respostas.dataDoObjetivo!),
    pontoDepoisDe(antes, respostas),
    antes,
    respostas,
  ).map((refeita) => {
    const naDela = naEtapa(refeita, semana.etapa, respostas);
    return semana.retomada ? deRetomada(naDela, respostas) : naDela;
  });
  const daSemana = semana.treinos ?? [];
  const fixos = daSemana.filter((treino) => !podeFicarDeFora(treino, hoje));
  const desde = fixos.some(({ data }) => data === hoje) ? somarDias(hoje, 1) : hoje;
  const detalhada = detalharSemana(nova!, [...antes, nova!], respostas, plano.id, desde);
  const novos = detalhada.treinos!.map((treino) => ({
    ...treino,
    id: `${treino.id}d${estado.revisao + 1}`,
  }));
  const refeito = {
    ...plano,
    respostas,
    semanas: [
      ...antes,
      { ...detalhada, treinos: emOrdem([...fixos, ...novos]), replanejada: true },
      ...seguintes,
    ],
  };
  const medicao = medirHoje(refeito, todosOsTreinos(estado), estado.emCurso, hoje);
  const semanas = [...semanasDentroDosLimites(medicao)];
  /** Quem não muda continua sendo o mesmo treino, e o que mudou é novo: não tem um "antes". */
  const identificar = (treino: Treino): Treino => {
    if (!novos.some(({ id }) => id === treino.id)) return treino;
    const essencia = (outro: Treino) => ({ ...outro, id: '', antes: null });
    const mesmo = daSemana.find(
      (atual) => podeFicarDeFora(atual, hoje) && iguais(essencia(atual), essencia(treino)),
    );
    return mesmo ?? { ...treino, antes: null };
  };
  semanas[indice] = {
    ...semanas[indice]!,
    treinos: semanas[indice]!.treinos!.map(identificar),
  };
  return semanas;
}

function podeFicarDeFora(treino: Treino, hoje: DataISO): boolean {
  return treino.data >= hoje && treino.situacao !== 'feito';
}

/**
 * De onde o plano continua com a data nova. A carga não recomeça acima da que a virada ou a pausa
 * deixou para as semanas que vêm (RN-39 e RN-40).
 */
function pontoDeContinuar(
  estado: Estado,
  plano: Plano,
  mantidas: readonly Semana[],
  respostas: Respostas,
  hoje: DataISO,
): Ponto {
  const ponto = pontoDepoisDe(mantidas, respostas);
  const { nivel, corridasPorSemana } = respostas;
  const proxima = plano.semanas.slice(mantidas.length).find(({ tipo }) => tipo === 'carga');
  if (ponto.etapas.length > 0) {
    const voltou =
      mantidas.at(-1)!.tipo === 'recuperacao' && (proxima?.etapa ?? Infinity) < ponto.etapas[0]!;
    return voltou
      ? { ...ponto, etapas: etapasAPartirDe(proxima!.etapa!, corridasPorSemana) }
      : ponto;
  }
  if (proxima?.longaoKm != null) {
    return proxima.longaoKm < ponto.longaoKm
      ? { ...ponto, longaoKm: proxima.longaoKm, leveKm: proxima.leveKm, comecaNele: true }
      : ponto;
  }
  // Do polimento em diante não há carga para comparar: vale o limite da pausa.
  const { medida } = medirHoje(plano, todosOsTreinos(estado), estado.emCurso, hoje);
  const limite = limiteDaVolta(medida);
  return limite < ponto.longaoKm
    ? { ...ponto, longaoKm: limite, leveKm: leveDoLongao(limite, nivel, null) }
    : ponto;
}

function mudarData(
  estado: Estado,
  plano: Plano,
  data: DataISO,
  hoje: DataISO,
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
  return sim({
    plano: refazerSemanas(estado, plano, respostas, hoje),
    descricao: { tipo: 'mudarData', de: atual, para: data },
    ajustes: [],
    naoFeito: null,
  });
}

/**
 * O plano com outra data, ou com outro pico na mesma data: a semana de hoje fica, e as seguintes
 * continuam dela até o objetivo (RN-46 e RN-68).
 */
function refazerSemanas(estado: Estado, plano: Plano, respostas: Respostas, hoje: DataISO): Plano {
  const atual = plano.respostas.dataDoObjetivo!;
  const data = respostas.dataDoObjetivo!;
  const comecou = hoje >= respostas.inicio;
  const indice = comecou ? indiceDaSemana(plano, hoje) : 0;
  let semanas: Semana[];
  if (!comecou) semanas = estruturarPlano(respostas);
  else if (pertoDoObjetivo(domingoDe(hoje), data) || data <= domingoDe(hoje)) {
    semanas = comOObjetivoPerto(estado, plano, indice, respostas, hoje);
  } else {
    const deHoje = plano.semanas[indice]!;
    // A semana já estava arrumada para o objetivo antigo, e os dias dela ficam.
    const eraPerto = deHoje.tipo === 'objetivo' || pertoDoObjetivo(domingoDe(hoje), atual);
    const semana = deHoje.tipo === 'objetivo' ? semOObjetivo(deHoje, respostas) : deHoje;
    const mantida = eraPerto ? { ...semana, replanejada: true } : semana;
    const mantidas = [...plano.semanas.slice(0, indice), mantida];
    const ponto = pontoDeContinuar(estado, plano, mantidas, respostas, hoje);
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
  return garantirDetalhe(
    { ...plano, respostas, semanas, riscos: riscosDoPlano(respostas, prazo) },
    hoje,
    plano.semanas.map((semana) => ({ ...semana, treinos: aproveitavel(semana) })),
  );
}

// --- Tempo recente e meta (RN-68) ----------------------------------------------------------------

function mudarRitmo(
  estado: Estado,
  plano: Plano,
  pedido: PedidoDeRitmo,
  hoje: DataISO,
): Resposta<Simulacao> {
  const { respostas: antes } = plano;
  if (pedido.data !== undefined && !dataValida(pedido.data)) return nao('dataInvalida');
  const respostas = respostasComRitmo(antes, pedido, inicioDoPlanoNovo(estado, hoje));
  if (!respostas) return nao('tempoInvalido');

  const { tempoRecente, metaSegundos } = respostas;
  const mudouOTempo = !iguais(antes.tempoRecente, tempoRecente);
  // A pessoa trocou a meta, digitando ou voltando à sugestão. A sugerida que mudou só porque o tempo é
  // outro não entra: a frase do tempo já diz o que houve.
  const pediuOutra =
    typeof pedido.meta === 'number' || (pedido.meta === 'sugerida' && metaEscolhida(antes));
  // Sem tempo recente não há meta, nem a escolhida à mão.
  const trocouAMeta = pediuOutra && metaSegundos !== null && metaSegundos !== antes.metaSegundos;
  const dataNova = pedido.data === antes.dataDoObjetivo ? undefined : pedido.data;
  if (!dataNova && iguais(antes, respostas)) return nao('nadaMudou');

  const descricao: Descricao = {
    tipo: 'mudarRitmo',
    tempo: mudouOTempo ? { de: antes.tempoRecente, para: tempoRecente } : null,
    meta: trocouAMeta ? { de: antes.metaSegundos, para: metaSegundos } : null,
    data: dataNova ? { de: antes.dataDoObjetivo!, para: dataNova } : null,
  };
  const comPaces = comPacesNovos(plano, respostas, hoje);
  const agora = { ...estado, plano: comPaces };
  if (dataNova) {
    const outra = mudarData(agora, comPaces, dataNova, hoje);
    return outra.ok ? sim({ ...outra.valor, descricao }) : outra;
  }
  // Sem longão por vir, não há pico para mudar.
  const temLongoes = plano.semanas.some(
    ({ tipo, etapa, inicio }) => tipo === 'carga' && etapa === null && inicio > hoje,
  );
  const prazo = plano.riscos.find(({ codigo }) => codigo === 'RK-1') ?? null;
  return sim({
    plano:
      temLongoes && mudaOPico(antes, respostas)
        ? refazerSemanas(agora, comPaces, respostas, hoje)
        : { ...comPaces, riscos: riscosDoPlano(respostas, prazo) },
    descricao,
    ajustes: [],
    naoFeito: null,
  });
}

/**
 * O maior longão da prévia é outro por causa do ritmo? Com a data nova junto, só se ele seria diferente
 * do que a data, com o tempo antigo, já daria (P-242).
 */
export function ritmoMudaOLongao(
  estado: Estado,
  { descricao, plano, hoje }: Pick<Previa, 'descricao' | 'plano' | 'hoje'>,
): boolean {
  if (descricao.tipo !== 'mudarRitmo' || !descricao.tempo || !plano) return false;
  const { antes, depois } = plano;
  if (antes.maiorLongaoKm === depois.maiorLongaoKm) return false;
  if (!descricao.data) return true;
  const soAData = simular(estado, { tipo: 'mudarData', data: descricao.data.para }, hoje);
  return !soAData.ok || medidaDoPlano(soAData.valor.plano).maiorLongaoKm !== depois.maiorLongaoKm;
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

/** RN-40 num plano novo: 70% de 14 a 27 dias sem correr, e nada a partir de 28. */
function depoisDaPausa(maiorKm: number, faixa: Faixa): number {
  if (faixa === 3) return 0;
  return faixa === 2 ? kmParaBaixo(maiorKm * DIA_A_DIA.longaoDaVolta) : maiorKm;
}

/** O objetivo de que a pessoa ainda pode estar se recuperando (RN-41). */
function objetivoRecente(treinos: readonly Treino[], hoje: DataISO): Historico['objetivo'] {
  return treinos
    .filter(
      ({ tipo, data, situacao }) =>
        tipo === 'objetivo' &&
        situacao !== 'naoFeito' &&
        // Sem resposta, só depois que o dia passa.
        (data < hoje || (data === hoje && situacao === 'feito')),
    )
    .map(({ data, distanciaKm }) => ({ data, distanciaKm: distanciaKm! }))
    .filter(({ data, distanciaKm }) => diasEntre(data, hoje) <= diasDeRecuperacao(distanciaKm))
    .sort((a, b) => fimDaRecuperacao(a).localeCompare(fimDaRecuperacao(b)))
    .at(-1);
}

function fimDaRecuperacao({ data, distanciaKm }: NonNullable<Historico['objetivo']>): DataISO {
  return somarDias(data, diasDeRecuperacao(distanciaKm));
}

/** A maior corrida marcada que ainda estará nos 28 dias quando os longões voltarem (RN-15). */
function maiorNaVolta(
  treinos: readonly Treino[],
  objetivo: NonNullable<Historico['objetivo']>,
): number {
  const volta = somarDias(domingoDe(fimDaRecuperacao(objetivo)), 1);
  return maiorCorrida(treinos, null, volta, { comPendentes: false });
}

/** Dias desde a última corrida marcada em qualquer plano. */
function diasSemMarcar(treinos: readonly Treino[], hoje: DataISO): number {
  const ultima = treinos.findLast(
    (treino) => treino.situacao === 'feito' && ehDeCorrida(treino) && treino.data <= hoje,
  );
  return ultima ? diasEntre(ultima.data, hoje) : Infinity;
}

interface Conhecido {
  readonly historico: Historico;
  /** A corrida mais longa que vem preenchida. */
  readonly corridaKm: number;
}

/** O que o app sabe da pessoa para o plano que vem (RN-15, RN-40, RN-41 e RN-46). */
function oQueOPlanoSabe(estado: Estado, { respostas, ...plano }: Plano, hoje: DataISO): Conhecido {
  const amanha = somarDias(hoje, 1);
  const treinos = todosOsTreinos(estado);
  const faixa = faixaDaPausa(diasSemCorrer(treinos, respostas.inicio, hoje, true));
  // O plano novo zera a pausa, mas a corrida marcada continua antiga: conta desde ela.
  const dias = diasSemMarcar(treinos, hoje);
  const maiorCorridaKm = maiorCorrida(treinos, null, amanha, { comPendentes: false });
  const daMarcada = depoisDaPausa(maiorCorridaKm, faixaDaPausa(dias));

  const informada = respostas.corridaMaisLongaKm ?? 0;
  const { etapa: partiuDaEtapa, longaoKm } = pontoDePartida(respostas);
  const aindaVale = diasEntre(respostas.inicio, hoje) < DIA_A_DIA.janelaDaMaiorCorrida;
  // Depois de uma pausa, a base é o que o plano usou, e não o que passava do teto.
  const base = faixa > 1 ? Math.min(informada, longaoKm) : informada;
  const doSetup = aindaVale ? depoisDaPausa(base, faixa) : 0;

  const etapa =
    etapaAtual({ respostas, ...plano }, amanha, { comPendentes: faixa < 2 }) ??
    // Quem já passou por todas não volta à primeira.
    respostas.historico?.etapa ??
    null;
  const emEtapas = partiuDaEtapa !== null && !jaCorreSeguido({ respostas, ...plano }, amanha);
  const nova = faixa === 2 && emEtapas ? Math.max(1, etapa! - 1) : etapa;

  const pausou = faixaDaPausa(dias) === 2 && (emEtapas || daMarcada >= doSetup);
  const objetivo = objetivoRecente(treinos, hoje);
  return {
    corridaKm: Math.max(daMarcada, doSetup),
    historico: {
      maiorCorridaKm,
      ...(pausou
        ? { pausa: { dias, km: emEtapas ? null : daMarcada, voltouEtapa: nova !== etapa } }
        : {}),
      ...(objetivo ? { objetivo, maiorNaVoltaKm: maiorNaVolta(treinos, objetivo) } : {}),
      etapa: faixa === 3 ? null : nova,
    },
  };
}

/**
 * As respostas do plano, prontas para editar em "Mudar o plano" ou num plano depois do concluído.
 * A corrida mais longa vem da maior marcada como feita nos últimos 28 dias; nos primeiros 28 dias
 * do plano, a informada no setup ainda vale. Depois de 14 dias sem correr, 70% dela (RN-40).
 */
export function respostasParaMudar(estado: Estado, hoje: DataISO): RespostasParciais | null {
  const { plano } = estado;
  if (!plano) return null;
  const { respostas } = plano;
  const editaveis = paraEditar(respostas);
  if (hoje < respostas.inicio) return editaveis;

  const { historico, corridaKm } = oQueOPlanoSabe(estado, plano, hoje);
  const novas: RespostasParciais = {
    ...editaveis,
    ...(respostas.nivel === 'naoPraticante' ? {} : { corridaMaisLongaKm: corridaKm }),
    inicio: inicioDoPlanoNovo(estado, hoje),
    historico,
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
 * O que a pessoa mudou em "Mudar o plano": nada; só a data do objetivo; o tempo recente ou a meta, com
 * ou sem a data; ou outra coisa. Só a última faz um plano novo (RN-46 e RN-68).
 */
export function classificarMudanca(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
): 'nada' | 'data' | 'ritmo' | 'plano' {
  const antes = respostasParaMudar(estado, hoje) ?? {};
  const asOutras = (r: RespostasParciais) => ({
    ...r,
    dataDoObjetivo: null,
    dataSugerida: null,
    tempoRecente: null,
    metaSegundos: null,
    metaSugerida: null,
  });
  if (!iguais(asOutras(antes), asOutras(respostas))) return 'plano';
  // A meta sugerida acompanha a data: sumir junto com ela não é resposta mudada (P-40).
  const metaCaiu = antes.metaSugerida === true && respostas.metaSegundos === undefined;
  const mudouAMeta = !metaCaiu && antes.metaSegundos !== respostas.metaSegundos;
  if (mudouAMeta || !iguais(antes.tempoRecente, respostas.tempoRecente)) return 'ritmo';
  const completas = completarRespostas(respostas, hoje);
  const data = completas.ok ? completas.valor.dataDoObjetivo : (respostas.dataDoObjetivo ?? null);
  return data === (antes.dataDoObjetivo ?? null) ? 'nada' : 'data';
}

/** O pedido para as respostas editadas, quando `classificarMudanca` diz `ritmo`. */
export function pedidoDeRitmo(respostas: RespostasParciais): PedidoDeRitmo {
  const { tempoRecente, metaSegundos, metaSugerida, dataDoObjetivo } = respostas;
  // A sugerida que ficou nas respostas é a do plano: pedir outra a trocaria só porque o tempo passou.
  const meta =
    metaSegundos === undefined ? 'sugerida' : metaSugerida === true ? undefined : metaSegundos;
  return {
    tipo: 'mudarRitmo',
    tempoRecente: tempoRecente ?? null,
    ...(meta === undefined ? {} : { meta }),
    ...(dataDoObjetivo === undefined ? {} : { data: dataDoObjetivo }),
  };
}

// --- Prever e aplicar ----------------------------------------------------------------------------

function simular(estado: Estado, pedido: Pedido, hoje: DataISO): Resposta<Simulacao> {
  const vigente = planoAtivo(estado, hoje);
  if (!vigente.ok) return vigente;
  const plano = vigente.valor;
  if (pedido.tipo === 'semanaMaisLeve') return semanaMaisLeve(plano, hoje);
  if (pedido.tipo === 'mudarData') return mudarData(estado, plano, pedido.data, hoje);
  if (pedido.tipo === 'mudarRitmo') return mudarRitmo(estado, plano, pedido, hoje);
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
  const { plano, arquivado, naoFeito, descricao } = simulacao;
  const antes = todosOsTreinos(estado);
  const depois = [...(arquivado ? treinosDoPlano(arquivado) : []), ...treinosDoPlano(plano)];
  const doPassado = [...estado.anteriores.flatMap(treinosDoPlano), ...depois];
  const falhas =
    descricao.tipo === 'planoNovo'
      ? incoerencias(plano, hoje)
      : novasIncoerencias(estado.plano!, plano, hoje);
  return falhas.length > 0 || mexeNoPassado(antes, doPassado, naoFeito, hoje)
    ? nao('incoerente')
    : sim(simulacao);
}

function diferencaDe(estado: Estado, { plano, arquivado, descricao }: Simulacao) {
  const depois = [...(arquivado ? treinosDoPlano(arquivado) : []), ...treinosDoPlano(plano)];
  const continua = descricao.tipo === 'mudarData' || descricao.tipo === 'mudarRitmo';
  return comparar(treinosDoPlano(estado.plano!), depois, {
    refeito: continua || descricao.tipo === 'planoNovo',
    // Dia que só mudou de pace não é dia que muda (RN-68).
    semEstimativa: continua,
  });
}

function riscosNovos(estado: Estado, simulacao: Simulacao, hoje: DataISO): Risco[] {
  const { plano, descricao } = simulacao;
  if (descricao.tipo === 'planoNovo') return [...plano.riscos];
  const { anteriores } = estado;
  const antes = estado.plano!;
  const jaHavia = [...antes.riscos, ...riscosDeReplanejar(antes, hoje, anteriores)];
  const agora = [...plano.riscos, ...riscosDeReplanejar(plano, hoje, anteriores)];
  return agora.filter(
    (risco) =>
      (risco.codigo === 'RK-1' && descricao.tipo !== 'mudarRitmo') ||
      !jaHavia.some((outro) => iguais(outro, risco)),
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

/** Num plano novo, os dois lados contam do começo dele: a mesma data dá o mesmo número (P-99). */
function medidas(antes: Plano, { plano, descricao }: Simulacao): Mudanca['plano'] {
  if (descricao.tipo === 'mudarData' || descricao.tipo === 'mudarRitmo') {
    return { antes: medidaDoPlano(antes), depois: medidaDoPlano(plano) };
  }
  return descricao.tipo === 'planoNovo'
    ? {
        antes: medidaDoPlano(antes, plano.respostas.inicio),
        depois: medidaDoPlano(plano),
      }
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

  const { dias, datas, treinos } = diferencaDe(estado, conferida.valor);
  const id = `m${estado.revisao + 1}`;
  const ehPlanoNovo = descricao.tipo === 'planoNovo';
  const primeiroMexido = datas.find((data) => data >= hoje);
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
      : (primeiroMexido ?? maiorData(hoje, primeiraSemanaMexida(estado.plano!, plano))),
    treinos: treinos.filter((treinoId) => treinoId !== naoFeito),
    naoFeito,
    desfeitaEm: null,
  };
  const novo = comMudanca(estado, {
    plano,
    anteriores: arquivado ? [...estado.anteriores, arquivado] : estado.anteriores,
    mudancas: [mudanca, ...estado.mudancas],
    retorno: pontoDeRetorno(
      id,
      estado,
      ehPlanoNovo ? (arquivado ?? null) : plano,
      // Os treinos que uma semana ganhar depois já saem com o pace novo: desfazer precisa dela como era.
      descricao.tipo === 'mudarRitmo' ? indiceDaSemana(plano, hoje) : undefined,
    ),
    emCurso: ehPlanoNovo ? null : estado.emCurso,
  });
  return sim(ehPlanoNovo ? abrirODia(novo, contexto) : comMedidaDeHoje(novo, hoje));
}

/**
 * Mudança que só alcança semanas sem detalhe: vale desfazer até a primeira delas começar. Com só o
 * tempo recente mudado (corrida e caminhada), até a véspera da primeira que ainda vai ter treinos.
 */
function primeiraSemanaMexida(antes: Plano, depois: Plano): DataISO {
  const i = antes.semanas.findIndex((semana, n) => !iguais(semana, depois.semanas[n]));
  if (i < 0 && antes.semanas.length === depois.semanas.length) {
    const semDetalhe = depois.semanas.find(({ treinos }) => treinos === null);
    return somarDias(semDetalhe?.inicio ?? depois.semanas.at(-1)!.fim, -1);
  }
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
