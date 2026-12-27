// O Hoje e o detalhe em palavras: treino feito, próximo treino, descanso, começo e fim do plano,
// pendentes e situação (2-ux.md, "Hoje" e "Detalhe do treino").
import {
  diasEntre,
  type BalancoDoPlano,
  type DataISO,
  type Respostas,
  type ResumoDoTreino,
  type Situacao,
  type Treino,
} from '@app-corrida/rules-engine';

import { dataCompleta, diaDeOrigem, diaEmFrase } from './datas';
import { falar, juntar } from './falar';
import { contar, distancia, maiuscula, NBSP, numero, osKm, pace, tempo } from './formatos';
import { NOME_NA_FAIXA } from './nomesCurtos';
import type { ContaDaSemana } from './semanas';
import { medidaEmTexto, NOME_DO_TIPO, nomeDoTreino, treinoNaFrase } from './treinos';

export const NOME_DA_SITUACAO: Readonly<Record<Situacao, string>> = {
  previsto: 'Previsto',
  feito: 'Feito',
  naoFeito: 'Não feito',
  pendente: 'Sem resposta',
};

/** As mesmas palavras, pelas situações que a tela usa. */
export const NOMES_DAS_SITUACOES = {
  ...NOME_DA_SITUACAO,
  semResposta: NOME_DA_SITUACAO.pendente,
} as const;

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

/** Antes do início, quando o título já diz o dia: "Primeiro treino: leve 5 km". */
export function primeiroTreino(treino: ResumoDoTreino): string {
  return `Primeiro treino: ${treinoNaFrase(treino)}`;
}

/** "Amanhã, longão 11 km", numa linha dos pendentes. */
export function treinoComDia(treino: NoDia, hoje: DataISO): string {
  return maiuscula(diaETreino(treino, hoje));
}

/** No treino feito: "Na semana: 2 de 4 corridas, 12 de 23 km." */
export function semanaNoFeito(conta: ContaDaSemana): string {
  const { corridasFeitas: feitas, corridas, feitoKm, previstoKm, porTempo } = conta;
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

/** Embaixo do nome da outra atividade: responde à pergunta do dia (RN-88). */
export const HOJE_SEM_CORRIDA = 'Hoje não tem corrida.';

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

/** Em cima da data, maior: "Seu plano começa" / "segunda, 4 jan". */
export const SEU_PLANO_COMECA = 'Seu plano começa';

/** "Falta 1 dia" ou "Faltam 3 dias". */
export function faltam(hoje: DataISO, data: DataISO): string {
  const dias = diasEntre(hoje, data);
  return `${dias === 1 ? 'Falta' : 'Faltam'} ${contar(dias, 'dia')}`;
}

/**
 * "Foram 13 semanas até os 10 km, com 38 de 46 treinos e 214 km." Se houve corrida e caminhada, a
 * distância seria em parte estimada, e não entra.
 */
export function resumoDoConcluido(
  { semanas, treinos, treinosFeitos, km }: BalancoDoPlano,
  distanciaKm: number,
  comCaminhada: boolean,
): string {
  const verbo = semanas === 1 ? 'Foi' : 'Foram';
  const dosTreinos = `${treinosFeitos} de${NBSP}${contar(treinos, 'treino')}`;
  const total = comCaminhada ? '' : ` e ${distancia(km)}`;
  return `${verbo} ${contar(semanas, 'semana')} até ${osKm(distanciaKm)}, com ${dosTreinos}${total}.`;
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

type NoDiaDaFaixa = { readonly treino: ResumoDoTreino; readonly situacao: Situacao };

/** "Limiar, 7,5 quilômetros, treino puxado", com o nome completo, e não o da faixa. */
function treinoNaFaixaFalado(treino: ResumoDoTreino): string {
  const ehObjetivo = treino.tipo === 'objetivo';
  const nome = ehObjetivo ? 'Dia do objetivo' : NOME_DO_TIPO[treino.tipo];
  const puxado = !ehObjetivo && NOME_NA_FAIXA[treino.tipo].tom === 'puxada' && 'treino puxado';
  return falar([nome, medidaEmTexto(treino), puxado].filter(Boolean).join(', '));
}

export const PLANO_POR_COMECAR = 'O plano ainda não começou';

/**
 * Um dia da faixa: data, o que há, se é puxado e a situação. "Hoje, terça, 22 de dezembro. Leve,
 * 5 quilômetros. Previsto" ou, com dois treinos, "Leve, 5 quilômetros, feito. Superiores, não feito".
 */
export function diaFalado(
  data: DataISO,
  treinos: readonly NoDiaDaFaixa[],
  hoje: DataISO,
  semTreino = 'Descanso',
): string {
  const dia = dataCompleta(data, hoje);
  const doDia =
    treinos.length === 1
      ? treinos.flatMap(({ treino, situacao }) => [
          treinoNaFaixaFalado(treino),
          NOME_DA_SITUACAO[situacao],
        ])
      : treinos.map(
          ({ treino, situacao }) =>
            `${treinoNaFaixaFalado(treino)}, ${NOME_DA_SITUACAO[situacao].toLocaleLowerCase('pt-BR')}`,
        );
  return juntar([
    falar(data === hoje ? `Hoje, ${dia}` : maiuscula(dia)),
    ...(doDia.length > 0 ? doDia : [semTreino]),
  ]);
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
    ? `Veio de ${diaDeOrigem(treino.antes.data, hoje)}.`
    : null;
}
