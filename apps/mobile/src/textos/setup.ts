// Textos do setup que dependem das respostas: erros, sugestões, notas e o resumo (2-ux.md, "Setup").
import {
  ATIVIDADES,
  diaDaSemana,
  parteDeLeveSemTeto,
  somarDias,
  type AtividadesPorSemana,
  type CampoDoSetup,
  type DataISO,
  type ErroDeResposta,
  type Historico,
  type MetaSugerida,
  type PrazoSugerido,
  type RecuperacaoInicial,
  type Respostas,
  type TempoRecente,
} from '@app-corrida/rules-engine';

import { semanasAte } from './calendario';
import { dataComDiaCurto, dataCompleta, dataCurta, diaComData, nomeDoDia } from './datas';
import {
  contar,
  distancia,
  lista,
  maiuscula,
  NBSP,
  numero,
  osKm,
  pace,
  tempo,
  vezes,
} from './formatos';
import { NOME_DA_ATIVIDADE, NOME_DO_NIVEL, tipoNaFrase } from './treinos';

// --- Erros ---------------------------------------------------------------------------------------

/** O erro mais provável de cada campo, quando o código não pede outro texto. */
const ERRO: Readonly<Record<CampoDoSetup, string>> = {
  objetivo: 'Escolha um objetivo.',
  distanciaKm: `Use uma distância de 1 a 100${NBSP}km.`,
  nivel: 'Escolha um nível.',
  corridaMaisLongaKm: `Use um número de 0 a 100${NBSP}km.`,
  idade: `Use uma idade de 10 a 100${NBSP}anos.`,
  corridasPorSemana: 'Escolha de 1 a 7 corridas por semana.',
  atividades: `Use de 0 a 7${NBSP}vezes em cada atividade.`,
  inicio: `Escolha um começo nos próximos 60${NBSP}dias.`,
  dataDoObjetivo: 'Escolha a data do objetivo.',
  tempoRecente: `Use uma distância de 1,5 a 42,2${NBSP}km.`,
  metaSegundos: 'Confira a meta.',
};

export const ERROS_DO_TEMPO = {
  semDistancia: 'Escolha a distância do seu tempo.',
  semTempo: 'Informe o tempo ou siga sem ele.',
} as const;

export function erroDoSetup({ campo, codigo, excesso, paceSegKm }: ErroDeResposta): string {
  if (codigo === 'paceImpossivel' && paceSegKm !== undefined) {
    const oque = campo === 'metaSegundos' ? 'a meta' : 'o tempo';
    return `Confira ${oque}: daria um pace de ${pace(paceSegKm)}/km.`;
  }
  if (codigo === 'somaAcimaDoLimite') {
    return `O limite é de 14${NBSP}atividades por semana. Tire ${excesso ?? 1} para continuar.`;
  }
  if (codigo === 'obrigatorio') {
    if (campo === 'distanciaKm') return 'Escolha a distância.';
    if (campo === 'corridaMaisLongaKm') return 'Informe a distância, mesmo que seja 0.';
    if (campo === 'idade') return 'Informe a sua idade.';
    if (campo === 'tempoRecente') return ERROS_DO_TEMPO.semTempo;
  }
  if (campo === 'dataDoObjetivo') {
    if (codigo === 'antesDoInicio') {
      return 'A data do objetivo ficou antes do início. Escolha outra.';
    }
    if (codigo === 'longeDemais') {
      return `A data do objetivo fica a mais de 52${NBSP}semanas do início. Escolha outra.`;
    }
  }
  if (campo === 'tempoRecente' && codigo === 'invalido') return ERROS_DO_TEMPO.semTempo;
  return ERRO[campo];
}

// --- Sugestões e notas ---------------------------------------------------------------------------

/** S4: de onde saiu a data sugerida (RN-09). */
export function motivoDoPrazo(
  prazo: PrazoSugerido,
  {
    distanciaKm,
    corridasPorSemana,
    nivel,
    corridaMaisLongaKm = null,
    depoisDaRecuperacao = false,
  }: Pick<Respostas, 'distanciaKm' | 'corridasPorSemana' | 'nivel'> & {
    corridaMaisLongaKm?: number | null;
    /** O plano começa pela recuperação de um objetivo acima de 10 km. */
    depoisDaRecuperacao?: boolean;
  },
): string {
  const semanas = contar(prazo.semanasCheias, 'semana cheia', 'semanas cheias');
  const corridas = `com ${contar(corridasPorSemana, 'corrida')} por semana`;
  const { semanasDeRecuperacao: leves } = prazo;
  const quais = leves > 0 ? `${semanas}, ${leves} delas de recuperação,` : semanas;
  if (prazo.daCaminhada || prazo.aPartirDeKm === null) {
    return `Sugerida: ${quais} para ir da caminhada até ${distancia(distanciaKm ?? 0)}, ${corridas}.`;
  }
  const motivo = `Sugerida: ${quais} para subir aos poucos a partir de ${distancia(prazo.aPartirDeKm)}, ${corridas}, no nível ${NOME_DO_NIVEL[nivel]}.`;
  return depoisDaRecuperacao && passaDoTeto(corridaMaisLongaKm, prazo.aPartirDeKm)
    ? `${motivo} Voltar direto a${osKm(corridaMaisLongaKm!)} de antes, logo depois das semanas leves, aumenta o risco de lesão.`
    : motivo;
}

/** S5, abaixo da meta. */
export function notaDaMeta({ previstoSegundos }: Pick<MetaSugerida, 'previstoSegundos'>): string {
  return `Sugestão: hoje você faria em cerca de ${tempo(previstoSegundos)}.`;
}

export const NOTA_DA_PREVISAO_LONGE =
  'O seu objetivo é bem mais longo que esse tempo, então a previsão é menos precisa.';

export function rotuloDaMeta(distanciaKm: number): string {
  return `Sua meta para ${distancia(distanciaKm)}`;
}

const NOTA_A_PARTIR_DE = 7;

/** S3: corridas e outras atividades, somadas. Nula com menos de 7. */
export function notaDasAtividades(total: number): string | null {
  if (total < NOTA_A_PARTIR_DE) return null;
  return `São ${contar(total, 'atividade')} por semana, então algum dia pode ter duas. O plano escolhe qual.`;
}

/**
 * As semanas só de leves depois de um objetivo (RN-41). Vai no S4, em "O que muda" e na confirmação
 * do plano novo.
 */
export function notaDaRecuperacao({
  semanas,
  distanciaKm,
  daCaminhada,
  ateOObjetivo,
}: RecuperacaoInicial): string {
  const porque = `para você se recuperar d${osKm(distanciaKm)}`;
  const uma = semanas === 1;
  const comoSao = daCaminhada
    ? `${ateOObjetivo || !uma ? 'ficam' : 'fica'} na etapa em que você está`
    : null;
  if (ateOObjetivo) return `Até lá, os treinos ${comoSao ?? 'são só leves'}, ${porque}.`;
  return uma
    ? `A primeira semana ${comoSao ?? 'é só de treinos leves'}, ${porque}.`
    : `As ${semanas} primeiras semanas ${comoSao ?? 'são só de treinos leves'}, ${porque}.`;
}

/** S4: a semana de entrada (RN-14) e a recuperação. Nula com início na segunda e sem ela. */
export function notaDoInicio(
  inicio: DataISO,
  recuperacao: RecuperacaoInicial | null = null,
): string | null {
  const dia = diaDaSemana(inicio);
  const curta = `Sua primeira semana é curta: vai de ${nomeDoDia(inicio)} a domingo`;
  const daEntrada =
    dia === 1
      ? null
      : dia === 7
        ? 'Sua primeira semana tem só o domingo, com um treino leve.'
        : `${curta}${recuperacao ? '' : ', só com treinos leves'}.`;
  const partes = [daEntrada, recuperacao && notaDaRecuperacao(recuperacao)].filter(Boolean);
  return partes.length > 0 ? partes.join(' ') : null;
}

/** A corrida informada passa do teto da RN-15: o primeiro longão é menor. Com folga de 0,5 km. */
function passaDoTeto(informadaKm: number | null | undefined, primeiroKm: number | null) {
  return informadaKm != null && primeiroKm !== null && informadaKm - primeiroKm >= 0.5;
}

/** "O primeiro longão é de 12 km, porque vem depois da recuperação." */
function primeiroLongaoDe(primeiroKm: number, depoisDaRecuperacao: boolean): string {
  const motivo = depoisDaRecuperacao ? ', porque vem depois da recuperação' : '';
  return `O primeiro longão é de ${distancia(primeiroKm)}${motivo}.`;
}

/** S2, no lugar da ajuda do campo. Nula se o plano parte do que a pessoa informou. */
export function notaDoPrimeiroLongao(
  informadaKm: number | null | undefined,
  primeiroKm: number | null,
  /** O plano começa pela recuperação de um objetivo acima de 10 km. */
  depoisDaRecuperacao = false,
): string | null {
  if (!passaDoTeto(informadaKm, primeiroKm)) return null;
  const primeiro = primeiroLongaoDe(primeiroKm!, depoisDaRecuperacao);
  if (depoisDaRecuperacao) return primeiro;
  const vez = distancia(informadaKm!);
  return `${primeiro} Correr ${vez} uma vez não é o mesmo que correr ${vez} toda semana.`;
}

/**
 * O número veio de uma leve contada sem o teto da volta: a nota conta a maior de verdade e por que o
 * plano parte de mais (RN-122). Nula sem corrida marcada para citar.
 */
function notaDaLeveSemTeto(informadaKm: number, historico: Historico): string | null {
  const { maiorCorridaKm, pausa } = historico;
  if (maiorCorridaKm === 0) return null;
  const maior = `Sem contar o último objetivo, a maior que você marcou nas últimas 4${NBSP}semanas foi de ${distancia(maiorCorridaKm)}. As leves ficam menores depois dele`;
  const parte = `plano parte de ${distancia(informadaKm)}`;
  return pausa?.km === informadaKm
    ? `${maior}. O ${parte}: não conta essa redução, mas desconta os ${contar(pausa.dias, 'dia')} sem correr. Se correu nesse tempo ou quer partir de menos, corrija.`
    : `${maior}, e o ${parte}, sem essa redução. Para partir de menos, corrija.`;
}

/** Embaixo de "Sua corrida hoje", no resumo e em "Mudar o plano" (RN-15, RN-40 e RN-46). */
export function notaDaCorrida({
  informadaKm,
  primeiroKm,
  historico,
  marcada,
  comObjetivoFeito,
  semTeto = false,
  depoisDaRecuperacao = false,
}: {
  informadaKm: number | null;
  primeiroKm: number | null;
  historico: Historico | null;
  /** O número é o da maior corrida que a pessoa marcou, e não o que ela informou. */
  marcada: boolean;
  /** O objetivo foi feito nas últimas 4 semanas, e não conta como a maior. */
  comObjetivoFeito: boolean;
  /** O número veio de uma leve contada sem o teto da volta (RN-122). */
  semTeto?: boolean;
  /** O plano começa pela recuperação de um objetivo acima de 10 km. */
  depoisDaRecuperacao?: boolean;
}): string | null {
  const pausa = historico?.pausa;
  const partes: string[] = [];
  if (pausa?.voltouEtapa) {
    partes.push(
      `Faz ${contar(pausa.dias, 'dia')} que você não corre. Por isso o plano volta uma etapa.`,
    );
  } else if (semTeto) {
    const nota = notaDaLeveSemTeto(informadaKm!, historico!);
    if (nota) partes.push(nota);
  } else if (pausa?.km != null && informadaKm === pausa.km) {
    partes.push(
      `A sua maior corrida marcada foi de ${distancia(historico!.maiorCorridaKm)}, mas faz ${contar(pausa.dias, 'dia')} que você não corre. Por isso o plano parte de ${distancia(pausa.km)}. Se correu nesse tempo, corrija.`,
    );
  } else if (marcada) {
    const semObjetivo = comObjetivoFeito ? ', sem contar o objetivo' : '';
    partes.push(`É a maior que você marcou nas últimas 4${NBSP}semanas${semObjetivo}. Confira.`);
  }
  if (passaDoTeto(informadaKm, primeiroKm)) {
    partes.push(primeiroLongaoDe(primeiroKm!, depoisDaRecuperacao));
  }
  return partes.length > 0 ? partes.join(' ') : null;
}

export interface BotaoDeInicio {
  readonly data: DataISO;
  readonly titulo: string;
  readonly apoio: string;
}

const DIAS_COM_BOTAO = 6;

/** S4: "Hoje", "Amanhã" e os 4 dias seguintes, com a data embaixo. */
export function botoesDeInicio(hoje: DataISO): BotaoDeInicio[] {
  return Array.from({ length: DIAS_COM_BOTAO }, (_, i) => {
    const data = somarDias(hoje, i);
    const nome = ['Hoje', 'Amanhã'][i];
    return nome
      ? { data, titulo: nome, apoio: dataComDiaCurto(data, hoje) }
      : { data, titulo: maiuscula(nomeDoDia(data)), apoio: dataCurta(data, hoje) };
  });
}

// --- Resumo --------------------------------------------------------------------------------------

/** "Completar 10 km", "10 km em 56:50", "10 km em menos tempo" ou "Correr com regularidade". */
export function objetivoEmTexto({
  objetivo,
  distanciaKm,
  metaSegundos,
}: Pick<Respostas, 'objetivo' | 'distanciaKm' | 'metaSegundos'>): string {
  if (objetivo === 'semObjetivo' || distanciaKm === null) return 'Correr com regularidade';
  if (objetivo === 'completar') return `Completar ${distancia(distanciaKm)}`;
  return `${distancia(distanciaKm)} em ${metaSegundos === null ? 'menos tempo' : tempo(metaSegundos)}`;
}

/**
 * "Iniciante, corrida mais longa de 5 km, 34 anos". Ou "plano a partir de 11 km", se a pessoa não
 * correu o número (RN-122).
 */
export function corridaDeHoje(
  respostas: Pick<Respostas, 'nivel' | 'corridaMaisLongaKm' | 'idade'> &
    Partial<Pick<Respostas, 'historico'>>,
): string {
  const { nivel, corridaMaisLongaKm, idade, historico = null } = respostas;
  const oQue = parteDeLeveSemTeto({ nivel, corridaMaisLongaKm, historico })
    ? 'plano a partir de'
    : 'corrida mais longa de';
  const partes = [NOME_DO_NIVEL[nivel]];
  if (corridaMaisLongaKm !== null) {
    partes.push(
      corridaMaisLongaKm > 0
        ? `${oQue} ${distancia(corridaMaisLongaKm)}`
        : `sem corrida nas últimas 4${NBSP}semanas`,
    );
  }
  return [...partes, contar(idade, 'ano')].join(', ');
}

const comVezes = (atividades: AtividadesPorSemana) =>
  ATIVIDADES.flatMap((tipo) => {
    const quantas = atividades[tipo] ?? 0;
    return quantas > 0 ? [{ tipo, quantas }] : [];
  });

/** "3 corridas", "superiores 2 vezes". */
export function partesDaSemana({
  corridasPorSemana,
  atividades,
}: Pick<Respostas, 'corridasPorSemana' | 'atividades'>): string[] {
  return [
    contar(corridasPorSemana, 'corrida'),
    ...comVezes(atividades).map(({ tipo, quantas }) => `${tipoNaFrase(tipo)} ${vezes(quantas)}`),
  ];
}

/** "3 corridas, superiores 2 vezes, inferiores 1 vez e natação 1 vez". */
export const semanaEmTexto = (
  respostas: Pick<Respostas, 'corridasPorSemana' | 'atividades'>,
): string => lista(partesDaSemana(respostas));

/** Perfil: "Superiores 2, inferiores 1" ou "Nenhuma". */
export function atividadesEmTexto(atividades: AtividadesPorSemana): string {
  const partes = comVezes(atividades).map(
    ({ tipo, quantas }) => `${NOME_DA_ATIVIDADE[tipo].toLocaleLowerCase('pt-BR')}${NBSP}${quantas}`,
  );
  return partes.length === 0 ? 'Nenhuma' : maiuscula(partes.join(', '));
}

/** "De hoje, 22 dez, a domingo, 28 mar 2027. São 14 semanas, contando a primeira, que é curta." */
export function datasEmTexto(
  { inicio, dataDoObjetivo }: Pick<Respostas, 'inicio' | 'dataDoObjetivo'>,
  hoje: DataISO,
): string {
  const comeco = diaComData(inicio, hoje);
  if (dataDoObjetivo === null) return `A partir de ${comeco}, sem data final`;
  const total = semanasAte(inicio, dataDoObjetivo);
  const semanas = `${total === 1 ? 'É' : 'São'} ${contar(total, 'semana')}`;
  const curta = diaDaSemana(inicio) > 1 && total > 1 ? ', contando a primeira, que é curta' : '';
  return `De ${comeco}, a ${dataCompleta(dataDoObjetivo, hoje)}. ${semanas}${curta}.`;
}

/** "5 km em 28:00". */
export function tempoEmTexto({ distanciaKm, segundos }: TempoRecente): string {
  return `${distancia(distanciaKm)} em ${tempo(segundos)}`;
}

/** No resumo do setup. */
export function tempoNoResumo(tempoRecente: TempoRecente | null): string {
  return tempoRecente
    ? tempoEmTexto(tempoRecente)
    : 'Sem tempo recente, treinos por esforço e zona';
}

export const FALHA_AO_MONTAR = {
  titulo: 'Não consegui montar o plano',
  texto: 'As suas respostas estão salvas. Tente de novo ou mude alguma delas.',
  botao: 'Tentar de novo',
} as const;

/** "3 corridas por semana", para o leitor de tela nos botões de 1 a 7. */
export function corridasFaladas(quantas: number): string {
  return `${numero(quantas)} ${quantas === 1 ? 'corrida' : 'corridas'} por semana`;
}
