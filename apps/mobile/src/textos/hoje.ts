// O Hoje e o detalhe em palavras: treino feito, próximo treino, descanso, começo e fim do plano,
// pendentes e situação (2-ux.md, "Hoje" e "Detalhe do treino").
import type {
  DataISO,
  Respostas,
  ResumoDoTreino,
  Situacao,
  Treino,
} from '@app-corrida/rules-engine';

import { diasEntre } from './calendario';
import { dataCompleta, diaEmFrase } from './datas';
import { falar } from './falar';
import { contar, distancia, maiuscula, NBSP, numero, pace, tempo } from './formatos';
import type { ContaDaSemana } from './semanas';
import { nomeDoTreino, treinoFalado, treinoNaFrase } from './treinos';

export const NOME_DA_SITUACAO: Readonly<Record<Situacao, string>> = {
  previsto: 'Previsto',
  feito: 'Feito',
  naoFeito: 'Não feito',
  pendente: 'Sem resposta',
};

/** Embaixo da situação, no detalhe. */
export function apoioDaSituacao(situacao: Situacao, futuro: boolean): string | null {
  if (situacao === 'pendente') return 'O dia passou e o plano não sabe se você fez.';
  if (situacao === 'naoFeito') return 'Tudo bem. Não precisa compensar.';
  if (situacao === 'previsto' && futuro) {
    return 'Dá para marcar como feito no dia. Para adiantar, toque em Mudar treino.';
  }
  return null;
}

type NoDia = Pick<Treino, 'data' | keyof ResumoDoTreino>;

/** "sexta, leve 5 km". */
function diaETreino(treino: NoDia, hoje: DataISO): string {
  return `${diaEmFrase(treino.data, hoje)}, ${treinoNaFrase(treino)}`;
}

/** "Próximo treino: sexta, leve 5 km". */
export function proximoTreino(treino: NoDia, hoje: DataISO): string {
  return `Próximo treino: ${diaETreino(treino, hoje)}`;
}

/** Em duas linhas, no descanso: "Amanhã, longão 11 km". */
export function treinoComDia(treino: NoDia, hoje: DataISO): string {
  return maiuscula(diaETreino(treino, hoje));
}

/** No treino feito: "Na semana: 2 de 4 corridas, 12 de 23 km." */
export function semanaNoFeito(conta: ContaDaSemana): string {
  const { feitas, corridas, feitoKm, previstoKm, porTempo } = conta;
  if (feitas >= corridas) {
    const total = contar(corridas, 'corrida');
    return `Semana completa: ${total}${porTempo ? '' : ` e ${distancia(previstoKm)}`}.`;
  }
  const quantas = `Na semana: ${feitas} de${NBSP}${contar(corridas, 'corrida')}`;
  return porTempo
    ? `${quantas}.`
    : `${quantas}, ${numero(feitoKm)} de${NBSP}${distancia(previstoKm)}.`;
}

export function chegouAoObjetivo(distanciaKm: number): string {
  return `Você chegou ${osKm(distanciaKm).replace(/^o/, 'ao')}.`;
}

/** "os 10 km", "o 1 km". */
function osKm(distanciaKm: number): string {
  return `${distanciaKm < 2 ? 'o' : 'os'} ${distancia(distanciaKm)}`;
}

/** No treino não feito: "Tudo bem. O próximo é sexta, leve 5 km." */
export function textoDoNaoFeito(proximo: NoDia | null, hoje: DataISO): string {
  return proximo ? `Tudo bem. O próximo é ${diaETreino(proximo, hoje)}.` : 'Tudo bem.';
}

/** Dia do objetivo: "Meta de 56:50, ritmo de 5:41/km". Nula sem meta. */
export function metaDoDia({
  metaSegundos,
  distanciaKm,
}: Pick<Respostas, 'metaSegundos' | 'distanciaKm'>): string | null {
  if (metaSegundos === null || distanciaKm === null) return null;
  return `Meta de ${tempo(metaSegundos)}, ritmo de ${pace(metaSegundos / distanciaKm)}/km`;
}

export const CONSELHO_DO_OBJETIVO = 'Comece mais devagar do que dá vontade.';

/** "Seu plano começa segunda, 4 jan". */
export function comecoDoPlano(inicio: DataISO, hoje: DataISO): string {
  return `Seu plano começa ${dataCompleta(inicio, hoje)}`;
}

/** "Primeiro treino: leve 5 km". */
export function primeiroTreino(treino: ResumoDoTreino): string {
  return `Primeiro treino: ${treinoNaFrase(treino)}`;
}

/** "Falta 1 dia" ou "Faltam 3 dias". */
export function faltam(hoje: DataISO, data: DataISO): string {
  const dias = diasEntre(hoje, data);
  return `${dias === 1 ? 'Falta' : 'Faltam'} ${contar(dias, 'dia')}`;
}

export interface ContaDoPlano {
  readonly semanas: number;
  readonly feitos: number;
  readonly treinos: number;
  readonly feitoKm: number;
  /** Teve corrida e caminhada: a distância seria em parte estimada, e não entra. */
  readonly porTempo: boolean;
}

/** "Foram 13 semanas até os 10 km, com 38 de 46 treinos e 214 km." */
export function resumoDoConcluido(conta: ContaDoPlano, distanciaKm: number): string {
  const { semanas, feitos, treinos, feitoKm, porTempo } = conta;
  const verbo = semanas === 1 ? 'Foi' : 'Foram';
  const dosTreinos = `${feitos} de${NBSP}${contar(treinos, 'treino')}`;
  const km = porTempo ? '' : ` e ${distancia(feitoKm)}`;
  return `${verbo} ${contar(semanas, 'semana')} até ${osKm(distanciaKm)}, com ${dosTreinos}${km}.`;
}

// --- Pendentes -----------------------------------------------------------------------------------

export function tituloDosPendentes(quantos: number): string {
  return quantos === 1 ? 'Você fez este treino?' : 'Você fez estes treinos?';
}

/** "Fiz, leve 5 quilômetros de ontem". */
export function respostaFalada(resposta: string, treino: NoDia, hoje: DataISO): string {
  return falar(`${resposta}, ${treinoNaFrase(treino)} de ${diaEmFrase(treino.data, hoje)}`);
}

/** "Mudar treino, leve 5 quilômetros, hoje". */
export function mudarTreinoFalado(treino: NoDia, hoje: DataISO): string {
  return falar(`Mudar treino, ${treinoNaFrase(treino)}, ${diaEmFrase(treino.data, hoje)}`);
}

export function marcarComoFeitoFalado(treino: ResumoDoTreino): string {
  return falar(`Marcar ${treinoNaFrase(treino)} como feito`);
}

/** "Sexta, 25 de dezembro, leve, 5 quilômetros, sem resposta". Hoje começa com "Hoje". */
export function diaFalado(
  data: DataISO,
  treinos: readonly { readonly treino: ResumoDoTreino; readonly situacao: Situacao }[],
  hoje: DataISO,
  semTreino = 'descanso',
): string {
  const dia = dataCompleta(data, hoje);
  const doDia = treinos.map(({ treino, situacao }) =>
    situacao === 'previsto'
      ? treinoFalado(treino)
      : `${treinoFalado(treino)}, ${NOME_DA_SITUACAO[situacao].toLocaleLowerCase('pt-BR')}`,
  );
  return [
    falar(data === hoje ? `Hoje, ${dia}` : maiuscula(dia)),
    ...(doDia.length > 0 ? doDia : [semTreino]),
  ].join(', ');
}

// --- Nota do treino que mudou --------------------------------------------------------------------

function mesmaMedida(a: ResumoDoTreino, b: ResumoDoTreino): boolean {
  return nomeDoTreino(a) === nomeDoTreino(b);
}

/** No Hoje: "Era longão 12 km." Nula quando só mudou de dia ou não mudou. */
export function notaDoQueEra(treino: Treino): string | null {
  return treino.antes && !mesmaMedida(treino.antes, treino)
    ? `Era ${treinoNaFrase(treino.antes)}.`
    : null;
}

/** "Veio de quarta." */
export function notaDeOnde(treino: Treino, hoje: DataISO): string | null {
  return treino.antes && treino.antes.data !== treino.data
    ? `Veio de ${diaEmFrase(treino.antes.data, hoje)}.`
    : null;
}
