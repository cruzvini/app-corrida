// Depois de um objetivo: as semanas só de leves (RN-41) e a volta das leves (RN-112 a RN-114).
import { diasEntre, domingoDe, menorData, segundaDe, somarDias } from './datas';
import { ehDeEntrada } from './dias';
import { kmParaBaixo } from './numeros';
import { OBJETIVO_LONGO_KM, RECUPERACAO, VOLTA_DAS_LEVES } from './parametros';
import { etapaDaPartida } from './partida';
import type {
  DataISO,
  Historico,
  ObjetivoFeito,
  Plano,
  RecuperacaoInicial,
  Respostas,
  RespostasParciais,
  Treino,
} from './tipos';

/** Por quantos dias depois do objetivo ainda começa semana de recuperação. */
export function diasDeRecuperacao(distanciaKm: number): number {
  return RECUPERACAO.dias.find(({ ateKm }) => distanciaKm <= ateKm)!.dias;
}

/** A semana que começa neste dia é de recuperação? */
export function emRecuperacao(
  inicioDaSemana: DataISO,
  { historico }: { readonly historico?: Historico | null },
): boolean {
  const objetivo = historico?.objetivo;
  return (
    objetivo !== undefined &&
    diasEntre(objetivo.data, inicioDaSemana) <= diasDeRecuperacao(objetivo.distanciaKm)
  );
}

/** A primeira segunda-feira depois do prazo: é quando os longões voltam. */
export function segundaDaVolta({ data, distanciaKm }: ObjetivoFeito): DataISO {
  return somarDias(domingoDe(somarDias(data, diasDeRecuperacao(distanciaKm))), 1);
}

// --- Volta das leves (RN-112 a RN-114) -----------------------------------------------------------

/**
 * O objetivo acima de 10 km mais recente cuja volta ainda não acabou neste dia. O "não feito" não
 * conta, e o sem resposta, só depois que o dia dele passa.
 */
export function objetivoLongoRecente(
  treinos: readonly Treino[],
  dia: DataISO,
): ObjetivoFeito | undefined {
  return treinos
    .filter(
      ({ tipo, data, situacao, distanciaKm }) =>
        tipo === 'objetivo' &&
        distanciaKm! > OBJETIVO_LONGO_KM &&
        (data < dia ? situacao !== 'naoFeito' : data === dia && situacao === 'feito'),
    )
    .map(({ data, distanciaKm }) => ({ data, distanciaKm: distanciaKm! }))
    .filter((objetivo) => diasEntre(segundaDaVolta(objetivo), dia) < 7 * VOLTA_DAS_LEVES.length)
    .sort((a, b) => (segundaDaVolta(a) < segundaDaVolta(b) ? -1 : 1))
    .at(-1);
}

/** O objetivo de que as leves deste plano voltam. */
function objetivoDaVolta({ objetivo, objetivoLongo }: Historico): ObjetivoFeito | undefined {
  const longo = objetivo && objetivo.distanciaKm > OBJETIVO_LONGO_KM ? objetivo : undefined;
  return objetivoLongo ?? longo;
}

type ComHistorico = { readonly historico: Historico | null };

/** RN-123: o dia vem antes da segunda-feira em que os longões voltam? */
export function antesDaVolta(dia: DataISO, { historico }: ComHistorico): boolean {
  const objetivo = historico && objetivoDaVolta(historico);
  return objetivo != null && dia < segundaDaVolta(objetivo);
}

/** RN-65 e RN-123: a semana vem antes da terceira da volta, em que os treinos fortes voltam? */
export function antesDosFortes(inicioDaSemana: DataISO, { historico }: ComHistorico): boolean {
  const objetivo = historico && objetivoDaVolta(historico);
  return (
    objetivo != null &&
    inicioDaSemana < somarDias(segundaDaVolta(objetivo), 7 * VOLTA_DAS_LEVES.length)
  );
}

/**
 * RN-112: a leve com o teto da semana do calendário. A primeira da volta fica nos 5 km da
 * recuperação; a segunda, no meio entre eles e a leve que teria.
 */
export function leveComTeto(
  leveKm: number,
  inicioDaSemana: DataISO,
  { historico }: ComHistorico,
): number {
  const objetivo = historico && objetivoDaVolta(historico);
  const base = RECUPERACAO.leveMaximaKm;
  if (!objetivo || leveKm <= base) return leveKm;
  const semanas = diasEntre(segundaDaVolta(objetivo), segundaDe(inicioDaSemana)) / 7;
  const parte = VOLTA_DAS_LEVES[semanas];
  return parte === undefined ? leveKm : kmParaBaixo(base + (leveKm - base) * parte);
}

/**
 * RN-115: o plano salvo antes da regra, e começado na volta, não guardou o objetivo. Os treinos não
 * mudam; as semanas que forem refeitas passam a ter o teto.
 */
export function lembrandoOObjetivo(plano: Plano, anteriores: readonly Plano[]): Plano {
  const { inicio, historico } = plano.respostas;
  if (!historico || objetivoDaVolta(historico)) return plano;
  const treinos = anteriores.flatMap(({ semanas }) =>
    semanas.flatMap((semana) => semana.treinos ?? []),
  );
  const objetivoLongo = objetivoLongoRecente(
    treinos.filter(({ data }) => data < inicio),
    inicio,
  );
  if (!objetivoLongo) return plano;
  // Começou na recuperação e não a tem: é de uma versão que não a conhecia, e continua sem ela.
  const naRecuperacao = emRecuperacao(inicio, {
    historico: { ...historico, objetivo: objetivoLongo },
  });
  if (naRecuperacao && !historico.objetivo) return plano;
  return {
    ...plano,
    respostas: { ...plano.respostas, historico: { ...historico, objetivoLongo } },
  };
}

// --- O que as telas dizem ------------------------------------------------------------------------

type DadosDaRecuperacao = Pick<Respostas, 'inicio' | 'historico' | 'dataDoObjetivo'>;

/** Começo de cada semana de recuperação, da primeira do plano até o objetivo novo. */
function semanasDeRecuperacao({
  inicio,
  historico,
  dataDoObjetivo,
}: DadosDaRecuperacao): DataISO[] {
  const semanas: DataISO[] = [];
  let dia = inicio;
  while (emRecuperacao(dia, { historico }) && (dataDoObjetivo === null || dia <= dataDoObjetivo)) {
    semanas.push(dia);
    dia = somarDias(domingoDe(dia), 1);
  }
  return semanas;
}

/** As que entram no prazo da RN-09: a de entrada não conta como semana cheia. */
export function recuperacaoEmSemanasCheias(dados: Omit<DadosDaRecuperacao, 'dataDoObjetivo'>) {
  return semanasDeRecuperacao({ ...dados, dataDoObjetivo: null }).filter(
    (inicio) => !ehDeEntrada(inicio),
  ).length;
}

function resumo(dados: DadosDaRecuperacao, daCaminhada: boolean): RecuperacaoInicial | null {
  const semanas = semanasDeRecuperacao(dados);
  const ultima = semanas.at(-1);
  if (ultima === undefined) return null;
  return {
    semanas: semanas.length,
    distanciaKm: dados.historico!.objetivo!.distanciaKm,
    daCaminhada,
    ateOObjetivo: dados.dataDoObjetivo !== null && domingoDe(ultima) >= dados.dataDoObjetivo,
  };
}

/**
 * O que a nota do setup diz sobre a recuperação, com as respostas dadas até ali. Nula sem ela ou
 * sem início escolhido. Sem data, vale a sugerida, que sempre deixa semanas de carga depois.
 */
export function recuperacaoInicial(
  respostas: RespostasParciais,
  hoje: DataISO,
): RecuperacaoInicial | null {
  const { inicio, nivel, corridaMaisLongaKm = null, dataDoObjetivo = null } = respostas;
  if (inicio === undefined || !respostas.historico) return null;
  const { historico } = respostas;
  return resumo(
    { inicio: menorData(inicio, hoje) === inicio ? hoje : inicio, historico, dataDoObjetivo },
    nivel !== undefined &&
      (nivel === 'naoPraticante' || corridaMaisLongaKm !== null) &&
      etapaDaPartida({ nivel, corridaMaisLongaKm, historico }) !== null,
  );
}

/** O mesmo, para um plano pronto. */
export function recuperacaoDoPlano({ respostas }: Plano): RecuperacaoInicial | null {
  return resumo(respostas, etapaDaPartida(respostas) !== null);
}
