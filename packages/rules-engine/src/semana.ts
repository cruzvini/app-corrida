// Os treinos de uma semana: tipo de cada corrida, dia das outras atividades e blocos
// (RN-14, RN-20 e RN-23 a RN-26).
import { alocar, type Alocacao, type DiaDaSemana } from './alocacao';
import { montarCaminhada, montarCorrida, type Corrida } from './blocos';
import { diaDaSemana, diasDe, diasEntre, domingoDe, segundaDe, somarDias } from './datas';
import { diasDeCorrida, ehVespera, pertoDoObjetivo, proporcao, quadro, type Quadro } from './dias';
import {
  ATIVIDADES,
  CORRIDA_MINIMA_KM,
  DIAS_DE_QUALIDADE,
  OBJETIVO_LONGO_KM,
  QUALIDADE,
  SEMANA,
} from './parametros';
import { acabaNaCaminhada, qualidadesPorSemana } from './partida';
import { antesDosFortes, emRecuperacao } from './recuperacao';
import { semTeto } from './treinos';
import type {
  AtividadesPorSemana,
  DataISO,
  Respostas,
  Semana,
  TipoDeAtividade,
  TipoDeTreino,
  Treino,
} from './tipos';

export type Qualidade = 'progressivo' | 'limiar' | 'intervalado' | 'ritmoDoObjetivo';

const QUALIDADES: ReadonlySet<string> = new Set<Qualidade>([
  'progressivo',
  'limiar',
  'intervalado',
  'ritmoDoObjetivo',
]);

export function ehQualidade(tipo: TipoDeTreino): tipo is Qualidade {
  return QUALIDADES.has(tipo);
}

export function ehPuxado(tipo: TipoDeTreino): boolean {
  return ehQualidade(tipo) || tipo === 'longao' || tipo === 'objetivo';
}

export function ehCorrida(tipo: TipoDeTreino): boolean {
  return !(ATIVIDADES as readonly string[]).includes(tipo);
}

// --- Qualidade (RN-25 e RN-29) -------------------------------------------------------------------

/**
 * RN-25 e RN-65: a semana só tem leves e longão? São as 2 primeiras do plano; depois de um objetivo
 * longo, contam de quando os longões voltam, porque a recuperação não é adaptação (P-140). Vale o que
 * acabar por último: o plano pode começar logo antes da volta (RN-123).
 */
function semForte(semana: Semana, semanas: readonly Semana[], respostas: Respostas): boolean {
  const veioDeLongo = (respostas.historico?.objetivo?.distanciaKm ?? 0) > OBJETIVO_LONGO_KM;
  const recuperando = semanas.filter(({ tipo }) => tipo === 'recuperacao').length;
  return (
    semana.numero <= QUALIDADE.semanasSem + (veioDeLongo ? recuperando : 0) ||
    antesDosFortes(semana.inicio, respostas)
  );
}

function cargasAntes(semana: Semana, semanas: readonly Semana[], serve: (s: Semana) => boolean) {
  return semanas.filter(
    (s) => s.numero < semana.numero && s.tipo === 'carga' && s.etapa === null && serve(s),
  ).length;
}

function qualidadesSemData(ordem: number, quantas: number, comecando: boolean): Qualidade[] {
  if (comecando) return ordem % 2 === 0 ? ['progressivo'] : [];
  const rodizio: readonly Qualidade[] = ['progressivo', 'limiar', 'intervalado'];
  return Array.from({ length: quantas }, (_, i) => rodizio[(ordem * quantas + i) % 3]!);
}

/** Tipos de qualidade da semana, na ordem dos dias. */
export function qualidadesDaSemana(
  semana: Semana,
  semanas: readonly Semana[],
  respostas: Respostas,
): Qualidade[] {
  const quantas = qualidadesPorSemana(respostas);
  const semQualidade = (s: Semana) => semForte(s, semanas, respostas);
  if (quantas === 0 || semQualidade(semana) || semana.etapa !== null || semana.retomada) {
    return [];
  }
  const { nivel, objetivo } = respostas;
  const comecando = nivel === 'naoPraticante' || nivel === 'iniciante';
  const melhorar = objetivo === 'melhorarTempo';

  if (semana.tipo === 'objetivo') {
    return melhorar && !emRecuperacao(semana.inicio, respostas) ? ['ritmoDoObjetivo'] : [];
  }
  if (semana.tipo === 'polimento') return comecando ? [] : ['limiar'];
  if (semana.tipo !== 'carga') return [];

  if (semana.fase === null) {
    const ordem = cargasAntes(semana, semanas, (s) => !semQualidade(s));
    return qualidadesSemData(ordem, quantas, comecando);
  }
  if (comecando) return semana.fase === 'base' ? [] : ['progressivo'];
  if (semana.fase === 'base') return quantas === 2 ? ['progressivo', 'limiar'] : ['progressivo'];
  if (quantas === 2) return ['limiar', melhorar ? 'intervalado' : 'progressivo'];
  if (semana.fase === 'construcao') return ['limiar'];
  const alternar: readonly Qualidade[] = melhorar
    ? ['intervalado', 'limiar']
    : ['limiar', 'progressivo'];
  return [alternar[cargasAntes(semana, semanas, (s) => s.fase === semana.fase) % 2]!];
}

/** Em "Melhorar o tempo", o longão das semanas ímpares da específica acaba moderado (RN-26). */
function longaoAcabaModerado(
  semana: Semana,
  semanas: readonly Semana[],
  { objetivo, nivel }: Respostas,
): boolean {
  if (objetivo !== 'melhorarTempo' || semana.fase !== 'especifica' || semana.tipo !== 'carga') {
    return false;
  }
  if (nivel === 'naoPraticante' || nivel === 'iniciante') return false;
  const posicao = semanas.filter(
    ({ numero, fase }) => numero <= semana.numero && fase === 'especifica',
  ).length;
  return posicao % 2 === 1;
}

// --- Dias ----------------------------------------------------------------------------------------

interface CorridaNoDia {
  readonly data: DataISO;
  readonly tipo: 'leve' | 'longao' | 'objetivo' | 'corridaECaminhada' | Qualidade;
}

function comQualidades(
  corridas: readonly CorridaNoDia[],
  semana: Quadro,
  qualidades: readonly Qualidade[],
  semanas: readonly Semana[],
  respostas: Respostas,
): CorridaNoDia[] {
  if (qualidades.length === 0) return [...corridas];
  const segunda = segundaDe(semana.inicio);
  const porSemana = qualidadesPorSemana(respostas);
  const posicoes = (DIAS_DE_QUALIDADE[porSemana]?.[respostas.corridasPorSemana] ?? []).map((dia) =>
    somarDias(segunda, dia - 1),
  );
  const nesteDia = new Map<DataISO, Qualidade>();
  if (qualidades[0] === 'ritmoDoObjetivo') {
    // Segunda-feira só serve se o domingo não teve longão, nem perna que ninguém esperava ali: a
    // semana de recuperação não tem puxado no domingo e pode ter perna nele.
    const depoisDeLongao =
      respostas.corridasPorSemana > 1 &&
      semanas.some(
        ({ numero, longaoKm, tipo }) =>
          numero === semana.numero - 1 && (longaoKm !== null || tipo === 'recuperacao'),
      );
    const longe = corridas
      .filter(
        ({ data, tipo }) =>
          tipo === 'leve' &&
          !(depoisDeLongao && data === segunda) &&
          diasEntre(data, respostas.dataDoObjetivo!) >= QUALIDADE.diasAntesDoObjetivo,
      )
      .map(({ data }) => data);
    const dia = longe.findLast((data) => posicoes.includes(data)) ?? longe.at(-1);
    if (dia !== undefined) nesteDia.set(dia, 'ritmoDoObjetivo');
  } else {
    qualidades.forEach((qualidade, i) => nesteDia.set(posicoes[i]!, qualidade));
  }
  return corridas.map((corrida) =>
    corrida.tipo === 'leve' && nesteDia.has(corrida.data)
      ? { data: corrida.data, tipo: nesteDia.get(corrida.data)! }
      : corrida,
  );
}

function corridasDaSemana(semana: Semana, respostas: Respostas): CorridaNoDia[] {
  const domingo = domingoDe(semana.inicio);
  const corridas: CorridaNoDia[] = diasDeCorrida(semana, respostas).map((data) => {
    if (semana.etapa !== null) return { data, tipo: 'corridaECaminhada' };
    const longao =
      data === domingo &&
      semana.longaoKm !== null &&
      respostas.corridasPorSemana > 1 &&
      !semana.retomada;
    return { data, tipo: longao ? 'longao' : 'leve' };
  });
  const { dataDoObjetivo } = respostas;
  if (dataDoObjetivo !== null && dataDoObjetivo <= semana.fim) {
    corridas.push({ data: dataDoObjetivo, tipo: 'objetivo' });
  }
  return corridas;
}

/** Os dias da semana, como a RN-24 precisa vê-los. */
export function diasParaAlocar(
  datas: readonly DataISO[],
  corridas: ReadonlyMap<DataISO, TipoDeTreino>,
  dataDoObjetivo: DataISO | null,
): DiaDaSemana[] {
  const puxados = [...corridas].filter(([, tipo]) => ehPuxado(tipo)).map(([data]) => data);
  if (dataDoObjetivo !== null && !puxados.includes(dataDoObjetivo)) puxados.push(dataDoObjetivo);
  puxados.sort();
  // Depois do último puxado da semana, o próximo é o primeiro da seguinte.
  const seguinte = puxados[0] === undefined ? null : somarDias(puxados[0], 7);
  return datas.map((data) => {
    const tipo = corridas.get(data);
    const proximo = puxados.find((puxado) => puxado > data) ?? seguinte;
    return {
      corrida: tipo === undefined ? 'nenhuma' : ehPuxado(tipo) ? 'puxado' : 'leve',
      vespera: puxados.includes(somarDias(data, 1)),
      ateOPuxado: proximo === null ? 7 : diasEntre(data, proximo),
      bloqueado: data === dataDoObjetivo || ehVespera(data, dataDoObjetivo),
      semPerna: pertoDoObjetivo(data, dataDoObjetivo),
    };
  });
}

/** Com estes números, dá para ter um dia livre na semana? (RN-24.4) */
export function cabeDiaLivre(corridas: number, atividades: AtividadesPorSemana): boolean {
  const vezes = ATIVIDADES.map((tipo) => atividades[tipo] ?? 0);
  const total = corridas + vezes.reduce((soma, n) => soma + n, 0);
  return corridas < 7 && !vezes.includes(7) && total <= SEMANA.maximoComDiaLivre;
}

/** Tenta cada dia sem corrida como dia livre, o sábado primeiro. */
function alocarComDiaLivre(
  dias: readonly DiaDaSemana[],
  datas: readonly DataISO[],
  atividades: AtividadesPorSemana,
  evitarVespera: boolean,
): Alocacao | null {
  const semCorrida = datas
    .map((data, indice) => ({ indice, dia: diaDaSemana(data) }))
    .filter(({ indice }) => dias[indice]!.corrida === 'nenhuma')
    .sort(
      (a, b) =>
        Number(b.dia === SEMANA.diaLivrePreferido) - Number(a.dia === SEMANA.diaLivrePreferido) ||
        b.dia - a.dia,
    );
  for (const { indice } of semCorrida) {
    const alocacao = alocar(dias, atividades, { diaLivre: indice, evitarVespera, parcial: false });
    if (alocacao) return alocacao;
  }
  return null;
}

interface SemanaMontada {
  readonly corridas: readonly CorridaNoDia[];
  readonly alocacao: Alocacao;
  /** Só saiu com perna na véspera de puxado (RK-6). */
  readonly comVespera: boolean;
}

/** RN-24.5: se não couber, a qualidade vira leve, uma por vez; depois, vale com aviso. */
function encaixarAtividades(
  semana: Quadro,
  corridas: readonly CorridaNoDia[],
  respostas: Respostas,
): SemanaMontada {
  const { atividades, dataDoObjetivo, corridasPorSemana } = respostas;
  const datas = diasDe(semana.inicio, semana.fim);
  const dias = (lista: readonly CorridaNoDia[]) =>
    diasParaAlocar(datas, new Map(lista.map(({ data, tipo }) => [data, tipo])), dataDoObjetivo);

  const parcial =
    datas.length < 7 ||
    (dataDoObjetivo !== null && datas.some((data) => pertoDoObjetivo(data, dataDoObjetivo)));
  if (parcial) {
    // Na proporção dos dias da semana, sem o do objetivo. O que não couber não entra.
    const objetivoNela = dataDoObjetivo !== null && dataDoObjetivo <= semana.fim;
    const uteis = objetivoNela ? diasEntre(semana.inicio, dataDoObjetivo) : datas.length;
    const cabem = Object.fromEntries(
      ATIVIDADES.map((tipo) => [tipo, proporcao(atividades[tipo] ?? 0, uteis)]),
    );
    const alocacao = alocar(dias(corridas), cabem, {
      diaLivre: null,
      evitarVespera: true,
      parcial: true,
    })!;
    return { corridas, alocacao, comVespera: false };
  }

  const tentar = (lista: readonly CorridaNoDia[], evitarVespera: boolean) =>
    cabeDiaLivre(corridasPorSemana, atividades)
      ? alocarComDiaLivre(dias(lista), datas, atividades, evitarVespera)
      : alocar(dias(lista), atividades, { diaLivre: null, evitarVespera, parcial: false });

  let atuais = [...corridas];
  for (;;) {
    const alocacao = tentar(atuais, true);
    if (alocacao) return { corridas: atuais, alocacao, comVespera: false };
    const primeira = atuais.findIndex(({ tipo }) => ehQualidade(tipo));
    if (primeira < 0)
      return { corridas: atuais, alocacao: tentar(atuais, false)!, comVespera: true };
    atuais = atuais.map((corrida, i) => (i === primeira ? { ...corrida, tipo: 'leve' } : corrida));
  }
}

/** RK-6: nem sem qualidade as atividades de perna escapam da véspera do longão. */
export function pernaCaiNaVespera(
  respostas: Pick<Respostas, 'corridasPorSemana' | 'atividades' | 'inicio'>,
): boolean {
  if (respostas.corridasPorSemana < 2) return false;
  const completas = { ...respostas, dataDoObjetivo: null } as Respostas;
  const comum = quadro(2, somarDias(segundaDe(respostas.inicio), 7), null);
  const semanas =
    diaDaSemana(respostas.inicio) === 1 ? [quadro(1, respostas.inicio, null), comum] : [comum];
  return semanas.some((semana) => {
    const corridas = diasDeCorrida(semana, completas).map((data): CorridaNoDia => ({
      data,
      tipo: data === semana.fim ? 'longao' : 'leve',
    }));
    return encaixarAtividades(semana, corridas, completas).comVespera;
  });
}

/** O plano chega a ter longão? Sem ele, perna não tem véspera para evitar. */
export function temLongao(
  respostas: Parameters<typeof acabaNaCaminhada>[0] & Pick<Respostas, 'corridasPorSemana'>,
): boolean {
  return respostas.corridasPorSemana > 1 && !acabaNaCaminhada(respostas);
}

// --- Treinos -------------------------------------------------------------------------------------

export function novoTreino(
  id: string,
  data: DataISO,
  conteudo: Corrida | { readonly tipo: TipoDeAtividade },
): Treino {
  return {
    id,
    data,
    distanciaKm: null,
    duracaoMin: null,
    etapa: null,
    blocos: [],
    ...conteudo,
    situacao: 'previsto',
    antes: null,
    passouPara: null,
  };
}

/** RN-122: o que a leve desta semana teria sem o teto da volta. Longão e objetivo não têm teto. */
export function semTetoNaSemana(
  { tipo, distanciaKm }: Pick<Treino, 'tipo' | 'distanciaKm'>,
  { leveKm, leveSemTetoKm }: Semana,
): Pick<Treino, 'distanciaSemTetoKm'> {
  const daLeve = tipo !== 'longao' && tipo !== 'objetivo' && distanciaKm === leveKm;
  return daLeve ? semTeto(leveSemTetoKm, leveKm) : {};
}

/** O conteúdo de uma corrida da semana, pelo tipo. */
export function conteudoDaCorrida(
  { tipo, data }: CorridaNoDia,
  semana: Semana,
  semanas: readonly Semana[],
  respostas: Respostas,
): Corrida & Pick<Treino, 'distanciaSemTetoKm'> {
  if (tipo === 'corridaECaminhada') return montarCaminhada(semana.etapa!);
  const { volumeKm } = semana;
  if (tipo === 'objetivo') {
    return montarCorrida({ tipo, distanciaKm: respostas.distanciaKm!, volumeKm }, respostas);
  }
  if (tipo === 'longao') {
    const finalModerado = longaoAcabaModerado(semana, semanas, respostas);
    return montarCorrida(
      { tipo, distanciaKm: semana.longaoKm!, volumeKm, finalModerado },
      respostas,
    );
  }
  const unica = respostas.corridasPorSemana === 1 ? semana.longaoKm : null;
  const naVespera = ehVespera(data, respostas.dataDoObjetivo);
  const distanciaKm = naVespera ? CORRIDA_MINIMA_KM : (unica ?? semana.leveKm);
  const polimento = semana.tipo === 'polimento';
  return {
    ...montarCorrida({ tipo, distanciaKm, volumeKm, polimento }, respostas),
    ...semTetoNaSemana({ tipo, distanciaKm }, semana),
  };
}

/**
 * Dá os treinos de cada dia à semana (RN-30). Com `desde`, os dias anteriores ficam sem treino: é
 * a semana em que a pessoa voltou depois de o app passar semanas fechado (RN-39).
 */
export function detalharSemana(
  semana: Semana,
  semanas: readonly Semana[],
  respostas: Respostas,
  planoId: string,
  desde: DataISO = semana.inicio,
): Semana {
  const planejadas = comQualidades(
    corridasDaSemana(semana, respostas),
    semana,
    qualidadesDaSemana(semana, semanas, respostas),
    semanas,
    respostas,
  );
  const { corridas, alocacao } = encaixarAtividades(semana, planejadas, respostas);
  const treinos: Treino[] = [];
  const incluir = (data: DataISO, conteudo: Corrida | { tipo: TipoDeAtividade }) =>
    treinos.push(novoTreino(`${planoId}-${semana.numero}-${treinos.length + 1}`, data, conteudo));

  diasDe(semana.inicio, semana.fim).forEach((data, i) => {
    for (const corrida of corridas) {
      if (corrida.data === data) {
        incluir(data, conteudoDaCorrida(corrida, semana, semanas, respostas));
      }
    }
    for (const tipo of alocacao[i]!) incluir(data, { tipo });
  });
  const restantes = treinos.filter(({ data }) => data >= desde);
  return {
    ...semana,
    treinos: restantes,
    replanejada: semana.replanejada || desde > semana.inicio,
  };
}
