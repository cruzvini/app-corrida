// Oráculo do QA: calcula o plano esperado direto do texto de 1-produto.md (RN-14 a RN-29, as RN-40,
// 41 e 46 no plano que vem depois de outro e, da entrega 002, as RN-60 a RN-66), sem usar
// nenhuma conta do motor. Diferente de `invariantes.ts`, que confere o que nunca pode acontecer,
// aqui cada semana tem um só resultado certo: tipo, fase, distâncias, dias, qualidade, blocos e pace.
// Onde a regra deixa dúvida, vale a leitura adotada em pendencias.md, citada pelo número.
import type { Bloco, DataISO, Respostas, Semana, Treino } from '@app-corrida/rules-engine';

type Nivel = Respostas['nivel'];
type Esforco = 'bemLeve' | 'leve' | 'moderado' | 'forte' | 'muitoForte' | 'objetivo';

export interface SemanaEsperada {
  readonly inicio: DataISO;
  readonly fim: DataISO;
  tipo: Semana['tipo'];
  fase: Semana['fase'];
  etapa: number | null;
  longaoKm: number | null;
  leveKm: number;
}

// --- Datas e arredondamentos ---------------------------------------------------------------------

const DIA_MS = 86_400_000;
const numeroDoDia = (data: DataISO) => Date.parse(`${data}T00:00:00Z`) / DIA_MS;
const dataDo = (dia: number) => new Date(dia * DIA_MS).toISOString().slice(0, 10);
/** 0 = segunda, 6 = domingo. O dia 0, 1/1/1970, foi uma quinta. */
const diaDaSemana = (dia: number) => (((dia + 3) % 7) + 7) % 7;
const segunda = (dia: number) => dia - diaDaSemana(dia);

const FOLGA = 1e-9;
const inteiro = (x: number) => Math.floor(x + 0.5 + FOLGA);
const paraBaixo = (km: number) => Math.floor(km * 2 + FOLGA) / 2;
const maisProximo = (km: number) => Math.floor(km * 2 + 0.5 + FOLGA) / 2;
const entre = (x: number, min: number, max: number) => Math.min(Math.max(x, min), max);
const metros = (km: number) => Math.round(km * 1000);

// --- Tabelas de Produto --------------------------------------------------------------------------

const TETO_DO_LONGAO: Record<Nivel, number> = {
  naoPraticante: 6,
  iniciante: 6,
  intermediario: 12,
  avancado: 18,
};
/** RN-29: até onde o longão sobe sem objetivo definido. */
const TETO_SEM_OBJETIVO: Record<Nivel, number> = {
  naoPraticante: 8,
  iniciante: 8,
  intermediario: 14,
  avancado: 18,
};
const TETO_DA_LEVE: Record<Nivel, number> = {
  naoPraticante: 5,
  iniciante: 5,
  intermediario: 8,
  avancado: 11,
};
/** RN-23. */
const DIAS: Record<number, readonly number[]> = {
  1: [7],
  2: [3, 7],
  3: [2, 4, 7],
  4: [1, 3, 5, 7],
  5: [1, 2, 3, 5, 7],
  6: [1, 2, 3, 4, 5, 7],
  7: [1, 2, 3, 4, 5, 6, 7],
};
/** RN-22: repetições, minutos correndo, minutos caminhando e total. */
export const ETAPAS: readonly (readonly [number, number, number, number])[] = [
  [8, 1, 2, 34],
  [7, 1.5, 2, 34.5],
  [6, 2, 2, 34],
  [5, 3, 2, 35],
  [4, 5, 2, 38],
  [3, 8, 2, 40],
  [2, 12, 2, 38],
  [1, 25, 0, 35],
  [1, 30, 0, 40],
];
/** RN-20: percentual do longão e das leves, por quantas semanas há antes da do objetivo. */
const POLIMENTO: Record<number, readonly (readonly [number, number])[]> = {
  1: [[0.7, 0.8]],
  2: [
    [0.7, 0.8],
    [0.55, 0.7],
  ],
  3: [
    [0.75, 0.85],
    [0.65, 0.8],
    [0.5, 0.7],
  ],
};
const FAIXA: Record<Exclude<Esforco, 'objetivo'>, readonly [number, number]> = {
  bemLeve: [1.25, 1.4],
  leve: [1.15, 1.3],
  moderado: [1.06, 1.14],
  forte: [1, 1.05],
  muitoForte: [0.97, 1.01],
};

const comecando = (nivel: Nivel) => nivel === 'naoPraticante' || nivel === 'iniciante';
const cuidado = (idade: number) => idade < 18 || idade >= 60;

// --- Pace (RN-27 e RN-28) ------------------------------------------------------------------------

function base(esforco: Exclude<Esforco, 'objetivo'>, { tempoRecente }: Respostas): number {
  const { distanciaKm, segundos } = tempoRecente!;
  if (esforco === 'muitoForte') return (segundos * (5 / distanciaKm) ** 1.06) / 5;
  return 3600 / (distanciaKm * (60 / (segundos / 60)) ** (1 / 1.06));
}

/** RN-63: o objetivo é forte até 30 km em "Melhorar o tempo", e moderado no resto. */
function emPalavras(
  esforco: Esforco,
  { objetivo, distanciaKm }: Respostas,
): Exclude<Esforco, 'objetivo'> {
  if (esforco !== 'objetivo') return esforco;
  return objetivo === 'melhorarTempo' && distanciaKm! <= 30 ? 'forte' : 'moderado';
}

function faixa(esforco: Esforco, respostas: Respostas): { rapido: number; lento: number } | null {
  const { tempoRecente, metaSegundos, distanciaKm } = respostas;
  if (tempoRecente === null) return null;
  if (esforco === 'objetivo') {
    // RN-66: sem meta, a faixa do esforço da linha.
    if (metaSegundos === null) return faixa(emPalavras(esforco, respostas), respostas);
    const pace = Math.round(metaSegundos / distanciaKm!);
    return { rapido: pace, lento: pace };
  }
  const [rapido, lento] = FAIXA[esforco].map(
    (vezes) => inteiro((base(esforco, respostas) * vezes) / 5) * 5,
  ) as [number, number];
  // P-08: corta no limite; se passa inteira, o treino diz o esforço em palavras.
  if (rapido > 900 || lento < 150) return null;
  // RN-66 (rodada 2): pace de um número só é o da meta. Faixa que o corte reduz a um vira palavras.
  const [de, ate] = [entre(rapido, 150, 900), entre(lento, 150, 900)];
  return de === ate ? null : { rapido: de, lento: ate };
}

function paceLeveEstimado(respostas: Respostas): number {
  if (respostas.tempoRecente) return base('leve', respostas) * 1.225;
  return { naoPraticante: 480, iniciante: 480, intermediario: 420, avancado: 375 }[respostas.nivel];
}

// --- Estrutura (RN-14 a RN-22) -------------------------------------------------------------------

const leveDe = (longaoKm: number, nivel: Nivel) =>
  Math.min(longaoKm, entre(maisProximo(0.65 * longaoKm), 2, TETO_DA_LEVE[nivel]));
const passo = (km: number) => (km * 0.1 >= 0.5 ? paraBaixo(km * 1.1) : km + 0.5);
const reduzir = (km: number, fracao: number) => Math.max(2, paraBaixo(km * fracao));

/** RN-41: por quantos dias depois do objetivo uma semana que começa ainda é de recuperação. */
const prazoDeRecuperacao = (km: number) => (km <= 10 ? 7 : km <= 30 ? 14 : 21);

type ObjetivoFeito = NonNullable<NonNullable<Respostas['historico']>['objetivo']>;

/** Corrida marcada como feita. O treino do objetivo não entra (RN-15). */
export interface Marcada {
  readonly data: DataISO;
  readonly km: number;
}

/**
 * RN-15: a maior marcada dos 28 dias até hoje ou, com um objetivo ainda no prazo de recuperação, dos
 * 28 dias antes da primeira segunda-feira depois desse prazo.
 */
export function maiorMarcada(
  marcadas: readonly Marcada[],
  hoje: DataISO,
  objetivo?: ObjetivoFeito,
): number {
  let depois = numeroDoDia(hoje) + 1;
  if (objetivo && noPrazoDeRecuperacao(objetivo, hoje)) {
    const fim = numeroDoDia(objetivo.data) + prazoDeRecuperacao(objetivo.distanciaKm);
    depois = segunda(fim) + 7;
  }
  const naJanela = marcadas.filter(({ data }) => {
    const dia = numeroDoDia(data);
    return dia < depois && dia >= depois - 28;
  });
  return Math.max(0, ...naJanela.map(({ km }) => km));
}

export function noPrazoDeRecuperacao({ data, distanciaKm }: ObjetivoFeito, dia: DataISO): boolean {
  return numeroDoDia(dia) - numeroDoDia(data) <= prazoDeRecuperacao(distanciaKm);
}

/** RN-15: o do nível; corrida marcada no app o levanta, até o pico do objetivo novo. */
function tetoDaPartida(respostas: Respostas): number {
  const { nivel, historico, objetivo } = respostas;
  const pode = objetivo === 'semObjetivo' ? TETO_SEM_OBJETIVO[nivel] : pico(respostas);
  // Depois de um objetivo, só a que ainda estiver nos 28 dias quando os longões voltarem.
  const marcada = paraBaixo(
    (historico?.objetivo ? historico.maiorNaVoltaKm : historico?.maiorCorridaKm) ?? 0,
  );
  return Math.max(TETO_DO_LONGAO[nivel], Math.min(marcada, pode));
}

function partida(respostas: Respostas): { etapa: number | null; longaoKm: number } {
  const { nivel, historico, corridaMaisLongaKm } = respostas;
  const comecaDoZero = nivel === 'naoPraticante';
  // Quem não corre não informa nada: vale o que marcou, 70% disso depois de uma pausa (RN-40).
  const corrida = comecaDoZero
    ? (historico?.pausa?.km ?? historico?.maiorCorridaKm ?? 0)
    : corridaMaisLongaKm!;
  if (comecaDoZero ? corrida < 4 : nivel === 'iniciante' && corrida < 3) {
    // RN-22 e RN-46: da primeira etapa do nível, ou daquela em que a pessoa está.
    const primeira = comecaDoZero ? 1 : 5;
    const etapa = Math.max(primeira, historico?.etapa ?? primeira);
    if (etapa <= 9) return { etapa, longaoKm: 4 };
    if (!historico?.pausa) return { etapa: null, longaoKm: 4 };
  }
  return { etapa: null, longaoKm: entre(paraBaixo(corrida), 3, tetoDaPartida(respostas)) };
}

/** RN-41: a semana que começa até 7, 14 ou 21 dias depois do objetivo é de recuperação. */
function recupera(inicio: DataISO, { historico }: Respostas): boolean {
  return historico?.objetivo !== undefined && noPrazoDeRecuperacao(historico.objetivo, inicio);
}

/** A segunda-feira em que os longões voltam, depois de um objetivo acima de 10 km. */
function primeiraDaVolta({ historico }: Respostas): number | null {
  const objetivo = [historico?.objetivoLongo, historico?.objetivo].find(
    (feito) => feito !== undefined && feito.distanciaKm > 10,
  );
  if (!objetivo) return null;
  const prazo = numeroDoDia(objetivo.data) + prazoDeRecuperacao(objetivo.distanciaKm);
  return segunda(prazo) + 7;
}

/**
 * RN-112 e RN-114: o teto da leve numa semana do calendário. A 1ª da volta começa na primeira segunda
 * depois do prazo da recuperação de um objetivo acima de 10 km.
 */
function comTetoDaVolta(leveKm: number, dia: number, respostas: Respostas): number {
  const primeira = primeiraDaVolta(respostas);
  if (primeira === null) return leveKm;
  // RN-123: os dias entre o fim do prazo e a volta são de recuperação.
  if (dia < primeira) return Math.min(leveKm, 5);
  if (segunda(dia) === primeira) return Math.min(leveKm, 5);
  if (segunda(dia) === primeira + 7) return Math.min(leveKm, paraBaixo((5 + leveKm) / 2));
  return leveKm;
}

function pico(respostas: Respostas): number {
  const km = respostas.distanciaKm!;
  const minutos = km <= 30 ? 150 : 210;
  const teto = Math.min(32, paraBaixo((minutos * 60) / paceLeveEstimado(respostas)));
  const completar = Math.min(teto, maisProximo(km <= 8 ? km : 8 + 0.7 * (km - 8)));
  if (respostas.objetivo === 'completar') return completar;
  const melhorar = maisProximo(km <= 10 ? km + 5 : 15 + 0.5 * (km - 10));
  return Math.max(completar, Math.min(teto, melhorar));
}

function passosAte(longaoKm: number, picoKm: number): number[] {
  const passos = [longaoKm];
  while (passos.at(-1)! < picoKm) passos.push(Math.min(picoKm, passo(passos.at(-1)!)));
  return passos;
}

/** RN-19: na semana `i` de `n`, o passo `arredonda(i × (passos − 1) / (n − 1))`. */
const esticar = <T>(passos: readonly T[], semanas: number): T[] =>
  semanas <= passos.length
    ? passos.slice(0, semanas)
    : Array.from(
        { length: semanas },
        (_, i) => passos[inteiro((i * (passos.length - 1)) / (semanas - 1))]!,
      );

function fases(todas: SemanaEsperada[], antesDoPolimento: number, caminhou: boolean): void {
  // As de recuperação são base, e a conta vale para as que vêm depois (RN-21).
  const recuperando = todas.filter(({ tipo }) => tipo === 'recuperacao');
  recuperando.forEach((semana) => (semana.fase = 'base'));
  const semanas = todas.slice(recuperando.length);
  const r = Math.max(0, antesDoPolimento - recuperando.length);
  const especifica = Math.min(6, inteiro(0.25 * r));
  const construcao = Math.min(8, inteiro(0.35 * r));
  semanas.forEach((semana, i) => {
    if (i >= r) semana.fase = 'polimento';
    else if (r < 4) semana.fase = 'base';
    else if (caminhou) semana.fase = semana.etapa === null ? 'construcao' : 'base';
    else if (i >= r - especifica) semana.fase = 'especifica';
    else semana.fase = i >= r - especifica - construcao ? 'construcao' : 'base';
  });
}

/** A estrutura do plano com data. Sem objetivo definido, a sequência é outra (RN-29). */
export function estruturaEsperada(respostas: Respostas): SemanaEsperada[] {
  const { nivel, corridasPorSemana, idade, distanciaKm } = respostas;
  const inicio = numeroDoDia(respostas.inicio);
  const objetivo = numeroDoDia(respostas.dataDoObjetivo!);
  const { etapa, longaoKm: longaoInicial } = partida(respostas);

  const semanas: SemanaEsperada[] = [];
  for (let dia = inicio; dia <= objetivo; dia = segunda(dia) + 7) {
    const fim = Math.min(objetivo, segunda(dia) + 6);
    semanas.push({
      inicio: dataDo(dia),
      fim: dataDo(fim),
      tipo: 'carga',
      fase: null,
      etapa: null,
      longaoKm: null,
      leveKm: 0,
    });
  }

  const etapas: number[] = [];
  for (let e = etapa ?? 10; e <= 9; e++) {
    etapas.push(e, ...(corridasPorSemana <= 2 ? [e] : []));
  }
  let primeira = 0;
  if (diaDaSemana(inicio) > 0 && semanas.length > 1) {
    const leveKm = comTetoDaVolta(leveDe(longaoInicial, nivel), inicio, respostas);
    Object.assign(semanas[0]!, { tipo: 'entrada', etapa, leveKm });
    primeira = 1;
  }

  // RN-41: só leves de até 5 km. Não contam como carga, nem no polimento; a do objetivo continua dele.
  const daRecuperacao = Math.min(5, leveDe(longaoInicial, nivel));
  const objetivoRecuperando = recupera(semanas.at(-1)!.inicio, respostas);
  for (const semana of semanas.slice(0, -1)) {
    if (!recupera(semana.inicio, respostas)) break;
    Object.assign(semana, { tipo: 'recuperacao', etapa, leveKm: daRecuperacao });
    primeira = Math.max(primeira, semanas.indexOf(semana) + 1);
  }

  // Até 4 km de quem começa caminhando: acaba na etapa 9, sem polimento (RN-22).
  if (etapa !== null && distanciaKm! <= 4) {
    const cheias = semanas.slice(primeira);
    esticar(etapas, cheias.length).forEach((e, i) => (cheias[i]!.etapa = e));
    semanas.at(-1)!.tipo = 'objetivo';
    fases(semanas, semanas.length, true);
    return semanas;
  }

  const polimento =
    (distanciaKm! <= 10 ? 1 : distanciaKm! <= 30 ? 2 : 3) + (diaDaSemana(objetivo) <= 2 ? 1 : 0);
  const quantas = Math.max(0, semanas.length - primeira - polimento);
  const caminhando = semanas.slice(primeira, primeira + Math.min(quantas, etapas.length));
  caminhando.forEach((semana, i) => (semana.etapa = etapas[i]!));

  // RN-17: a descarga que cairia logo antes do polimento vira carga.
  const correndo = semanas.slice(primeira + caminhando.length, primeira + quantas);
  const ciclo = cuidado(idade) ? 3 : 4;
  correndo.forEach((semana, i) => {
    if (i % ciclo === ciclo - 1 && i < correndo.length - 1) semana.tipo = 'descarga';
  });
  const longoes = esticar(
    passosAte(longaoInicial, pico(respostas)),
    correndo.filter(({ tipo }) => tipo === 'carga').length,
  );
  // RN-113: `ultima` é a que a semana teve; `semTeto`, a de onde a leve sobe 0,5 km.
  let ultima = { longaoKm: longaoInicial, leveKm: leveDe(longaoInicial, nivel) };
  let semTeto = ultima.leveKm;
  let comecou = false;
  for (const semana of correndo) {
    if (semana.tipo === 'descarga') {
      semana.longaoKm = reduzir(ultima.longaoKm, 0.7);
      const leveKm = Math.min(semana.longaoKm, reduzir(ultima.leveKm, 0.8));
      semana.leveKm = comTetoDaVolta(leveKm, numeroDoDia(semana.inicio), respostas);
      continue;
    }
    const longaoKm = longoes.shift()!;
    const leve = leveDe(longaoKm, nivel);
    semTeto = comecou ? Math.min(leve, semTeto + 0.5) : leve;
    ultima = {
      longaoKm,
      leveKm: comTetoDaVolta(semTeto, numeroDoDia(semana.inicio), respostas),
    };
    comecou = true;
    Object.assign(semana, ultima);
  }

  const noFim = semanas.slice(primeira + quantas);
  // P-11: quem ainda caminha volta uma etapa no polimento.
  const aindaCaminha = etapa !== null && correndo.length === 0;
  // RN-113: depois de uma semana que o teto segurou, a de descanso não sobe.
  const [entrada] = semanas;
  const logoDepoisDaEntrada = quantas === 0 && primeira === 1 && entrada!.tipo === 'entrada';
  const daEntrada = logoDepoisDaEntrada ? entrada!.leveKm : Infinity;
  let maximo = daEntrada < leveDe(longaoInicial, nivel) ? daEntrada : Infinity;
  noFim.forEach((semana, i) => {
    const faltam = noFim.length - 1 - i;
    semana.tipo = faltam === 0 ? 'objetivo' : 'polimento';
    if (aindaCaminha) {
      const atual = caminhando.at(-1)?.etapa ?? etapas[0]!;
      semana.etapa =
        semanas.length === 1 && diaDaSemana(inicio) > 0 ? etapa : Math.max(1, atual - 1);
    } else if (faltam === 0) {
      semana.leveKm = Math.min(
        objetivoRecuperando ? daRecuperacao : 8,
        8,
        reduzir(ultima.leveKm, 0.7),
      );
    } else {
      const antes = polimento - 1;
      const [longao, leve] = POLIMENTO[antes]![antes - faltam]!;
      semana.longaoKm = reduzir(ultima.longaoKm, longao);
      semana.leveKm = Math.min(semana.longaoKm, reduzir(ultima.leveKm, leve));
    }
    if (aindaCaminha) return;
    const semRegra = semana.leveKm;
    const doDia = comTetoDaVolta(semRegra, numeroDoDia(semana.inicio), respostas);
    semana.leveKm = Math.min(doDia, maximo);
    if (semana.leveKm < semRegra) maximo = semana.leveKm;
  });
  fases(semanas, primeira + quantas, etapa !== null);
  return semanas;
}

// --- Dias de corrida (RN-14, RN-20 e RN-23) ------------------------------------------------------

export function diasEsperados(
  { inicio, fim }: SemanaEsperada,
  indice: number,
  respostas: Respostas,
): DataISO[] {
  const { corridasPorSemana: corridas } = respostas;
  const [de, objetivo] = [numeroDoDia(inicio), numeroDoDia(respostas.dataDoObjetivo!)];
  const dias = 7 - diaDaSemana(de);
  const k = Math.max(1, inteiro((corridas * dias) / 7));
  const todos =
    indice > 0
      ? DIAS[corridas]!.map((dia) => segunda(de) + dia - 1)
      : Array.from({ length: k }, (_, i) =>
          k === 1 ? de : de + inteiro((i * (dias - 1)) / (k - 1)),
        );
  // Véspera livre. O dia de início sempre tem corrida (P-09).
  const valem = todos.filter(
    (dia) => dia < objetivo && (dia !== objetivo - 1 || (indice === 0 && dia === de)),
  );
  // P-10: com 1 corrida e objetivo na segunda, ela passa para o sábado.
  const comAntecipada = valem.length === 0 && objetivo > numeroDoDia(fim) ? [objetivo - 2] : valem;
  return [...comAntecipada, ...(objetivo <= numeroDoDia(fim) ? [objetivo] : [])].map(dataDo);
}

// --- Qualidade (RN-25) ---------------------------------------------------------------------------

export function qualidadesEsperadas(
  semana: SemanaEsperada,
  indice: number,
  semanas: readonly SemanaEsperada[],
  respostas: Respostas,
): Treino['tipo'][] {
  const { nivel, corridasPorSemana, idade, objetivo } = respostas;
  // RN-65: depois de um objetivo acima de 10 km, as 2 semanas contam depois da recuperação.
  const deLongo = (respostas.historico?.objetivo?.distanciaKm ?? 0) > 10;
  const recuperando = semanas.filter(({ tipo }) => tipo === 'recuperacao').length;
  const semForte = deLongo ? recuperando + 2 : 2;
  // RN-123: e nunca antes da 3ª semana da volta, a do calendário.
  const volta = primeiraDaVolta(respostas);
  if (volta !== null && numeroDoDia(semana.inicio) < volta + 14) return [];
  if (corridasPorSemana < 3 || indice < semForte || semana.etapa !== null) return [];
  if (recupera(semana.inicio, respostas)) return [];
  const melhorar = objetivo === 'melhorarTempo';
  const duas = nivel === 'avancado' && corridasPorSemana >= 5 && !cuidado(idade);
  if (semana.tipo === 'objetivo') {
    // A 4 dias ou mais do objetivo, e nunca na segunda depois de um longão nem de uma semana de
    // recuperação, que pode ter perna no domingo (RN-24.2).
    const antes = semanas[indice - 1]!;
    const depoisDeLongao = antes.longaoKm !== null || antes.tipo === 'recuperacao';
    const dias = diasEsperados(semana, indice, respostas).map(numeroDoDia);
    const cabe = dias.some(
      (dia) => dias.at(-1)! - dia >= 4 && !(depoisDeLongao && diaDaSemana(dia) === 0),
    );
    return melhorar && cabe ? ['ritmoDoObjetivo'] : [];
  }
  if (semana.tipo === 'polimento') return comecando(nivel) ? [] : ['limiar'];
  if (semana.tipo !== 'carga') return [];
  if (comecando(nivel)) return semana.fase === 'base' ? [] : ['progressivo'];
  if (semana.fase === 'base') return duas ? ['progressivo', 'limiar'] : ['progressivo'];
  if (duas) return ['limiar', melhorar ? 'intervalado' : 'progressivo'];
  if (semana.fase === 'construcao') return ['limiar'];
  const ordem = semanas
    .slice(0, indice)
    .filter(({ fase, tipo }) => fase === 'especifica' && tipo === 'carga').length;
  return [
    (melhorar ? (['intervalado', 'limiar'] as const) : (['limiar', 'progressivo'] as const))[
      ordem % 2
    ]!,
  ];
}

/** RN-26: curto demais para repetir vira um treino mais simples. */
export function tipoQueCabe(tipo: Treino['tipo'], km: number): Treino['tipo'] {
  if ((tipo === 'limiar' || tipo === 'intervalado') && km < 5) return 'progressivo';
  return tipo === 'ritmoDoObjetivo' && km < 3.5 ? 'leve' : tipo;
}

// --- Blocos (RN-22, RN-26 e RN-27) ---------------------------------------------------------------

/** Esforço, vezes, km de cada repetição e km de trote entre elas. */
type Trecho = readonly [Esforco, number, number, number];

function comRepeticoes(
  esforco: Esforco,
  km: number,
  vezes: number,
  cada: number,
  trote: number,
): readonly Trecho[] {
  // RN-61: 1,5 km de aquecimento, e a sobra de 0,5 km ou mais é um bloco leve.
  const antes = km - (vezes * cada + (vezes - 1) * trote) - 1;
  const temLeve = metros(antes) >= 2000;
  return [
    ['bemLeve', 1, temLeve ? 1.5 : antes, 0],
    ...(temLeve ? [['leve', 1, antes - 1.5, 0] as const] : []),
    [esforco, vezes, cada, trote],
    ['bemLeve', 1, 1, 0],
  ];
}

/** RN-60: aquecimento e desaquecimento tirados da própria distância. */
function comRodagem(km: number, resto: readonly Trecho[]): readonly Trecho[] {
  const aquece = km < 5 ? 0.5 : 1;
  const esfria = km < 3 ? 0 : 0.5;
  const usado = resto.reduce((soma, [, , cada]) => soma + cada, 0);
  return [
    ['bemLeve', 1, aquece, 0],
    ['leve', 1, km - aquece - esfria - usado, 0],
    ...resto,
    ...(esfria > 0 ? [['bemLeve', 1, esfria, 0] as const] : []),
  ];
}

function trechosEsperados(
  { tipo, distanciaKm }: Treino,
  {
    semana,
    volumeKm,
    finalModerado,
  }: { semana: SemanaEsperada; volumeKm: number; finalModerado: boolean },
  { nivel }: Respostas,
): readonly Trecho[] {
  const km = distanciaKm!;
  switch (tipo) {
    case 'progressivo': {
      const moderado = maisProximo(km * (comecando(nivel) ? 0.4 : 0.3));
      const forte = comecando(nivel) ? 0 : maisProximo(km * 0.2);
      return comRodagem(km, [
        ['moderado', 1, moderado, 0],
        ...(forte > 0 ? [['forte', 1, forte, 0] as const] : []),
      ]);
    }
    case 'limiar': {
      const cabem = Math.floor((km - 2.25) / 1.25 + FOLGA);
      const vezes =
        semana.tipo === 'polimento' ? 2 : entre(Math.min(cabem, inteiro(volumeKm * 0.1)), 2, 8);
      return vezes < 4
        ? comRepeticoes('forte', km, vezes, 1, 0.25)
        : comRepeticoes('forte', km, Math.floor(vezes / 2), 2, 0.5);
    }
    case 'intervalado': {
      const [cada, minimo] = km < 6.5 ? [0.4, 4] : km < 9.5 ? [0.8, 3] : [1, 3];
      const dose = entre(inteiro((0.08 * volumeKm) / cada), minimo, 8);
      const cabem = Math.floor((km - 2.5 + cada / 2) / (cada * 1.5) + FOLGA);
      return comRepeticoes('muitoForte', km, Math.min(dose, cabem), cada, cada / 2);
    }
    case 'ritmoDoObjetivo':
      return comRepeticoes('objetivo', km, km >= 5 ? 2 : 1, 1, km >= 5 ? 0.5 : 0);
    case 'objetivo':
      return [['objetivo', 1, km, 0]];
    default: {
      if (!finalModerado || tipo !== 'longao') return comRodagem(km, []);
      return comRodagem(km, [['moderado', 1, maisProximo(km * 0.25), 0]]);
    }
  }
}

/** RN-63: de que zona a que zona. */
const ZONA: Record<Exclude<Esforco, 'objetivo'>, string> = {
  bemLeve: '1 a 2',
  leve: '2 a 2',
  moderado: '3 a 3',
  forte: '4 a 4',
  muitoForte: '5 a 5',
};

/** Os blocos como o motor os escreve, para comparar por inteiro. */
export function blocosEsperados(
  treino: Treino,
  contexto: { semana: SemanaEsperada; volumeKm: number; finalModerado: boolean },
  respostas: Respostas,
) {
  if (treino.etapa !== null) {
    const [vezes, corre, caminha] = ETAPAS[treino.etapa - 1]!;
    return [
      [1, null, 5, 'bemLeve', '1 a 1', null, null],
      [
        ...[vezes, null, corre, 'leve', '2 a 2', null],
        caminha === 0 ? null : [vezes, null, caminha, 'bemLeve', '1 a 1', null],
      ],
      [1, null, 5, 'bemLeve', '1 a 1', null, null],
    ];
  }
  return trechosEsperados(treino, contexto, respostas).map(([esforco, vezes, km, trote]) => [
    vezes,
    metros(km),
    null,
    emPalavras(esforco, respostas),
    ZONA[emPalavras(esforco, respostas)],
    faixa(esforco, respostas),
    // O trote não mostra zona.
    vezes === 1
      ? null
      : [vezes - 1, metros(trote), null, 'bemLeve', null, faixa('bemLeve', respostas)],
  ]);
}

/** Os blocos do motor, na mesma forma. */
export function blocosDoMotor({ blocos }: Treino) {
  const emMetros = (km: number | null) => (km === null ? null : metros(km));
  const deZona = (zona: Bloco['zona']) => zona && `${zona.de} a ${zona.ate}`;
  return blocos.map(({ vezes, distanciaKm, duracaoMin, intensidade, zona, pace, recuperacao }) => [
    vezes,
    emMetros(distanciaKm),
    duracaoMin,
    intensidade,
    deZona(zona),
    pace,
    recuperacao && [
      recuperacao.vezes,
      emMetros(recuperacao.distanciaKm),
      recuperacao.duracaoMin,
      recuperacao.intensidade,
      deZona(recuperacao.zona),
      recuperacao.pace,
    ],
  ]);
}

/** O longão das semanas ímpares da específica acaba moderado, em "Melhorar o tempo" (RN-26). */
export function acabaModerado(
  indice: number,
  semanas: readonly SemanaEsperada[],
  { objetivo, nivel }: Respostas,
): boolean {
  const semana = semanas[indice]!;
  const posicao = semanas.slice(0, indice + 1).filter(({ fase }) => fase === 'especifica').length;
  return (
    objetivo === 'melhorarTempo' &&
    !comecando(nivel) &&
    semana.fase === 'especifica' &&
    semana.tipo === 'carga' &&
    posicao % 2 === 1
  );
}
