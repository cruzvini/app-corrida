// Em que dias se corre e quais dias o objetivo protege: RN-14, RN-20 e RN-23.
import { diaDaSemana, diasEntre, domingoDe, segundaDe, somarDias } from './datas';
import { arredondar } from './numeros';
import { DIAS_DE_CORRIDA, POLIMENTO } from './parametros';
import type { DataISO, Respostas, Semana } from './tipos';

export type Quadro = Pick<Semana, 'numero' | 'inicio' | 'fim'>;

type DadosDosDias = Pick<Respostas, 'corridasPorSemana' | 'inicio' | 'dataDoObjetivo'>;

const DIAS_DA_SEMANA = 7;

/** A semana 1 parcial, que não conta como semana cheia. */
export function ehDeEntrada(inicio: DataISO): boolean {
  return diaDaSemana(inicio) !== 1;
}

export function primeiraSegundaCheia(inicio: DataISO): DataISO {
  return ehDeEntrada(inicio) ? somarDias(segundaDe(inicio), DIAS_DA_SEMANA) : inicio;
}

export function quadro(numero: number, inicio: DataISO, dataDoObjetivo: DataISO | null): Quadro {
  const domingo = domingoDe(inicio);
  const acabaAntes = dataDoObjetivo !== null && dataDoObjetivo < domingo;
  return { numero, inicio, fim: acabaAntes ? dataDoObjetivo : domingo };
}

/** Todas as semanas até o objetivo. A primeira começa no dia de início; as outras, na segunda. */
export function quadrosAte(numero: number, inicio: DataISO, dataDoObjetivo: DataISO): Quadro[] {
  const quadros: Quadro[] = [];
  for (let dia = inicio; dia <= dataDoObjetivo; dia = somarDias(domingoDe(dia), 1)) {
    quadros.push(quadro(numero + quadros.length, dia, dataDoObjetivo));
  }
  return quadros;
}

/** Quantas corridas, ou vezes de uma atividade, cabem em `dias` da semana de entrada (RN-14). */
export function proporcao(porSemana: number, dias: number): number {
  return arredondar((porSemana * dias) / DIAS_DA_SEMANA);
}

function diasDaPrimeiraSemana(inicio: DataISO, corridas: number): DataISO[] {
  const dias = diasEntre(inicio, domingoDe(inicio)) + 1;
  const quantas = Math.max(1, proporcao(corridas, dias));
  return Array.from({ length: quantas }, (_, i) =>
    somarDias(inicio, quantas === 1 ? 0 : arredondar((i * (dias - 1)) / (quantas - 1))),
  );
}

export function ehVespera(data: DataISO, dataDoObjetivo: DataISO | null): boolean {
  return dataDoObjetivo !== null && diasEntre(data, dataDoObjetivo) === 1;
}

/** Dentro dos 3 dias antes do objetivo, em que perna e treino puxado não entram. */
export function pertoDoObjetivo(data: DataISO, dataDoObjetivo: DataISO | null): boolean {
  if (dataDoObjetivo === null) return false;
  const faltam = diasEntre(data, dataDoObjetivo);
  return faltam > 0 && faltam <= POLIMENTO.diasSemPerna;
}

/**
 * Dias de corrida da semana, sem contar o do objetivo. A véspera fica livre, com duas exceções:
 * o dia de início sempre tem corrida (P-09), e quem corre 1 vez por semana antecipa um dia para
 * a semana não ficar sem nenhuma (P-10).
 */
export function diasDeCorrida(semana: Quadro, respostas: DadosDosDias): DataISO[] {
  const { corridasPorSemana, inicio, dataDoObjetivo } = respostas;
  const primeira = semana.inicio === inicio;
  const segunda = segundaDe(semana.inicio);
  const dias = primeira
    ? diasDaPrimeiraSemana(inicio, corridasPorSemana)
    : DIAS_DE_CORRIDA[corridasPorSemana]!.map((dia) => somarDias(segunda, dia - 1));
  if (dataDoObjetivo === null) return dias;

  const livres = dias.filter(
    (dia) => dia < dataDoObjetivo && (dia === inicio || !ehVespera(dia, dataDoObjetivo)),
  );
  const semNenhuma = livres.length === 0 && dataDoObjetivo > semana.fim;
  return semNenhuma ? [somarDias(dataDoObjetivo, -2)] : livres;
}
