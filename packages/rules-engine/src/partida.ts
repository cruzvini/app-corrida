// De onde o plano parte e o que cada perfil permite: RN-05, RN-15, RN-17, RN-22 e RN-25.
import { kmMaisProximo, kmParaBaixo, limitar } from './numeros';
import {
  CAMINHADA,
  CORRIDA_MINIMA_KM,
  DESCARGA,
  ETAPAS,
  IDADE_CUIDADO,
  LEVE,
  LONGAO_INICIAL_KM,
  QUALIDADE,
} from './parametros';
import type { Nivel, Respostas } from './tipos';

/** Etapa nula: o plano já começa em corrida contínua. */
export interface Partida {
  readonly etapa: number | null;
  /** Primeiro longão: da primeira semana cheia ou, com etapas, da semana seguinte à última. */
  readonly longaoKm: number;
}

/** RN-15 e RN-22, com a RN-46: o histórico do plano atual afrouxa o teto e guarda a etapa. */
export function pontoDePartida({
  nivel,
  corridaMaisLongaKm,
  historico,
}: Pick<Respostas, 'nivel' | 'corridaMaisLongaKm' | 'historico'>): Partida {
  const maiorMarcada = historico?.maiorCorridaKm ?? 0;
  const corrida = nivel === 'naoPraticante' ? maiorMarcada : (corridaMaisLongaKm ?? 0);
  const comecaCaminhando =
    nivel === 'naoPraticante'
      ? corrida < CAMINHADA.longaoDepoisKm
      : nivel === 'iniciante' && corrida < CAMINHADA.inicianteAbaixoDeKm;

  if (comecaCaminhando) {
    const primeira = nivel === 'iniciante' ? CAMINHADA.etapaDoIniciante : 1;
    const etapa = Math.max(primeira, historico?.etapa ?? primeira);
    return {
      etapa: etapa > ETAPAS.length ? null : etapa,
      longaoKm: CAMINHADA.longaoDepoisKm,
    };
  }
  const { min, max } = LONGAO_INICIAL_KM[nivel];
  const teto = Math.max(max, kmParaBaixo(maiorMarcada));
  return { etapa: null, longaoKm: limitar(kmParaBaixo(corrida), min, teto) };
}

/** RN-15 e RN-16: a corrida leve acompanha o longão, sem subir mais de 0,5 km por vez. */
export function leveDoLongao(longaoKm: number, nivel: Nivel, anteriorKm: number | null): number {
  const alvo = limitar(
    kmMaisProximo(longaoKm * LEVE.fracaoDoLongao),
    CORRIDA_MINIMA_KM,
    LEVE.maximoKm[nivel],
  );
  const comPasso = anteriorKm === null ? alvo : Math.min(alvo, anteriorKm + LEVE.passoKm);
  return Math.min(comPasso, longaoKm);
}

function pedeCuidado(idade: number): boolean {
  return idade < IDADE_CUIDADO.menosDe || idade >= IDADE_CUIDADO.aPartirDe;
}

/** De quantas em quantas semanas vem a descarga (RN-17). */
export function cicloDaDescarga(idade: number): number {
  return pedeCuidado(idade) ? DESCARGA.cicloCurto : DESCARGA.ciclo;
}

/** Quantos treinos de qualidade cabem na semana (RN-05 e RN-25). */
export function qualidadesPorSemana({
  nivel,
  idade,
  corridasPorSemana,
}: Pick<Respostas, 'nivel' | 'idade' | 'corridasPorSemana'>): 0 | 1 | 2 {
  if (corridasPorSemana < QUALIDADE.minimoDeCorridas) return 0;
  const duas =
    nivel === 'avancado' && corridasPorSemana >= QUALIDADE.duasAPartirDe && !pedeCuidado(idade);
  return duas ? 2 : 1;
}

export function semanasPorEtapa(corridasPorSemana: number): number {
  return corridasPorSemana <= CAMINHADA.corridasPorSemanaLenta ? 2 : 1;
}

/** Uma etapa por semana, da `etapa` até a última (RN-22). */
export function etapasAPartirDe(etapa: number, corridasPorSemana: number): number[] {
  const semanas = semanasPorEtapa(corridasPorSemana);
  const lista: number[] = [];
  for (let e = etapa; e <= ETAPAS.length; e++) {
    for (let i = 0; i < semanas; i++) lista.push(e);
  }
  return lista;
}

/** Quem começa caminhando e quer até 4 km termina na última etapa, sem longão nem polimento. */
export function acabaNaCaminhada(
  respostas: Pick<Respostas, 'nivel' | 'corridaMaisLongaKm' | 'historico' | 'distanciaKm'>,
): boolean {
  return (
    respostas.distanciaKm !== null &&
    respostas.distanciaKm <= CAMINHADA.objetivoSemLongaoKm &&
    pontoDePartida(respostas).etapa !== null
  );
}
