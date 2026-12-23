// As semanas só de leves no plano que vem depois de um objetivo (RN-41).
import { diasEntre, domingoDe, menorData, somarDias } from './datas';
import { ehDeEntrada } from './dias';
import { RECUPERACAO } from './parametros';
import { etapaDaPartida } from './partida';
import type {
  DataISO,
  Historico,
  Plano,
  RecuperacaoInicial,
  Respostas,
  RespostasParciais,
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
