// As respostas do setup: validação, sugestões e respostas completas (RN-03 a RN-12).
import { dataValida, diasEntre, domingoDe, somarDias } from './datas';
import { primeiraSegundaCheia, quadrosAte } from './dias';
import { semanasAteOPico } from './estrutura';
import { arredondarA, paraBaixo } from './numeros';
import { paceAceito, tempoPrevisto } from './pace';
import {
  ARREDONDAMENTO_DA_META_S,
  ATIVIDADES,
  GANHO_DA_META,
  LIMITES,
  NIVEIS,
  VEZES_A_DISTANCIA_DO_TEMPO,
} from './parametros';
import { pontoDePartida } from './partida';
import { recuperacaoEmSemanasCheias } from './recuperacao';
import type {
  AtividadesPorSemana,
  CampoDoSetup,
  CodigoDeErro,
  DataISO,
  ErroDeResposta,
  MetaSugerida,
  Nivel,
  PrazoSugerido,
  Respostas,
  RespostasParciais,
  Resultado,
  TempoRecente,
  TipoDeObjetivo,
} from './tipos';

const OBJETIVOS: readonly TipoDeObjetivo[] = ['completar', 'melhorarTempo', 'semObjetivo'];

const CAMPOS: readonly CampoDoSetup[] = [
  'objetivo',
  'distanciaKm',
  'nivel',
  'corridaMaisLongaKm',
  'idade',
  'corridasPorSemana',
  'atividades',
  'inicio',
  'dataDoObjetivo',
  'tempoRecente',
  'metaSegundos',
];

/** Lê "21,1" ou "21.1". Nulo quando não é um número com até uma casa decimal. */
export function lerDistancia(texto: string): number | null {
  const limpo = texto.trim().replace(',', '.');
  return /^\d{1,3}(\.\d?)?$|^\.\d$/.test(limpo) ? Number(limpo) : null;
}

export function somaDasAtividades(atividades: AtividadesPorSemana | undefined): number {
  return ATIVIDADES.reduce((soma, tipo) => soma + (atividades?.[tipo] ?? 0), 0);
}

// --- Validação -----------------------------------------------------------------------------------

type Falha = Omit<ErroDeResposta, 'campo'> | null;

const falha = (codigo: CodigoDeErro): Falha => ({ codigo });

function numeroNaFaixa(
  valor: number | undefined,
  { min, max }: { min: number; max: number },
  { inteiro }: { inteiro: boolean },
): Falha {
  if (valor === undefined) return falha('obrigatorio');
  if (!Number.isFinite(valor) || (inteiro && !Number.isInteger(valor))) return falha('invalido');
  return valor < min || valor > max ? falha('foraDaFaixa') : null;
}

function umaDas(valor: string | undefined, opcoes: readonly string[]): Falha {
  if (valor === undefined) return falha('obrigatorio');
  return opcoes.includes(valor) ? null : falha('invalido');
}

function validarAtividades({ atividades = {}, corridasPorSemana = 0 }: RespostasParciais): Falha {
  for (const [tipo, vezes] of Object.entries(atividades)) {
    if (!(ATIVIDADES as readonly string[]).includes(tipo)) return falha('invalido');
    const erro = numeroNaFaixa(vezes, LIMITES.vezesPorAtividade, { inteiro: true });
    if (erro) return erro;
  }
  const excesso = somaDasAtividades(atividades) + corridasPorSemana - LIMITES.somaPorSemana;
  return excesso > 0 ? { codigo: 'somaAcimaDoLimite', excesso } : null;
}

/** RN-11: quem escolheu um dia que já passou começa hoje. */
function inicioDe(inicio: DataISO, hoje: DataISO): DataISO {
  return inicio < hoje ? hoje : inicio;
}

function validarInicio(inicio: DataISO | undefined, hoje: DataISO): Falha {
  if (inicio === undefined) return falha('obrigatorio');
  if (!dataValida(inicio)) return falha('invalido');
  return diasEntre(hoje, inicio) > LIMITES.diasAteOInicio ? falha('longeDemais') : null;
}

function validarData(
  { objetivo, dataDoObjetivo, inicio }: RespostasParciais,
  hoje: DataISO,
): Falha {
  if (dataDoObjetivo === undefined) {
    return objetivo === 'melhorarTempo' ? falha('obrigatorio') : null;
  }
  if (!dataValida(dataDoObjetivo)) return falha('invalido');
  const partida = dataValida(inicio) ? inicioDe(inicio, hoje) : hoje;
  const dias = diasEntre(partida, dataDoObjetivo);
  if (dias < LIMITES.diasAteOObjetivo.min) return falha('antesDoInicio');
  return dias > LIMITES.diasAteOObjetivo.max ? falha('longeDemais') : null;
}

/** Tempo inteiro, com pace de 2:30 a 15:00/km. */
export function validarPace(segundos: number, distanciaKm: number): Falha {
  if (!Number.isInteger(segundos) || segundos <= 0) return falha('invalido');
  const pace = segundos / distanciaKm;
  return paceAceito(pace) ? null : { codigo: 'paceImpossivel', paceSegKm: Math.round(pace) };
}

/** Distância e tempo da RN-10. Sem tempo, nada a conferir. */
export function validarTempo({ tempoRecente }: Pick<RespostasParciais, 'tempoRecente'>): Falha {
  if (tempoRecente === undefined) return null;
  const { distanciaKm, segundos } = tempoRecente;
  return (
    numeroNaFaixa(distanciaKm, LIMITES.tempoRecenteKm, { inteiro: false }) ??
    validarPace(segundos, distanciaKm)
  );
}

function validarMeta({ metaSegundos, distanciaKm }: RespostasParciais): Falha {
  if (metaSegundos === undefined || distanciaKm === undefined) return null;
  return validarPace(metaSegundos, distanciaKm);
}

/**
 * RN-66 e RN-67: o tempo recente vale nos três objetivos. No setup, quem começa do zero só o informa
 * em "Melhorar o tempo"; quem já tem plano informa quando quiser (RN-68).
 */
function usaTempoRecente({ objetivo, nivel, historico }: RespostasParciais): boolean {
  return objetivo === 'melhorarTempo' || nivel !== 'naoPraticante' || historico !== undefined;
}

function tempoQueVale(respostas: RespostasParciais): TempoRecente | null {
  return (usaTempoRecente(respostas) && respostas.tempoRecente) || null;
}

/** Campo que o objetivo ou o nível não usa nunca tem erro. */
function campoVale(campo: CampoDoSetup, respostas: RespostasParciais) {
  const { objetivo, nivel, tempoRecente } = respostas;
  switch (campo) {
    case 'distanciaKm':
    case 'dataDoObjetivo':
      return objetivo !== 'semObjetivo';
    case 'corridaMaisLongaKm':
      return nivel !== 'naoPraticante';
    case 'tempoRecente':
      return usaTempoRecente(respostas);
    case 'metaSegundos':
      return objetivo === 'melhorarTempo' && tempoRecente !== undefined;
    default:
      return true;
  }
}

function falhaDoCampo(campo: CampoDoSetup, respostas: RespostasParciais, hoje: DataISO): Falha {
  const decimal = { inteiro: false };
  const inteiro = { inteiro: true };
  switch (campo) {
    case 'objetivo':
      return umaDas(respostas.objetivo, OBJETIVOS);
    case 'nivel':
      return umaDas(respostas.nivel, NIVEIS);
    case 'distanciaKm':
      return numeroNaFaixa(respostas.distanciaKm, LIMITES.distanciaKm, decimal);
    case 'corridaMaisLongaKm':
      return numeroNaFaixa(respostas.corridaMaisLongaKm, LIMITES.corridaMaisLongaKm, decimal);
    case 'idade':
      return numeroNaFaixa(respostas.idade, LIMITES.idade, inteiro);
    case 'corridasPorSemana':
      return numeroNaFaixa(respostas.corridasPorSemana, LIMITES.corridasPorSemana, inteiro);
    case 'atividades':
      return validarAtividades(respostas);
    case 'inicio':
      return validarInicio(respostas.inicio, hoje);
    case 'dataDoObjetivo':
      return validarData(respostas, hoje);
    case 'tempoRecente':
      return validarTempo(respostas);
    case 'metaSegundos':
      return validarMeta(respostas);
  }
}

/** Erro de um campo, ou nulo. A tela traduz o código em texto. */
export function validarResposta(
  campo: CampoDoSetup,
  respostas: RespostasParciais,
  hoje: DataISO,
): ErroDeResposta | null {
  if (!campoVale(campo, respostas)) return null;
  const erro = falhaDoCampo(campo, respostas, hoje);
  return erro && { campo, ...erro };
}

/** Todos os erros, na ordem dos campos do setup. */
export function validarSetup(respostas: RespostasParciais, hoje: DataISO): ErroDeResposta[] {
  return CAMPOS.map((campo) => validarResposta(campo, respostas, hoje)).filter(
    (erro) => erro !== null,
  );
}

/** Primeira e última data aceitas para o objetivo (RN-08). Serve ao seletor de data. */
export function limitesDaData(inicio: DataISO): { min: DataISO; max: DataISO } {
  const { min, max } = LIMITES.diasAteOObjetivo;
  return { min: somarDias(inicio, min), max: somarDias(inicio, max) };
}

/** Primeira e última data aceitas para começar (RN-11). */
export function limitesDoInicio(hoje: DataISO): { min: DataISO; max: DataISO } {
  return { min: hoje, max: somarDias(hoje, LIMITES.diasAteOInicio) };
}

// --- Mudança de resposta (RN-12) -----------------------------------------------------------------

const EXPLICAM_A_DATA: readonly (keyof RespostasParciais)[] = [
  'objetivo',
  'distanciaKm',
  'nivel',
  'corridaMaisLongaKm',
  'idade',
  'corridasPorSemana',
  'inicio',
];
const EXPLICAM_A_META: readonly (keyof RespostasParciais)[] = [
  'nivel',
  'inicio',
  'dataDoObjetivo',
  'tempoRecente',
];

/**
 * Troca respostas e refaz o que era sugestão: some a data ou a meta sugerida que a mudança
 * invalida. A meta escolhida à mão só vale para a distância em que foi escolhida.
 *
 * O tempo recente muda o teto do longão em horas, e com ele a data sugerida (RN-67). Em "Melhorar o
 * tempo", a data vem antes dele; com o plano em andamento, ela não muda sozinha (RN-68).
 */
export function mudarRespostas(
  respostas: RespostasParciais,
  mudanca: RespostasParciais,
  { emAndamento = false }: { emAndamento?: boolean } = {},
): RespostasParciais {
  const mudou = (campo: keyof RespostasParciais) =>
    campo in mudanca && JSON.stringify(mudanca[campo]) !== JSON.stringify(respostas[campo]);
  const { dataSugerida, metaSugerida, ...outras } = { ...respostas, ...mudanca };
  const novas: { -readonly [C in keyof RespostasParciais]: RespostasParciais[C] } = outras;
  const tempoExplica = !emAndamento && novas.objetivo !== 'melhorarTempo' && usaTempoRecente(novas);
  const dataCai =
    dataSugerida === true &&
    !('dataDoObjetivo' in mudanca) &&
    (EXPLICAM_A_DATA.some(mudou) || (tempoExplica && mudou('tempoRecente')));
  if (dataCai) delete novas.dataDoObjetivo;
  else if (dataSugerida && !mudou('dataDoObjetivo')) novas.dataSugerida = true;

  const metaCai =
    !('metaSegundos' in mudanca) &&
    (mudou('distanciaKm') || (metaSugerida === true && (dataCai || EXPLICAM_A_META.some(mudou))));
  if (metaCai) delete novas.metaSegundos;
  else if (metaSugerida && !mudou('metaSegundos')) novas.metaSugerida = true;

  for (const campo of Object.keys(novas) as (keyof RespostasParciais)[]) {
    if (novas[campo] === undefined) delete novas[campo];
  }
  return novas;
}

// --- Sugestões -----------------------------------------------------------------------------------

/** Respostas completas para as contas, com a data que faltar no lugar de um domingo qualquer. */
function paraCalcular(respostas: RespostasParciais, dataDoObjetivo: DataISO): Respostas | null {
  const { distanciaKm, nivel, idade, corridasPorSemana, inicio } = respostas;
  if (
    distanciaKm === undefined ||
    nivel === undefined ||
    idade === undefined ||
    corridasPorSemana === undefined ||
    inicio === undefined ||
    (nivel !== 'naoPraticante' && respostas.corridaMaisLongaKm === undefined)
  ) {
    return null;
  }
  // O tempo recente muda o pace, e com ele o teto do longão em horas (RN-18): a sugestão usa o
  // mesmo que o plano e o RK-1.
  return {
    objetivo: respostas.objetivo === 'melhorarTempo' ? 'melhorarTempo' : 'completar',
    distanciaKm,
    nivel,
    corridaMaisLongaKm: respostas.corridaMaisLongaKm ?? null,
    idade,
    corridasPorSemana,
    atividades: {},
    inicio,
    dataDoObjetivo,
    dataSugerida: true,
    tempoRecente: validarTempo(respostas) ? null : tempoQueVale(respostas),
    metaSegundos: null,
    metaSugerida: false,
    historico: respostas.historico ?? null,
  };
}

/**
 * RN-09: o domingo da última semana cheia necessária. Prazo maior que o limite da RN-08 para no
 * último domingo dentro dele, e o RK-1 avisa (P-12).
 */
export function sugerirPrazo(respostas: RespostasParciais, hoje: DataISO): PrazoSugerido | null {
  const camposUsados: readonly CampoDoSetup[] = [
    'distanciaKm',
    'nivel',
    'corridaMaisLongaKm',
    'idade',
    'corridasPorSemana',
    'inicio',
  ];
  if (camposUsados.some((campo) => validarResposta(campo, respostas, hoje))) return null;
  const inicio = inicioDe(respostas.inicio!, hoje);
  const completas = paraCalcular({ ...respostas, inicio }, domingoDe(inicio));
  if (!completas) return null;

  const primeira = primeiraSegundaCheia(inicio);
  const ultimoDia = limitesDaData(inicio).max;
  const maximo = paraBaixo((diasEntre(primeira, ultimoDia) + 1) / 7);
  const semanasDeRecuperacao = recuperacaoEmSemanasCheias(completas);
  const semanasCheias = Math.min(maximo, semanasDeRecuperacao + semanasAteOPico(completas));
  const { etapa, longaoKm } = pontoDePartida(completas);
  return {
    data: somarDias(primeira, semanasCheias * 7 - 1),
    semanasCheias,
    semanasDeRecuperacao,
    daCaminhada: etapa !== null,
    aPartirDeKm: etapa === null ? longaoKm : null,
  };
}

/**
 * O primeiro longão com as respostas dadas até ali (RN-15): menor que a corrida informada quando
 * ela passa do teto. Nulo em corrida e caminhada ou se falta resposta.
 */
export function primeiroLongao(respostas: RespostasParciais): number | null {
  const { nivel, corridaMaisLongaKm = null, objetivo = 'completar', historico = null } = respostas;
  if (nivel === undefined) return null;
  if (nivel !== 'naoPraticante' && corridaMaisLongaKm === null) return null;
  const { etapa, longaoKm } = pontoDePartida({
    nivel,
    corridaMaisLongaKm,
    historico,
    objetivo,
    distanciaKm: objetivo === 'semObjetivo' ? null : (respostas.distanciaKm ?? null),
    tempoRecente: tempoQueVale(respostas),
    metaSegundos: null,
  });
  return etapa === null ? longaoKm : null;
}

/** Semanas até o objetivo, contando a dele e sem a de entrada. */
export function semanasCheiasAte(inicio: DataISO, data: DataISO): number {
  const primeira = primeiraSegundaCheia(inicio);
  return data < primeira ? 0 : quadrosAte(1, primeira, data).length;
}

/** RN-10: o tempo de hoje e o menor que o prazo permite preparar. */
export function metaPossivel({
  nivel,
  distanciaKm,
  inicio,
  dataDoObjetivo,
  tempoRecente,
}: {
  nivel: Nivel;
  distanciaKm: number;
  inicio: DataISO;
  dataDoObjetivo: DataISO;
  tempoRecente: TempoRecente;
}): { previstoS: number; metaS: number } {
  const { porSemana, maximo } = GANHO_DA_META[nivel];
  const previstoS = tempoPrevisto(tempoRecente, distanciaKm);
  const ganho = Math.min(maximo, semanasCheiasAte(inicio, dataDoObjetivo) * porSemana);
  return { previstoS, metaS: arredondarA(previstoS * (1 - ganho), ARREDONDAMENTO_DA_META_S) };
}

/** RN-10: a previsão de hoje e a meta sugerida. */
export function sugerirMeta(respostas: RespostasParciais, hoje: DataISO): MetaSugerida | null {
  const { objetivo, distanciaKm, nivel, inicio, dataDoObjetivo, tempoRecente } = respostas;
  if (
    objetivo !== 'melhorarTempo' ||
    distanciaKm === undefined ||
    nivel === undefined ||
    inicio === undefined ||
    dataDoObjetivo === undefined ||
    tempoRecente === undefined ||
    (['distanciaKm', 'nivel', 'inicio', 'dataDoObjetivo', 'tempoRecente'] as const).some((campo) =>
      validarResposta(campo, respostas, hoje),
    )
  ) {
    return null;
  }
  const partida = inicioDe(inicio, hoje);
  const { previstoS, metaS } = metaPossivel({
    nivel,
    distanciaKm,
    inicio: partida,
    dataDoObjetivo,
    tempoRecente,
  });
  return {
    previstoSegundos: Math.round(previstoS),
    metaSegundos: paceAceito(metaS / distanciaKm) ? metaS : null,
    menosPrecisa: distanciaKm > tempoRecente.distanciaKm * VEZES_A_DISTANCIA_DO_TEMPO,
  };
}

// --- Respostas completas -------------------------------------------------------------------------

function soAsUsadas(atividades: AtividadesPorSemana = {}): AtividadesPorSemana {
  return Object.fromEntries(
    ATIVIDADES.filter((tipo) => (atividades[tipo] ?? 0) > 0).map((tipo) => [
      tipo,
      atividades[tipo],
    ]),
  );
}

/** Valida tudo, preenche as sugestões e deixa de fora o que o objetivo não usa. */
export function completarRespostas(
  respostas: RespostasParciais,
  hoje: DataISO,
): Resultado<Respostas, ErroDeResposta[]> {
  const erros = validarSetup(respostas, hoje);
  if (erros.length > 0) return { ok: false, erro: erros };

  const objetivo = respostas.objetivo!;
  const nivel = respostas.nivel!;
  const inicio = inicioDe(respostas.inicio!, hoje);
  const comData = objetivo !== 'semObjetivo';
  const tempoRecente = tempoQueVale(respostas);
  const dataDoObjetivo = comData
    ? (respostas.dataDoObjetivo ?? sugerirPrazo(respostas, hoje)!.data)
    : null;
  // Pace é referência de treino em qualquer objetivo; meta de tempo, só neste (RN-66).
  const meta =
    tempoRecente && objetivo === 'melhorarTempo'
      ? (respostas.metaSegundos ?? sugerirMeta(respostas, hoje)!.metaSegundos)
      : null;
  return {
    ok: true,
    valor: {
      objetivo,
      distanciaKm: comData ? respostas.distanciaKm! : null,
      nivel,
      corridaMaisLongaKm: nivel === 'naoPraticante' ? null : respostas.corridaMaisLongaKm!,
      idade: respostas.idade!,
      corridasPorSemana: respostas.corridasPorSemana!,
      atividades: soAsUsadas(respostas.atividades),
      inicio,
      dataDoObjetivo,
      dataSugerida:
        comData && (respostas.dataDoObjetivo === undefined || respostas.dataSugerida === true),
      tempoRecente,
      metaSegundos: meta,
      metaSugerida:
        meta !== null && (respostas.metaSegundos === undefined || respostas.metaSugerida === true),
      historico: respostas.historico ?? null,
    },
  };
}

/** O caminho de volta: as respostas do plano, para editar em "Mudar o plano" (RN-46). */
export function paraEditar(respostas: Respostas): RespostasParciais {
  const { dataSugerida, metaSugerida, ...outras } = respostas;
  const editaveis = Object.fromEntries(
    Object.entries(outras).filter(
      ([campo, valor]) => valor !== null && campo !== 'tempoInformadoEm',
    ),
  ) as RespostasParciais;
  return {
    ...editaveis,
    ...(dataSugerida ? { dataSugerida } : {}),
    ...(metaSugerida ? { metaSugerida } : {}),
  };
}
