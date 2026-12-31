// A estrutura do plano: que semanas ele tem e quanto se corre em cada uma (RN-14 a RN-22 e RN-29).
// Serve à geração, à virada da semana e à mudança de data (ADR 0245).
import { montarCaminhada } from './blocos';
import { diaDaSemana, domingoDe, somarDias } from './datas';
import { diasDeCorrida, ehDeEntrada, ehVespera, quadro, quadrosAte, type Quadro } from './dias';
import { arredondar, kmParaBaixo, somarKm } from './numeros';
import {
  CORRIDA_MINIMA_KM,
  DESCARGA,
  ETAPAS,
  FASES,
  ORDEM_DAS_FASES,
  PASSO_KM,
  POLIMENTO,
  PROGRESSAO_DO_LONGAO,
  RECUPERACAO,
  RISCO,
  SEM_OBJETIVO,
  SEMANAS_MINIMAS,
} from './parametros';
import {
  acabaNaCaminhada,
  cicloDaDescarga,
  etapasAPartirDe,
  leveDoLongao,
  pontoDePartida,
  semanasPorEtapa,
} from './partida';
import { picoDeCompletar, picoDoPlano } from './pico';
import { antesDaVolta, emRecuperacao, leveComTeto } from './recuperacao';
import type { DataISO, Fase, Nivel, Respostas, Semana } from './tipos';

/** Onde a pessoa está na sequência, para o plano continuar dali. */
export interface Ponto {
  /** Etapas que faltam, uma por semana. */
  readonly etapas: readonly number[];
  readonly longaoKm: number;
  /** Leve da última semana de carga, sem o teto da volta. Nula no começo. */
  readonly leveKm: number | null;
  /** A mesma, como a semana a teve: é dela que saem a descarga e o polimento (RN-113). */
  readonly leveComTetoKm: number | null;
  /** Semanas de carga desde a última descarga. */
  readonly cargasSeguidas: number;
  /** A próxima semana de carga usa `longaoKm`, em vez do passo seguinte. */
  readonly comecaNele: boolean;
}

type Carga = Pick<Semana, 'tipo' | 'etapa' | 'longaoKm' | 'leveKm' | 'leveSemTetoKm'>;

// --- Longão (RN-16, RN-18 e RN-19) ---------------------------------------------------------------

/** O maior longão permitido depois de uma corrida desse tamanho: 10%, ou 0,5 km. */
export function passoMaximo(corridaKm: number): number {
  return kmParaBaixo(Math.max(corridaKm * (1 + PROGRESSAO_DO_LONGAO), corridaKm + PASSO_KM));
}

/** De uma distância até o pico, no passo máximo. Quem já passou do pico fica onde está. */
export function passosDoLongao(deKm: number, picoKm: number): number[] {
  const passos = [deKm];
  for (let atual = deKm; atual < picoKm;) {
    atual = Math.min(passoMaximo(atual), picoKm);
    passos.push(atual);
  }
  return passos;
}

/** RN-19: estica a sequência repetindo passos, com o último no fim; sem espaço, para onde der. */
export function distribuir<T>(passos: readonly T[], semanas: number): T[] {
  if (semanas <= passos.length) return passos.slice(0, Math.max(0, semanas));
  return Array.from(
    { length: semanas },
    (_, i) => passos[arredondar((i * (passos.length - 1)) / (semanas - 1))]!,
  );
}

// --- Descarga e polimento (RN-17 e RN-20) --------------------------------------------------------

/** Quais semanas são descarga. A que cairia na última, logo antes do polimento, vira carga. */
function marcarDescargas(semanas: number, ciclo: number, cargasSeguidas: number): boolean[] {
  let seguidas = cargasSeguidas;
  return Array.from({ length: semanas }, (_, i) => {
    const descarga = seguidas >= ciclo - 1 && i < semanas - 1;
    seguidas = descarga ? 0 : seguidas + 1;
    return descarga;
  });
}

function reduzir(distanciaKm: number, fracao: number): number {
  return Math.max(CORRIDA_MINIMA_KM, kmParaBaixo(distanciaKm * fracao));
}

/** Semanas de polimento, contando a do objetivo. */
export function semanasDePolimento(respostas: Respostas): number {
  if (acabaNaCaminhada(respostas)) return 0;
  const { semanas } = POLIMENTO.semanas.find(({ ateKm }) => respostas.distanciaKm! <= ateKm)!;
  return semanas + (diaDaSemana(respostas.dataDoObjetivo!) <= POLIMENTO.ultimoDiaQueSoma ? 1 : 0);
}

// --- Fases (RN-21) -------------------------------------------------------------------------------

function faseDaPosicao(
  posicao: number,
  total: number,
  caminhou: boolean,
  etapa: number | null,
): Fase {
  const { especifica, construcao, minimoDeSemanas } = FASES;
  if (total < minimoDeSemanas) return 'base';
  if (caminhou) return etapa === null ? 'construcao' : 'base';
  const naEspecifica = Math.min(especifica.maximo, arredondar(total * especifica.fracao));
  const naConstrucao = Math.min(construcao.maximo, arredondar(total * construcao.fracao));
  if (posicao >= total - naEspecifica) return 'especifica';
  return posicao >= total - naEspecifica - naConstrucao ? 'construcao' : 'base';
}

/** Mudar o plano no meio nunca volta uma fase. */
function semVoltarFase(fase: Fase, anterior: Fase | null | undefined): Fase {
  const minima = Math.min(ORDEM_DAS_FASES.indexOf(anterior ?? 'base'), 2);
  return ORDEM_DAS_FASES[Math.max(minima, ORDEM_DAS_FASES.indexOf(fase))]!;
}

// --- Semana --------------------------------------------------------------------------------------

export function distanciaDaEtapaKm(etapa: number): number {
  return montarCaminhada(etapa).distanciaKm!;
}

/** Junta os dias às distâncias: quantas corridas e qual volume. */
export function montarSemana(
  dias: Quadro,
  carga: Carga & { readonly fase: Fase | null },
  respostas: Respostas,
): Semana {
  const { dataDoObjetivo, corridasPorSemana, distanciaKm } = respostas;
  const corridas = diasDeCorrida(dias, respostas);
  const temObjetivo = dataDoObjetivo !== null && dataDoObjetivo <= dias.fim;
  const temLongao =
    carga.longaoKm !== null &&
    (corridasPorSemana === 1 || corridas.includes(domingoDe(dias.inicio)));
  const longaoKm = temLongao ? carga.longaoKm : null;
  const leves = temLongao ? corridas.slice(0, -1) : corridas;
  const naVespera = carga.etapa === null && leves.some((dia) => ehVespera(dia, dataDoObjetivo));
  return {
    numero: dias.numero,
    inicio: dias.inicio,
    fim: dias.fim,
    tipo: carga.tipo,
    fase: carga.fase,
    etapa: carga.etapa,
    longaoKm,
    leveKm: carga.leveKm,
    ...(carga.leveSemTetoKm === undefined ? {} : { leveSemTetoKm: carga.leveSemTetoKm }),
    corridas: corridas.length + (temObjetivo ? 1 : 0),
    volumeKm: somarKm([
      longaoKm,
      ...leves.map(() => carga.leveKm),
      naVespera ? CORRIDA_MINIMA_KM - carga.leveKm : null,
      temObjetivo ? distanciaKm : null,
    ]),
    treinos: null,
    replanejada: false,
    maisLeve: false,
    retomada: false,
    limiteRecusadoKm: null,
  };
}

function semanaDeEtapa(tipo: Semana['tipo'], etapa: number): Carga {
  return { tipo, etapa, longaoKm: null, leveKm: distanciaDaEtapaKm(etapa) };
}

function semanaDeDescarga(longaoKm: number, leveKm: number): Carga {
  const longao = reduzir(longaoKm, DESCARGA.longao);
  return {
    tipo: 'descarga',
    etapa: null,
    longaoKm: longao,
    leveKm: Math.min(longao, reduzir(leveKm, DESCARGA.leve)),
  };
}

function semanaDeEntrada(respostas: Respostas): Carga {
  const { etapa, longaoKm } = pontoDePartida(respostas);
  if (etapa !== null) return semanaDeEtapa('entrada', etapa);
  return {
    tipo: 'entrada',
    etapa: null,
    longaoKm: null,
    leveKm: leveDoLongao(longaoKm, respostas.nivel, null),
  };
}

/** RN-41: leves curtas depois de um objetivo, ou a etapa em que a pessoa está. */
function semanaDeRecuperacao({ etapas, longaoKm }: Ponto, nivel: Nivel): Carga {
  const [etapa] = etapas;
  if (etapa !== undefined) return semanaDeEtapa('recuperacao', etapa);
  return {
    tipo: 'recuperacao',
    etapa: null,
    longaoKm: null,
    leveKm: Math.min(RECUPERACAO.leveMaximaKm, leveDoLongao(longaoKm, nivel, null)),
  };
}

function semanaDoObjetivo(leveKm: number): Carga {
  const { leve, maximoKm } = POLIMENTO.semanaDoObjetivo;
  return {
    tipo: 'objetivo',
    etapa: null,
    longaoKm: null,
    leveKm: Math.min(maximoKm, reduzir(leveKm, leve)),
  };
}

/** Semana de polimento a `faltam` semanas da do objetivo (0 = a própria). */
function semanaDePolimento(
  faltam: number,
  semanasAntes: number,
  referencia: { longaoKm: number; leveKm: number },
): Carga {
  if (faltam === 0) return semanaDoObjetivo(referencia.leveKm);
  const fracoes = POLIMENTO.fracoes[semanasAntes as keyof typeof POLIMENTO.fracoes];
  const { longao, leve } = fracoes[semanasAntes - faltam]!;
  const longaoKm = reduzir(referencia.longaoKm, longao);
  return {
    tipo: 'polimento',
    etapa: null,
    longaoKm,
    leveKm: Math.min(longaoKm, reduzir(referencia.leveKm, leve)),
  };
}

/**
 * RN-112: a semana com o teto da volta das leves, se ele a alcança. Antes da volta, a leve é a da
 * recuperação, e vale o que tem (RN-122 e RN-123).
 */
function naVolta(carga: Carga, inicio: DataISO, respostas: Respostas): Carga {
  if (carga.etapa !== null) return carga;
  if (antesDaVolta(inicio, respostas)) {
    return { ...carga, leveKm: Math.min(carga.leveKm, RECUPERACAO.leveMaximaKm) };
  }
  return comLeve(carga, leveComTeto(carga.leveKm, inicio, respostas));
}

/** A mesma semana com a leve menor, guardando a que ela teria (RN-113). */
function comLeve(carga: Carga, leveKm: number): Carga {
  if (leveKm >= carga.leveKm) return carga;
  return { ...carga, leveKm, leveSemTetoKm: carga.leveSemTetoKm ?? carga.leveKm };
}

/**
 * RN-113: a semana de descanso não tem leve maior que a da anterior, se foi o teto que a segurou. Só
 * acontece quando o polimento começa antes de qualquer carga.
 */
function semPassarDaAnterior(carga: Carga, anterior: Carga | undefined): Carga {
  if (carga.etapa !== null || anterior?.leveSemTetoKm === undefined) return carga;
  return comLeve(carga, Math.max(RECUPERACAO.leveMaximaKm, anterior.leveKm));
}

// --- Sequência -----------------------------------------------------------------------------------

function pontoInicial(respostas: Respostas): Ponto {
  const { etapa, longaoKm } = pontoDePartida(respostas);
  return {
    etapas: etapa === null ? [] : etapasAPartirDe(etapa, respostas.corridasPorSemana),
    longaoKm,
    leveKm: null,
    leveComTetoKm: null,
    cargasSeguidas: 0,
    comecaNele: true,
  };
}

/** O que falta depois de `etapa`, já cumprida por `semanas` semanas. */
export function etapasDepoisDe(
  etapa: number,
  semanas: number,
  corridasPorSemana: number,
): number[] {
  return etapasAPartirDe(etapa, corridasPorSemana).slice(
    Math.min(semanas, semanasPorEtapa(corridasPorSemana)),
  );
}

/** De onde o plano continua, olhando as semanas que já existem. */
export function pontoDepoisDe(semanas: readonly Semana[], respostas: Respostas): Ponto {
  const ultima = semanas.findLast(({ tipo }) => tipo === 'carga');
  if (!ultima) return pontoInicial(respostas);
  if (ultima.etapa !== null) {
    const nestaEtapa = semanas.filter(
      ({ tipo, etapa }) => tipo === 'carga' && etapa === ultima.etapa,
    ).length;
    return {
      ...pontoInicial(respostas),
      etapas: etapasDepoisDe(ultima.etapa, nestaEtapa, respostas.corridasPorSemana),
    };
  }
  const antesDasCargas = semanas.findLastIndex(
    ({ tipo, etapa }) => tipo !== 'carga' || etapa !== null,
  );
  return {
    etapas: [],
    longaoKm: ultima.longaoKm!,
    leveKm: ultima.leveSemTetoKm ?? ultima.leveKm,
    leveComTetoKm: ultima.leveKm,
    cargasSeguidas: semanas.length - 1 - antesDasCargas,
    comecaNele: false,
  };
}

/** As semanas antes do polimento, uma por início: etapas, depois cargas e descargas. */
function sequencia(
  inicios: readonly DataISO[],
  ponto: Ponto,
  respostas: Respostas,
): { semanas: Carga[]; longaoKm: number; leveKm: number } {
  const quantas = inicios.length;
  const ultimaEtapa = ETAPAS.length;
  const etapas = acabaNaCaminhada(respostas)
    ? distribuir(ponto.etapas.length > 0 ? ponto.etapas : [ultimaEtapa], quantas)
    : ponto.etapas.slice(0, quantas);
  const semanas: Carga[] = etapas.map((etapa) => semanaDeEtapa('carga', etapa));

  const descargas = marcarDescargas(
    quantas - etapas.length,
    cicloDaDescarga(respostas.idade),
    ponto.cargasSeguidas,
  );
  const cargas = descargas.filter((descarga) => !descarga).length;
  const passos = passosDoLongao(ponto.longaoKm, picoDoPlano(respostas));
  const longoes = ponto.comecaNele
    ? distribuir(passos, cargas)
    : distribuir(passos, cargas + 1).slice(1);

  let longaoKm = ponto.longaoKm;
  let { leveKm, leveComTetoKm } = ponto;
  const leveQueTeve = () => leveComTetoKm ?? leveDoLongao(longaoKm, respostas.nivel, null);
  for (const descarga of descargas) {
    const inicio = inicios[semanas.length]!;
    if (descarga) {
      semanas.push(naVolta(semanaDeDescarga(longaoKm, leveQueTeve()), inicio, respostas));
      continue;
    }
    longaoKm = longoes.shift() ?? longaoKm;
    leveKm = leveDoLongao(longaoKm, respostas.nivel, leveKm);
    const carga = naVolta({ tipo: 'carga', etapa: null, longaoKm, leveKm }, inicio, respostas);
    leveComTetoKm = carga.leveKm;
    semanas.push(carga);
  }
  return { semanas, longaoKm, leveKm: leveQueTeve() };
}

/** Polimento de quem ainda está caminhando: volta uma etapa (P-11). */
function etapaDoPolimento(feitas: readonly Carga[], ponto: Ponto): number | null {
  if (feitas.some(({ etapa }) => etapa === null) || ponto.etapas.length === 0) return null;
  return Math.max(1, (feitas.at(-1)?.etapa ?? ponto.etapas[0]!) - 1);
}

/** Troca pela recuperação as cargas que caem nela. A do objetivo novo só fica mais leve (RN-41). */
function comRecuperacao(carga: Carga, inicio: DataISO, ponto: Ponto, respostas: Respostas): Carga {
  if (!emRecuperacao(inicio, respostas)) return carga;
  const recuperacao = semanaDeRecuperacao(ponto, respostas.nivel);
  if (carga.tipo !== 'objetivo') return recuperacao;
  return carga.etapa === null && recuperacao.etapa === null
    ? { ...carga, leveKm: Math.min(carga.leveKm, recuperacao.leveKm) }
    : carga;
}

/** Preenche as semanas `quadros`, a última com o objetivo, a partir de um ponto. */
export function estruturarAte(
  quadros: readonly Quadro[],
  ponto: Ponto,
  antes: readonly Semana[],
  respostas: Respostas,
): Semana[] {
  const polimento = semanasDePolimento(respostas);
  const antesDoPolimento = Math.max(0, quadros.length - polimento);
  // As de recuperação vêm primeiro e empurram a carga: a sequência começa depois delas.
  const naRecuperacao = quadros.filter(({ inicio }) => emRecuperacao(inicio, respostas)).length;
  const recuperando = Math.min(naRecuperacao, antesDoPolimento);
  const comCarga = antesDoPolimento - recuperando;
  const inicios = quadros.slice(recuperando, antesDoPolimento).map(({ inicio }) => inicio);
  const { semanas, longaoKm, leveKm } = sequencia(inicios, ponto, respostas);
  const etapaFinal = etapaDoPolimento(semanas, ponto);

  const cargas = [
    ...Array.from({ length: recuperando }, () => semanaDeRecuperacao(ponto, respostas.nivel)),
    ...semanas,
  ];
  for (let i = antesDoPolimento; i < quadros.length; i++) {
    const faltam = quadros.length - 1 - i;
    const carga =
      etapaFinal === null
        ? semanaDePolimento(faltam, polimento - 1, { longaoKm, leveKm })
        : semanaDeEtapa(faltam === 0 ? 'objetivo' : 'polimento', etapaFinal);
    const { inicio } = quadros[i]!;
    const daqui = naVolta(comRecuperacao(carga, inicio, ponto, respostas), inicio, respostas);
    cargas.push(semPassarDaAnterior(daqui, cargas.at(-1) ?? antes.at(-1)));
  }
  if (polimento === 0) {
    const ultima = cargas.at(-1)!;
    cargas[cargas.length - 1] = { ...ultima, tipo: 'objetivo' };
  }

  // As fases contam as semanas depois da recuperação, que é base (RN-21).
  const contam = antes.filter(({ tipo }) => tipo !== 'recuperacao').length;
  const caminhou =
    antes.some(({ etapa }) => etapa !== null) || cargas.some(({ etapa }) => etapa !== null);
  return quadros.map((dias, i) => {
    const carga = cargas[i]!;
    const posicao = contam + i - recuperando;
    const fase =
      carga.tipo === 'recuperacao'
        ? 'base'
        : i >= antesDoPolimento
          ? 'polimento'
          : semVoltarFase(
              faseDaPosicao(posicao, contam + comCarga, caminhou, carga.etapa),
              antes.at(-1)?.fase,
            );
    return montarSemana(dias, { ...carga, fase }, respostas);
  });
}

/** RN-29: uma semana a mais no plano sem data. `ponto` só quando a sequência foi interrompida. */
function proximaSemData(
  semanas: readonly Semana[],
  respostas: Respostas,
  ponto: Ponto = pontoDepoisDe(semanas, respostas),
): Carga {
  if (ponto.etapas.length > 0) return semanaDeEtapa('carga', ponto.etapas[0]!);
  if (ponto.cargasSeguidas >= cicloDaDescarga(respostas.idade) - 1) {
    return semanaDeDescarga(
      ponto.longaoKm,
      ponto.leveComTetoKm ?? leveDoLongao(ponto.longaoKm, respostas.nivel, null),
    );
  }
  const cargas = semanas.filter(({ tipo, etapa }) => tipo === 'carga' && etapa === null);
  const outra = cargas.findLastIndex(({ longaoKm }) => longaoKm !== ponto.longaoKm);
  const nesteLongao = cargas.length - 1 - outra;
  const teto = Math.min(
    SEM_OBJETIVO.tetoKm[respostas.nivel],
    kmParaBaixo(pontoDePartida(respostas).longaoKm * SEM_OBJETIVO.vezesOInicial),
  );
  const sobe = !ponto.comecaNele && nesteLongao >= SEM_OBJETIVO.semanasDeCargaPorPasso;
  const longaoKm = sobe
    ? Math.max(ponto.longaoKm, Math.min(teto, passoMaximo(ponto.longaoKm)))
    : ponto.longaoKm;
  return {
    tipo: 'carga',
    etapa: null,
    longaoKm,
    leveKm: leveDoLongao(longaoKm, respostas.nivel, ponto.leveKm),
  };
}

/** Acrescenta semanas a um plano sem data até cobrir `ate`. */
export function estenderSemData(
  semanas: readonly Semana[],
  respostas: Respostas,
  ate: DataISO,
  ponto?: Ponto,
): Semana[] {
  const lista = [...semanas];
  let interrompido = ponto;
  while (lista.length === 0 || lista.at(-1)!.fim < ate) {
    const ultima = lista.at(-1);
    const dias = ultima
      ? quadro(ultima.numero + 1, somarDias(ultima.fim, 1), null)
      : quadro(1, respostas.inicio, null);
    const recuperando = emRecuperacao(dias.inicio, respostas);
    const carga = recuperando
      ? semanaDeRecuperacao(interrompido ?? pontoDepoisDe(lista, respostas), respostas.nivel)
      : !ultima && ehDeEntrada(respostas.inicio)
        ? semanaDeEntrada(respostas)
        : proximaSemData(lista, respostas, interrompido);
    if (!recuperando) interrompido = undefined;
    const daVolta = naVolta(carga, dias.inicio, respostas);
    lista.push(montarSemana(dias, { ...daVolta, fase: null }, respostas));
  }
  return lista;
}

/** Até onde o plano sem data já aparece: a semana de `hoje` e as 4 seguintes. */
export function horizonteSemData(hoje: DataISO): DataISO {
  return somarDias(domingoDe(hoje), 7 * SEM_OBJETIVO.semanasAVista);
}

/** A estrutura do plano inteiro, sem os treinos de cada dia. */
export function estruturarPlano(respostas: Respostas): Semana[] {
  const { inicio, dataDoObjetivo } = respostas;
  if (dataDoObjetivo === null) return estenderSemData([], respostas, horizonteSemData(inicio));

  const quadros = quadrosAte(1, inicio, dataDoObjetivo);
  if (!ehDeEntrada(inicio)) return estruturarAte(quadros, pontoInicial(respostas), [], respostas);

  const daEntrada = semanaDeEntrada(respostas);
  const ponto = pontoInicial(respostas);
  const comTeto = (carga: Carga) =>
    naVolta(comRecuperacao(carga, inicio, ponto, respostas), inicio, respostas);
  if (quadros.length === 1) {
    const doObjetivo =
      daEntrada.etapa === null
        ? semanaDoObjetivo(daEntrada.leveKm)
        : semanaDeEtapa('objetivo', daEntrada.etapa);
    const fase = acabaNaCaminhada(respostas) ? 'base' : 'polimento';
    return [montarSemana(quadros[0]!, { ...comTeto(doObjetivo), fase }, respostas)];
  }
  // A de entrada conta nas fases, então a dela sai da mesma conta.
  const primeira = montarSemana(quadros[0]!, { ...comTeto(daEntrada), fase: 'base' }, respostas);
  return [primeira, ...estruturarAte(quadros.slice(1), ponto, [primeira], respostas)];
}

/**
 * Refaz as semanas depois das `mantidas`, até o objetivo ou o mesmo horizonte. Sem `ponto`, o
 * plano continua de onde elas pararam (RN-19, RN-39 e RN-46).
 */
export function reestruturar(
  mantidas: readonly Semana[],
  respostas: Respostas,
  hoje: DataISO,
  ponto: Ponto = pontoDepoisDe(mantidas, respostas),
): Semana[] {
  const ultima = mantidas.at(-1)!;
  const seguinte = somarDias(domingoDe(ultima.fim), 1);
  if (respostas.dataDoObjetivo === null) {
    return estenderSemData(mantidas, respostas, horizonteSemData(hoje), ponto);
  }
  const quadros = quadrosAte(ultima.numero + 1, seguinte, respostas.dataDoObjetivo);
  if (quadros.length === 0) return [...mantidas];
  return [...mantidas, ...estruturarAte(quadros, ponto, mantidas, respostas)];
}

// --- Prazo (RN-09 e RK-1) ------------------------------------------------------------------------

/** Semanas cheias até o longão de pico no passo máximo, com descargas e polimento. */
export function semanasAteOPico(respostas: Respostas): number {
  const { etapas, longaoKm } = pontoInicial(respostas);
  if (acabaNaCaminhada(respostas)) return Math.max(SEMANAS_MINIMAS, etapas.length);
  const cargas = passosDoLongao(longaoKm, picoDeCompletar(respostas)).length;
  const ciclo = cicloDaDescarga(respostas.idade);
  let semanas = cargas;
  while (marcarDescargas(semanas, ciclo, 0).filter((descarga) => !descarga).length < cargas) {
    semanas += 1;
  }
  return Math.max(SEMANAS_MINIMAS, etapas.length + semanas + semanasDePolimento(respostas));
}

/** RK-1: o longão não chega perto do pico. `alcancadoKm` é o que a pessoa já corre hoje. */
export function prazoCurto(
  semanas: readonly Semana[],
  respostas: Respostas,
  alcancadoKm: number,
): boolean {
  if (respostas.dataDoObjetivo === null) return false;
  if (acabaNaCaminhada(respostas)) {
    return !semanas.some(({ etapa }) => etapa === ETAPAS.length);
  }
  const maior = semanas.reduce(
    (atual, { tipo, longaoKm }) => (tipo === 'carga' ? Math.max(atual, longaoKm ?? 0) : atual),
    alcancadoKm,
  );
  return maior < picoDeCompletar(respostas) * RISCO.prazo.fracaoDoPico;
}

/** O que a pessoa já corre no começo do plano, para o RK-1. Zero em quem começa caminhando. */
export function alcancadoNoInicio(respostas: Respostas): number {
  const { etapa, longaoKm } = pontoDePartida(respostas);
  return etapa === null ? longaoKm : 0;
}
