// "Mudar o plano" (RN-46 e RN-78 a RN-81): as respostas que o app já sabe, o que cada troca faz com as
// outras e se o plano continua ou recomeça. Nada aqui muda o estado: quem muda é replanejar.ts.
import { comentados } from './comentarios';
import { diasEntre, maiorData, somarDias } from './datas';
import { planoConcluido } from './estado';
import { kmParaBaixo } from './numeros';
import { DIA_A_DIA } from './parametros';
import { parteDeLeveSemTeto, pontoDePartida } from './partida';
import { diasDeRecuperacao, objetivoLongoRecente, segundaDaVolta } from './recuperacao';
import { respostasComRitmo } from './ritmo';
import {
  completarRespostas,
  limitesDaData,
  mudarRespostas,
  paraEditar,
  sugerirPrazo,
  validarMeta,
  validarResposta,
} from './setup';
import { ehDeCorrida, iguais, todosOsTreinos } from './treinos';
import {
  diasSemCorrer,
  etapaAtual,
  faixaDaPausa,
  jaCorreSeguido,
  maiorCorrida,
  type Faixa,
} from './virada';
import type {
  AtividadesPorSemana,
  DataISO,
  DataNaEdicao,
  EfeitoDaEdicao,
  EfeitoNoPlano,
  ErroDeResposta,
  Estado,
  Historico,
  PedidoDeRitmo,
  Plano,
  RespostaDoPlano,
  Respostas,
  RespostasParciais,
  Treino,
} from './tipos';

/**
 * Hoje, ou amanhã se algum treino de hoje já tem marcação ou comentário. Um comentado que a pessoa levou
 * para depois também conta: o plano novo o tiraria, e ele precisa de um dia para ficar (RN-85). Antes do
 * início, o próprio início.
 */
export function inicioDoPlanoNovo(estado: Estado, hoje: DataISO): DataISO {
  const { plano } = estado;
  if (plano && !planoConcluido(plano, hoje) && hoje < plano.respostas.inicio) {
    return plano.respostas.inicio;
  }
  const comComentario = comentados(estado);
  const marcado = todosOsTreinos(estado).some(
    ({ id, data, situacao }) =>
      (data === hoje && situacao !== 'previsto') || (data >= hoje && comComentario.has(id)),
  );
  return marcado ? somarDias(hoje, 1) : hoje;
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
  const volta = segundaDaVolta(objetivo);
  return maiorCorrida(treinos, null, volta, { comPendentes: false }).queLimitaKm;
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
  const { feitaKm: maiorCorridaKm, queLimitaKm } = maiorCorrida(treinos, null, amanha, {
    comPendentes: false,
  });
  const daMarcada = depoisDaPausa(queLimitaKm, faixaDaPausa(dias));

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
  const objetivoLongo = objetivoLongoRecente(treinos, hoje);
  const corridaKm = Math.max(daMarcada, doSetup);
  // O número que o plano já tinha pode ter vindo da mesma conta: aí também não foi corrida feita.
  const informadaDeVerdade = parteDeLeveSemTeto(respostas) ? 0 : doSetup;
  const veioDaLeve = corridaKm > Math.max(maiorCorridaKm, informadaDeVerdade);
  return {
    corridaKm,
    historico: {
      maiorCorridaKm,
      ...(queLimitaKm > maiorCorridaKm ? { maiorSemTetoKm: queLimitaKm } : {}),
      ...(veioDaLeve ? { partidaSemTetoKm: corridaKm } : {}),
      ...(pausou
        ? { pausa: { dias, km: emEtapas ? null : daMarcada, voltouEtapa: nova !== etapa } }
        : {}),
      ...(objetivo ? { objetivo, maiorNaVoltaKm: maiorNaVolta(treinos, objetivo) } : {}),
      ...(objetivoLongo && !iguais(objetivoLongo, objetivo) ? { objetivoLongo } : {}),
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
  // "Sem objetivo" não tem distância: vem a do plano mais recente que teve uma (RN-78).
  const ultima = estado.anteriores.findLast((outro) => outro.respostas.distanciaKm !== null);
  const editaveis: RespostasParciais = {
    ...(ultima ? { distanciaKm: ultima.respostas.distanciaKm! } : {}),
    ...paraEditar(respostas),
  };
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

// --- Trocar uma resposta (RN-78 a RN-81) ----------------------------------------------------------

/** "Recomeçar do meu ponto de hoje": faz um plano novo mesmo sem trocar resposta. */
export interface ComoEditar {
  readonly recomecar?: boolean;
  /**
   * A última distância válida, que é a da meta. Enquanto a pessoa digita outra, a que está nas respostas
   * pode faltar ou não valer. Sem isto, é a das respostas.
   */
  readonly distanciaDaMeta?: number | undefined;
}

const vezesPorSemana = (atividades: AtividadesPorSemana = {}) =>
  Object.fromEntries(Object.entries(atividades).filter(([, vezes]) => vezes > 0));

/** Trocar só estas respostas não recomeça o plano (RN-80). */
const CONTINUAM: ReadonlySet<string> = new Set<keyof RespostasParciais>([
  'dataDoObjetivo',
  'dataSugerida',
  'tempoRecente',
  'metaSegundos',
  'metaSugerida',
]);

/** As outras, só com o que o objetivo e o nível usam. */
function queRecomecam(respostas: RespostasParciais): object {
  const { objetivo, nivel, distanciaKm, corridaMaisLongaKm, atividades } = respostas;
  return {
    ...Object.fromEntries(Object.entries(respostas).filter(([campo]) => !CONTINUAM.has(campo))),
    distanciaKm: objetivo === 'semObjetivo' ? undefined : distanciaKm,
    corridaMaisLongaKm: nivel === 'naoPraticante' ? undefined : corridaMaisLongaKm,
    atividades: vezesPorSemana(atividades),
  };
}

/** Trocar as respostas pelas atuais recomeça o plano (RN-80)? */
function vaiRecomecar(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
  { recomecar = false }: ComoEditar = {},
): boolean {
  const antes = respostasParaMudar(estado, hoje) ?? {};
  return recomecar || !iguais(queRecomecam(antes), queRecomecam(respostas));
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
  if (vaiRecomecar(estado, respostas, hoje)) return 'plano';
  // Tempo e data que o objetivo não usa continuam na edição, e não são mudança.
  const { objetivo } = respostas;
  const comMeta = objetivo === 'melhorarTempo';
  // A meta sugerida que sumiu volta a ser a do plano: não é resposta mudada (P-40).
  const metaCaiu = antes.metaSugerida === true && respostas.metaSegundos === undefined;
  const mudouAMeta = comMeta && !metaCaiu && antes.metaSegundos !== respostas.metaSegundos;
  if (mudouAMeta || !iguais(antes.tempoRecente, respostas.tempoRecente)) return 'ritmo';
  if (objetivo === 'semObjetivo') return 'nada';
  const completas = completarRespostas(respostas, hoje);
  const data = completas.ok ? completas.valor.dataDoObjetivo : (respostas.dataDoObjetivo ?? null);
  return data === (antes.dataDoObjetivo ?? null) ? 'nada' : 'data';
}

/** O pedido para as respostas editadas, quando `classificarMudanca` diz `ritmo`. */
export function pedidoDeRitmo(respostas: RespostasParciais): PedidoDeRitmo {
  const { objetivo, tempoRecente, metaSegundos, metaSugerida } = respostas;
  // Em "Sem objetivo", uma data que ficou de outra escolha da edição não vale.
  const dataDoObjetivo = objetivo === 'semObjetivo' ? undefined : respostas.dataDoObjetivo;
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

/** Primeira e última data para o objetivo de um plano em andamento. */
export function limitesParaMudarAData(
  { respostas }: Plano,
  hoje: DataISO,
): { min: DataISO; max: DataISO } {
  const { min, max } = limitesDaData(respostas.inicio);
  return { min: maiorData(min, somarDias(hoje, 1)), max };
}

/** As datas que cabem na edição: o plano novo conta do começo dele, e o que continua, do seu (RN-08). */
export function limitesNaEdicao(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
  como: ComoEditar = {},
): { min: DataISO; max: DataISO } {
  return vaiRecomecar(estado, respostas, hoje, como)
    ? limitesDaData(maiorData(respostas.inicio ?? hoje, hoje))
    : limitesParaMudarAData(estado.plano!, hoje);
}

/**
 * RN-78: com o plano em andamento, trocar uma resposta não apaga as outras, e voltar atrás devolve tudo.
 *
 * - A data fica, sugerida ou não. Só sai se não couber mais; aí, ou se o plano não tinha uma, entra a
 *   sugerida.
 * - A meta fica até entrar outra distância válida (P-340). A sugerida acompanha só o tempo recente.
 * - Um campo com `undefined` volta ao que o app sugere.
 */
export function editarRespostas(
  estado: Estado,
  respostas: RespostasParciais,
  mudanca: RespostasParciais,
  hoje: DataISO,
  como: ComoEditar = {},
): RespostasParciais {
  const doPlano = respostasParaMudar(estado, hoje);
  if (!doPlano) return mudarRespostas(respostas, mudanca);
  const mudou = (campo: keyof RespostasParciais) =>
    campo in mudanca && !iguais(mudanca[campo], respostas[campo]);
  type Editaveis = { -readonly [C in keyof RespostasParciais]: RespostasParciais[C] };
  const novas: Editaveis = { ...respostas, ...mudanca };
  // Uma data ou meta que a pessoa pôs é escolha dela, mesmo que tenha vindo de um aviso.
  novas.dataSugerida = mudou('dataDoObjetivo') ? undefined : respostas.dataSugerida;
  novas.metaSugerida = mudou('metaSegundos') ? undefined : respostas.metaSugerida;

  const outraDistancia =
    mudou('distanciaKm') &&
    novas.distanciaKm !== (como.distanciaDaMeta ?? respostas.distanciaKm) &&
    novas.distanciaKm !== undefined &&
    validarResposta('distanciaKm', novas, hoje) === null;
  const outraMeta = outraDistancia || (respostas.metaSugerida === true && mudou('tempoRecente'));
  if (outraMeta && !mudou('metaSegundos')) {
    novas.metaSegundos = undefined;
    novas.metaSugerida = undefined;
  }
  const mesmaDistancia = novas.distanciaKm === doPlano.distanciaKm;
  const mesmoTempo = iguais(novas.tempoRecente, doPlano.tempoRecente);
  // A sugerida do plano é a sugestão enquanto a distância e o tempo forem os dele (RN-68).
  const voltaAMeta = doPlano.metaSugerida ? mesmoTempo : outraDistancia;
  const metaDeAntes =
    novas.metaSegundos === undefined
      ? voltaAMeta
      : novas.metaSegundos === doPlano.metaSegundos && mesmoTempo;
  if (mesmaDistancia && metaDeAntes) {
    novas.metaSegundos = doPlano.metaSegundos;
    novas.metaSugerida = doPlano.metaSugerida;
  }

  // A data que a pessoa acabou de pôr fica como ela pôs: se não couber, o erro aparece.
  const acabouDePor = mudou('dataDoObjetivo') && novas.dataDoObjetivo !== undefined;
  if (novas.objetivo !== undefined && novas.objetivo !== 'semObjetivo' && !acabouDePor) {
    Object.assign(novas, dataQueFica(estado, novas, doPlano, hoje, como));
  } else if (novas.dataSugerida && novas.dataDoObjetivo !== doPlano.dataDoObjetivo) {
    // A sugestão desta edição sai com o objetivo; se ele voltar, ela se refaz.
    Object.assign(novas, { dataDoObjetivo: undefined, dataSugerida: undefined });
  }
  return Object.fromEntries(
    Object.entries(novas).filter(([, valor]) => valor !== undefined),
  ) as RespostasParciais;
}

/**
 * RN-78: a meta apagada ou incompleta quando a pessoa sai da tela volta a ser a última válida, a que
 * estava no campo antes de ela mexer nele. Se não havia uma dela, volta a do app.
 */
export function metaAoSair(
  estado: Estado,
  respostas: RespostasParciais,
  { metaSegundos: deAntes, metaSugerida }: Pick<RespostasParciais, 'metaSegundos' | 'metaSugerida'>,
  hoje: DataISO,
  como: ComoEditar = {},
): RespostasParciais {
  if (respostas.metaSegundos !== 0 && validarMeta(respostas) === null) return respostas;
  const metaSegundos = metaSugerida ? undefined : deAntes;
  return editarRespostas(estado, respostas, { metaSegundos }, hoje, como);
}

/** A da edição, se cabe; senão, a do plano; senão, a sugerida. */
function dataQueFica(
  estado: Estado,
  respostas: RespostasParciais,
  { dataDoObjetivo: doPlano, dataSugerida: eraSugerida }: RespostasParciais,
  hoje: DataISO,
  como: ComoEditar,
): Pick<RespostasParciais, 'dataDoObjetivo' | 'dataSugerida'> {
  const { dataDoObjetivo: data, dataSugerida } = respostas;
  const recomeca = vaiRecomecar(estado, respostas, hoje, como);
  const { min, max } = limitesNaEdicao(estado, respostas, hoje, como);
  const cabe = (dia: DataISO) => (!recomeca && dia === doPlano) || (dia >= min && dia <= max);
  // A sugerida nesta edição se refaz a cada resposta. A que veio do plano é dele, e fica.
  const escolhida = data !== undefined && dataSugerida !== true;
  if (escolhida && data !== doPlano && cabe(data)) return { dataDoObjetivo: data };
  if (doPlano !== undefined && cabe(doPlano)) {
    return { dataDoObjetivo: doPlano, dataSugerida: eraSugerida };
  }
  const prazo = sugerirPrazo(respostas, hoje);
  return prazo
    ? { dataDoObjetivo: prazo.data, dataSugerida: true }
    : { dataDoObjetivo: undefined, dataSugerida: undefined };
}

/**
 * Troca todas as respostas da edição pelas de uma alternativa de risco (RN-33), sem perder a data nem a
 * meta que ela não cita.
 */
export function aceitarAlternativa(
  estado: Estado,
  respostas: RespostasParciais,
  alternativa: RespostasParciais,
  hoje: DataISO,
  como: ComoEditar = {},
): RespostasParciais {
  const semCitar = Object.fromEntries(Object.keys(respostas).map((campo) => [campo, undefined]));
  return editarRespostas(estado, respostas, { ...semCitar, ...alternativa }, hoje, como);
}

/** De onde vem a data que a edição mostra, para o texto embaixo dela. */
export function dataNaEdicao(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
): DataNaEdicao {
  const { objetivo, dataDoObjetivo: data, dataSugerida } = respostas;
  if (objetivo === undefined || objetivo === 'semObjetivo') return { tipo: 'semData' };
  if (data === undefined) return { tipo: 'faltaDistancia' };
  const doPlano = respostasParaMudar(estado, hoje) ?? {};
  // Em "Sem objetivo", o plano não tem data.
  const antes = doPlano.dataDoObjetivo ?? null;
  if (data === antes) return { tipo: 'doPlano', data };
  const prazo = dataSugerida ? sugerirPrazo(respostas, hoje) : null;
  if (!prazo) return { tipo: 'trocada', data, antes };
  if (antes === null) return { tipo: 'sugerida', data, prazo };
  const motivo = antes <= maiorData(respostas.inicio!, hoje) ? 'antesDoInicio' : 'longeDemais';
  return { tipo: 'naoCabe', data, antes, motivo, prazo };
}

// --- Continua ou recomeça (RN-80) ------------------------------------------------------------------

const COMPARADAS: Readonly<Record<RespostaDoPlano, (respostas: Respostas) => unknown>> = {
  objetivo: ({ objetivo, distanciaKm }) => [objetivo, distanciaKm],
  data: ({ dataDoObjetivo }) => dataDoObjetivo,
  tempoRecente: ({ tempoRecente }) => tempoRecente,
  meta: ({ metaSegundos }) => metaSegundos,
  corridasPorSemana: ({ corridasPorSemana }) => corridasPorSemana,
  atividades: ({ atividades }) => {
    const vezes = vezesPorSemana(atividades);
    return Object.keys(vezes).length > 0 ? vezes : null;
  },
  corridaHoje: ({ nivel, corridaMaisLongaKm, idade }) => [nivel, corridaMaisLongaKm, idade],
  inicio: ({ inicio }) => inicio,
};

/** O antes, o depois e o que não muda, para `depois` já completo. */
export function efeitoNoPlano(
  estado: Estado,
  depois: Respostas,
  tipo: EfeitoNoPlano['tipo'],
  hoje: DataISO,
  parteDe: EfeitoNoPlano['parteDe'] = { longaoKm: null, etapa: null },
): EfeitoNoPlano {
  const { respostas } = estado.plano!;
  // A corrida mais longa vem das marcações: é com ela, e não com a do começo do plano, que se compara.
  // De onde ela veio vai junto: a origem guardada no plano não vale para outro número (RN-122).
  const { corridaMaisLongaKm = null, historico = null } = respostasParaMudar(estado, hoje)!;
  const antes: Respostas = { ...respostas, corridaMaisLongaKm, historico };
  const novas: Respostas =
    tipo === 'continua' ? { ...depois, corridaMaisLongaKm, historico } : depois;
  const antesDoInicio = hoje < respostas.inicio;
  const campos = (Object.keys(COMPARADAS) as RespostaDoPlano[]).filter(
    (campo) => campo !== 'inicio' || antesDoInicio,
  );
  const ficou = (campo: RespostaDoPlano) =>
    iguais(COMPARADAS[campo](antes), COMPARADAS[campo](novas));
  return {
    tipo,
    desde: tipo === 'recomeca' ? novas.inicio : maiorData(hoje, respostas.inicio),
    antesDoInicio,
    parteDe,
    mudou: campos.filter((campo) => !ficou(campo)),
    naoMuda: campos.filter((campo) => ficou(campo) && COMPARADAS[campo](antes) !== null),
    antes,
    depois: novas,
  };
}

/**
 * O que confirmar a edição faria: a linha acima do botão, antes de montar qualquer plano. `depois` traz
 * o que será gravado, inclusive a data e a meta.
 */
export function efeitoDaEdicao(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
  como: ComoEditar = {},
): EfeitoDaEdicao {
  const { plano } = estado;
  if (!plano) return { tipo: 'nada' };
  if (vaiRecomecar(estado, respostas, hoje, como)) {
    const completas = completarRespostas(respostas, hoje);
    if (!completas.ok) return { tipo: 'incompleta', erros: completas.erro };
    const { etapa, longaoKm } = pontoDePartida(completas.valor);
    const parteDe = { longaoKm: etapa === null ? longaoKm : null, etapa };
    return efeitoNoPlano(estado, completas.valor, 'recomeca', hoje, parteDe);
  }
  const erros: ErroDeResposta[] = (['tempoRecente', 'metaSegundos'] as const)
    .map((campo) => validarResposta(campo, respostas, hoje))
    .filter((erro) => erro !== null);
  const tipo = classificarMudanca(estado, respostas, hoje);
  const dataNova = respostas.dataDoObjetivo;
  const doPlano = plano.respostas.dataDoObjetivo;
  if (doPlano !== null && dataNova !== undefined && dataNova !== doPlano) {
    const { min, max } = limitesParaMudarAData(plano, hoje);
    if (dataNova < min) erros.push({ campo: 'dataDoObjetivo', codigo: 'antesDoInicio' });
    if (dataNova > max) erros.push({ campo: 'dataDoObjetivo', codigo: 'longeDemais' });
  }
  if (erros.length > 0) return { tipo: 'incompleta', erros };
  if (tipo === 'nada') return { tipo };
  const comRitmo =
    tipo === 'ritmo'
      ? respostasComRitmo(
          plano.respostas,
          pedidoDeRitmo(respostas),
          inicioDoPlanoNovo(estado, hoje),
        )
      : plano.respostas;
  const dataDoObjetivo = doPlano && (dataNova ?? null);
  const outraData = dataDoObjetivo !== doPlano;
  const depois: Respostas = {
    ...comRitmo!,
    dataDoObjetivo,
    dataSugerida: !outraData && plano.respostas.dataSugerida,
  };
  const efeito = efeitoNoPlano(estado, depois, 'continua', hoje);
  // Voltar à sugestão que é igual à meta posta à mão não muda nada (P-240).
  return efeito.mudou.length > 0 ? efeito : { tipo: 'nada' };
}
