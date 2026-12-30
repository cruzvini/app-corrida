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
  SEM_OBJETIVO,
} from './parametros';
import { picoDoPlano, type DadosDoPico } from './pico';
import type { Nivel, Respostas } from './tipos';

/** Etapa nula: o plano já começa em corrida contínua. */
export interface Partida {
  readonly etapa: number | null;
  /** Primeiro longão: da primeira semana cheia ou, com etapas, da semana seguinte à última. */
  readonly longaoKm: number;
}

type DadosDaEtapa = Pick<Respostas, 'nivel' | 'corridaMaisLongaKm' | 'historico'>;

/** A corrida de que o plano parte, antes dos limites. Quem não corre só tem a marcada no app. */
function corridaDePartida({ nivel, corridaMaisLongaKm, historico }: DadosDaEtapa): number {
  if (nivel !== 'naoPraticante') return corridaMaisLongaKm ?? 0;
  return historico?.pausa?.km ?? historico?.maiorSemTetoKm ?? historico?.maiorCorridaKm ?? 0;
}

/**
 * RN-122: o plano parte de uma leve contada sem o teto da volta, e de mais do que a maior marcada?
 * Então o número não é uma corrida que a pessoa fez, e nenhum texto pode dizer que é. Corrigido à
 * mão, deixa de ser.
 */
export function parteDeLeveSemTeto(dados: DadosDaEtapa): boolean {
  const { nivel, corridaMaisLongaKm, historico } = dados;
  if (!historico) return false;
  if (nivel === 'naoPraticante') return corridaDePartida(dados) > historico.maiorCorridaKm;
  return (
    historico.partidaSemTetoKm !== undefined && historico.partidaSemTetoKm === corridaMaisLongaKm
  );
}

function correPoucoDemais(dados: DadosDaEtapa): boolean {
  const corrida = corridaDePartida(dados);
  return dados.nivel === 'naoPraticante'
    ? corrida < CAMINHADA.longaoDepoisKm
    : dados.nivel === 'iniciante' && corrida < CAMINHADA.inicianteAbaixoDeKm;
}

/** RN-22, com a RN-46: em que etapa o plano começa. Nula na corrida contínua. */
export function etapaDaPartida(dados: DadosDaEtapa): number | null {
  if (!correPoucoDemais(dados)) return null;
  const primeira = dados.nivel === 'iniciante' ? CAMINHADA.etapaDoIniciante : 1;
  const etapa = Math.max(primeira, dados.historico?.etapa ?? primeira);
  return etapa > ETAPAS.length ? null : etapa;
}

/**
 * RN-15: o teto do nível. Corrida marcada no app o levanta, até o pico do plano novo ou, sem
 * objetivo definido, até o teto da RN-29. Depois de um objetivo, só a que ainda estiver nos 28 dias
 * quando os longões voltarem.
 */
export function tetoDaPartida(respostas: DadosDaPartida): number {
  const { nivel, distanciaKm, historico } = respostas;
  const { max } = LONGAO_INICIAL_KM[nivel];
  const marcada = kmParaBaixo(
    historico?.maiorNaVoltaKm ?? historico?.maiorSemTetoKm ?? historico?.maiorCorridaKm ?? 0,
  );
  if (marcada <= max) return max;
  const pico = distanciaKm === null ? SEM_OBJETIVO.tetoKm[nivel] : picoDoPlano(respostas);
  return Math.max(max, Math.min(marcada, pico));
}

/** O que decide de onde o plano parte. */
export type DadosDaPartida = DadosDaEtapa & DadosDoPico;

/** RN-15 e RN-22. */
export function pontoDePartida(respostas: DadosDaPartida): Partida {
  const etapa = etapaDaPartida(respostas);
  const { nivel, historico } = respostas;
  // Quem acabou as etapas parte de 4 km, a não ser que uma pausa mande partir de menos.
  const depoisDasEtapas = correPoucoDemais(respostas) && !historico?.pausa;
  if (etapa !== null || depoisDasEtapas) return { etapa, longaoKm: CAMINHADA.longaoDepoisKm };
  const { min } = LONGAO_INICIAL_KM[nivel];
  return {
    etapa,
    longaoKm: limitar(kmParaBaixo(corridaDePartida(respostas)), min, tetoDaPartida(respostas)),
  };
}

/**
 * O longão de que o plano parte como corrida feita, para os textos: se veio de uma leve sem o teto,
 * no máximo a maior marcada (RN-122). Zero na corrida e caminhada.
 */
export function partidaReal(respostas: DadosDaPartida): number {
  const { etapa, longaoKm } = pontoDePartida(respostas);
  if (etapa !== null) return 0;
  return parteDeLeveSemTeto(respostas)
    ? Math.min(longaoKm, respostas.historico!.maiorCorridaKm)
    : longaoKm;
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
  respostas: DadosDaEtapa & Pick<Respostas, 'distanciaKm'>,
): boolean {
  return (
    respostas.distanciaKm !== null &&
    respostas.distanciaKm <= CAMINHADA.objetivoSemLongaoKm &&
    etapaDaPartida(respostas) !== null
  );
}
