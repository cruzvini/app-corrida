// A RN-31 escrita de novo, direto do texto de Produto e sem usar as funções de conferência do
// motor: é o que prova que elas e a geração concordam com a regra.
import {
  ATIVIDADES,
  diaDaSemana,
  diasEntre,
  domingoDe,
  segundaDe,
  somarDias,
  type Bloco,
  type DataISO,
  type Plano,
  type Respostas,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import type { Sorteio } from './apoio';

type SemanaDetalhada = Semana & { treinos: Treino[] };

const PERNA = new Set(['inferiores', 'ciclismo', 'funcional', 'esporteComBola']);
const PUXADO = new Set([
  'longao',
  'progressivo',
  'limiar',
  'intervalado',
  'ritmoDoObjetivo',
  'objetivo',
]);
const OUTRAS = new Set<string>(ATIVIDADES);
export const ehCorrida = ({ tipo }: Treino) => !OUTRAS.has(tipo);
const metros = (km: number | null) => Math.round((km ?? 0) * 1000);

function somaDosBlocos(blocos: readonly Bloco[]) {
  let m = 0;
  let min = 0;
  for (const b of blocos) {
    m += b.vezes * metros(b.distanciaKm);
    min += b.vezes * (b.duracaoMin ?? 0);
    m += (b.recuperacao?.vezes ?? 0) * metros(b.recuperacao?.distanciaKm ?? null);
    min += (b.recuperacao?.vezes ?? 0) * (b.recuperacao?.duracaoMin ?? 0);
  }
  return { m, min };
}

export function passoMaximo(km: number): number {
  return Math.floor(Math.max(km * 1.1, km + 0.5) * 2 + 1e-9) / 2;
}

const paraBaixo = (km: number) => Math.floor(km * 2 + 1e-9) / 2;
const maisProximo = (km: number) => Math.floor(km * 2 + 0.5 + 1e-9) / 2;

/** Pico da RN-18, até onde a corrida marcada levanta o teto da RN-15. */
function pico({ objetivo, distanciaKm, nivel, tempoRecente }: Respostas): number {
  const km = distanciaKm!;
  const doNivel = { naoPraticante: 480, iniciante: 480, intermediario: 420, avancado: 375 }[nivel];
  const deUmaHora = (d: number, t: number) => 3600 / (d * (3600 / t) ** (1 / 1.06));
  const leve = tempoRecente
    ? deUmaHora(tempoRecente.distanciaKm, tempoRecente.segundos) * 1.225
    : doNivel;
  const teto = Math.min(32, paraBaixo(((km <= 30 ? 150 : 210) * 60) / leve));
  const completar = Math.min(teto, maisProximo(km <= 8 ? km : 8 + 0.7 * (km - 8)));
  if (objetivo === 'completar') return completar;
  return Math.max(completar, Math.min(teto, maisProximo(km <= 10 ? km + 5 : 15 + (km - 10) / 2)));
}

/**
 * Teto do primeiro longão (RN-15): o do nível ou, com corrida marcada, até o pico novo. Depois de um
 * objetivo, a marcada é a que ainda estará nos 28 dias quando os longões voltarem.
 */
export function tetoInicial(respostas: Respostas): number {
  const { nivel, historico, distanciaKm } = respostas;
  const doNivel = { naoPraticante: 6, iniciante: 6, intermediario: 12, avancado: 18 }[nivel];
  const semData = { naoPraticante: 8, iniciante: 8, intermediario: 14, avancado: 18 }[nivel];
  const marcada = paraBaixo(historico?.maiorNaVoltaKm ?? historico?.maiorCorridaKm ?? 0);
  return Math.max(doNivel, Math.min(marcada, distanciaKm === null ? semData : pico(respostas)));
}

/** Longão inicial da RN-15, com o que a RN-22, a RN-40 e a RN-46 acrescentam. */
export function longaoInicial(respostas: Respostas): number {
  const { nivel, corridaMaisLongaKm, historico } = respostas;
  const marcada = historico?.pausa?.km ?? historico?.maiorCorridaKm ?? 0;
  const corrida = nivel === 'naoPraticante' ? marcada : corridaMaisLongaKm!;
  const poucoDemais = { naoPraticante: 4, iniciante: 3, intermediario: 0, avancado: 0 }[nivel];
  // Das etapas, o primeiro longão é de 4 km, a não ser que quem já passou delas tenha parado.
  const passou = (historico?.etapa ?? 0) > 9 && historico?.pausa !== undefined;
  if (corrida < poucoDemais && !passou) return 4;
  return Math.min(Math.max(3, paraBaixo(corrida)), tetoInicial(respostas));
}

/** RN-41: a semana que começa até 7, 14 ou 21 dias depois do objetivo é só de leves. */
export function ehDeRecuperacao(inicio: DataISO, { historico }: Respostas): boolean {
  if (!historico?.objetivo) return false;
  const { data, distanciaKm } = historico.objetivo;
  return diasEntre(data, inicio) <= (distanciaKm <= 10 ? 7 : distanciaKm <= 30 ? 14 : 21);
}

/** RN-114: a semana da volta em que o dia cai, até 0 antes dela. Nula sem objetivo longo. */
export function semanaDaVolta(dia: DataISO, { historico }: Respostas): number | null {
  const objetivo = [historico?.objetivoLongo, historico?.objetivo].find(
    (feito) => feito !== undefined && feito.distanciaKm > 10,
  );
  if (!objetivo) return null;
  const prazo = somarDias(objetivo.data, objetivo.distanciaKm <= 30 ? 14 : 21);
  return diasEntre(segundaDe(prazo), segundaDe(dia)) / 7;
}

/** RN-112 e RN-123: até onde vai a leve antes da volta e nas duas primeiras semanas dela. */
export function tetoDaLeve(inicio: DataISO, respostas: Respostas): number {
  const semanas = semanaDaVolta(inicio, respostas);
  if (semanas === null) return Infinity;
  const doNivel = { naoPraticante: 5, iniciante: 5, intermediario: 8, avancado: 11 };
  if (semanas <= 1) return 5;
  return semanas === 2 ? paraBaixo((5 + doNivel[respostas.nivel]) / 2) : Infinity;
}

/** Os problemas do conteúdo de um treino: item 6. */
export function problemasDoTreino(treino: Treino): string[] {
  const erros: string[] = [];
  const { blocos, tipo, distanciaKm, duracaoMin } = treino;
  if (!ehCorrida(treino)) return blocos.length > 0 ? ['6: atividade com bloco'] : [];
  if (blocos.length === 0) erros.push('6: corrida sem bloco');
  const paces = blocos.flatMap((b) => [b.pace, b.recuperacao?.pace ?? null]);
  for (const pace of paces) {
    if (pace && (pace.rapido < 150 || pace.lento > 900 || pace.rapido > pace.lento)) {
      erros.push('6: pace fora da faixa');
    }
  }
  if (tipo !== 'objetivo' && blocos.length < 2) erros.push('CA-51: um bloco só');
  if (tipo === 'leve' || tipo === 'longao') {
    const principal = blocos.filter(({ papel }) => papel === 'corrida');
    const doPrincipal = somaDosBlocos(principal).m;
    if (doPrincipal * 3 < metros(distanciaKm) * 2) erros.push('CA-51: principal abaixo de 2/3');
  }
  if (blocos.some(({ papel, zona }) => !zona || (papel === 'caminhada') !== (zona.ate === 1))) {
    erros.push('RN-63: zona');
  }
  if (blocos.some(({ recuperacao: r }) => r && (r.zona === null) !== (r.tipo === 'trote'))) {
    erros.push('RN-63: zona da recuperação');
  }
  for (const { distanciaKm: d, duracaoMin: t, vezes, intensidade } of blocos) {
    if ((d ?? t ?? 0) <= 0 || vezes < 1) erros.push('6: bloco sem medida');
    if (!intensidade) erros.push('6: bloco sem intensidade');
  }
  const { m, min } = somaDosBlocos(blocos);
  if (tipo === 'corridaECaminhada' ? min !== duracaoMin : m !== metros(distanciaKm)) {
    erros.push(`6: soma ${m} m de ${distanciaKm} km`);
  }
  if (tipo !== 'corridaECaminhada' && tipo !== 'objetivo' && distanciaKm! < 2) {
    erros.push('corrida abaixo de 2 km');
  }
  return erros;
}

/** Itens 1 a 6 e 8 da RN-31, a véspera livre da RN-20 e a conta do volume, num plano recém-gerado. */
export function problemasDoPlano(plano: Plano, semanas: readonly SemanaDetalhada[]): string[] {
  const { respostas, riscos } = plano;
  const { inicio, dataDoObjetivo: objetivo, corridasPorSemana } = respostas;
  const erros: string[] = [];
  const todos = semanas.flatMap(({ treinos }) => treinos);
  const comRK6 = riscos.some(({ codigo }) => codigo === 'RK-6');
  const porDia = new Map<DataISO, Treino[]>();
  for (const treino of todos) porDia.set(treino.data, [...(porDia.get(treino.data) ?? []), treino]);
  const puxadoEm = (data: DataISO) => porDia.get(data)?.some(({ tipo }) => PUXADO.has(tipo));
  const faltam = (data: DataISO) => (objetivo === null ? Infinity : diasEntre(data, objetivo));

  let maior = longaoInicial(respostas);
  const primeiro = semanas.find(({ longaoKm }) => longaoKm !== null);
  if (primeiro && primeiro.longaoKm! > tetoInicial(respostas)) erros.push('8: longão inicial');
  for (const { numero, longaoKm, leveKm, tipo, treinos, volumeKm, ...semana } of semanas) {
    const erro = (texto: string) => erros.push(`semana ${numero}, ${texto}`);
    const corridas = treinos.filter(ehCorrida);
    const recuperando = ehDeRecuperacao(semana.inicio, respostas);
    if (recuperando !== (tipo === 'recuperacao') && !(recuperando && tipo === 'objetivo')) {
      erro(`RN-41: ${tipo}`);
    }
    if (semana.etapa === null && leveKm > tetoDaLeve(semana.inicio, respostas)) {
      erro(`RN-112: leve de ${leveKm}`);
    }
    // RN-113: descanso não tem leve maior que a da semana anterior, se foi o teto que a segurou.
    const daAnterior = semanas.find((outra) => outra.numero === numero - 1);
    const descansa = tipo === 'descarga' || tipo === 'polimento' || tipo === 'objetivo';
    if (descansa && semana.etapa === null && daAnterior?.leveSemTetoKm !== undefined) {
      if (leveKm > Math.max(5, daAnterior.leveKm)) erro(`RN-113: leve de ${leveKm} no descanso`);
    }
    if (recuperando) {
      const forte = corridas.find(
        (treino) =>
          treino.tipo !== 'objetivo' &&
          treino.tipo !== 'corridaECaminhada' &&
          (treino.tipo !== 'leve' || treino.distanciaKm! > 5),
      );
      if (forte || longaoKm !== null) erro('8: treino puxado na recuperação');
    }
    const livre =
      diaDaSemana(semana.inicio) !== 1 ||
      tipo === 'objetivo' ||
      (faltam(domingoDe(semana.inicio)) <= 3 && faltam(domingoDe(semana.inicio)) > 0);
    if (!livre) {
      if (corridas.length !== corridasPorSemana) erro(`1: ${corridas.length} corridas`);
      for (const atividade of ATIVIDADES) {
        const vezes = treinos.filter((treino) => treino.tipo === atividade).length;
        if (vezes !== (respostas.atividades[atividade] ?? 0)) erro(`1: ${vezes} ${atividade}`);
      }
      const total = corridasPorSemana + treinos.length - corridas.length;
      const todoDia = Object.values(respostas.atividades).includes(7) || corridasPorSemana === 7;
      const dias = new Set(treinos.map(({ data }) => data)).size;
      if (!todoDia && total <= 12 && dias === 7) erro('RN-24.4: sem dia livre');
    }
    if (corridas.length === 0) erro('2: sem corrida');
    if (longaoKm !== null) {
      if (longaoKm > Math.max(maior, passoMaximo(maior))) erro(`5: longão ${longaoKm}/${maior}`);
      maior = Math.max(maior, longaoKm);
      if (corridas.some((t) => t.tipo !== 'objetivo' && t.distanciaKm! > longaoKm)) {
        erro('5: corrida maior que o longão');
      }
      if (leveKm > longaoKm) erro('5: leve maior que o longão');
    }
    const soma = corridas.reduce((total, { distanciaKm }) => total + metros(distanciaKm), 0);
    if (soma !== metros(volumeKm)) erro(`volume ${volumeKm}, treinos ${soma}`);
    if (corridas.length !== semana.corridas) erro('número de corridas da estrutura');
  }

  for (const [data, noDia] of porDia) {
    const erro = (texto: string) => erros.push(`${data}, ${texto}`);
    if (data < inicio || faltam(data) < 0) erro('2: fora do plano');
    if (noDia.filter(ehCorrida).length > 1) erro('3: duas corridas');
    if (noDia.length > 2) erro('3: mais de duas atividades');
    if (new Set(noDia.map(({ tipo }) => tipo)).size < noDia.length) erro('3: repetida');
    const temPerna = noDia.some(({ tipo }) => PERNA.has(tipo));
    const amanha = somarDias(data, 1);
    if (puxadoEm(data) && puxadoEm(amanha)) erro('4: puxados seguidos');
    if (temPerna && puxadoEm(amanha) && !comRK6) erro('4: perna na véspera');
    if (temPerna && faltam(data) > 0 && faltam(data) <= 3) erro('RN-20: perna perto do objetivo');
    if (faltam(data) === 1 && !(data === inicio && noDia.length === 1)) erro('RN-20: véspera');
    noDia.flatMap(problemasDoTreino).forEach(erro);
  }
  if (objetivo && !porDia.get(objetivo)?.some(({ tipo }) => tipo === 'objetivo')) {
    erros.push('2: sem o treino do objetivo');
  }
  if (!porDia.get(inicio)?.some(ehCorrida)) erros.push('RN-14: início sem corrida');
  return erros;
}

const DISTANCIAS = [1, 2.5, 3, 4, 5, 7.3, 10, 12, 15, 21.1, 25, 30, 42.2, 50, 100];

/** Um setup válido qualquer, com início em qualquer dia da semana. */
export function sortearRespostas(s: Sorteio, hoje: DataISO): RespostasParciais {
  const nivel = s.um(['naoPraticante', 'iniciante', 'intermediario', 'avancado'] as const);
  const objetivo = s.um(['completar', 'completar', 'melhorarTempo', 'semObjetivo'] as const);
  const corridasPorSemana = s.inteiro(1, 7);
  const atividades: Partial<Record<(typeof ATIVIDADES)[number], number>> = {};
  let sobra = s.chance(0.2) ? 0 : s.inteiro(0, 14 - corridasPorSemana);
  while (sobra > 0) {
    const tipo = s.um(ATIVIDADES);
    const vezes = Math.min(sobra, 7 - (atividades[tipo] ?? 0), s.inteiro(1, 4));
    atividades[tipo] = (atividades[tipo] ?? 0) + vezes;
    sobra -= Math.max(1, vezes);
  }
  const inicio = somarDias(hoje, s.inteiro(0, 13));
  const semData = objetivo === 'semObjetivo' || (objetivo === 'completar' && s.chance(0.3));
  const distanciaKm = s.um(DISTANCIAS);
  const prazo = s.chance(0.3) ? s.inteiro(1, 21) : s.inteiro(1, 364);
  const tempoKm = s.um([1.5, 3, 5, 10, 21.1, 42.2]);
  return {
    objetivo,
    nivel,
    idade: s.um([10, 17, 18, 34, 59, 60, 100]),
    corridasPorSemana,
    atividades,
    inicio,
    ...(nivel === 'naoPraticante'
      ? {}
      : { corridaMaisLongaKm: s.um([0, 1, 2.9, 3, 4.6, 5, 8, 12, 18, 25, 100]) }),
    ...(objetivo === 'semObjetivo' ? {} : { distanciaKm }),
    ...(semData ? {} : { dataDoObjetivo: somarDias(inicio, prazo) }),
    // RN-66: vale nos três objetivos.
    ...(s.chance(objetivo === 'melhorarTempo' ? 0.7 : 0.4)
      ? {
          tempoRecente: {
            distanciaKm: tempoKm,
            segundos: Math.ceil(tempoKm * s.um([150, 200, 336, 420, 600, 899])),
          },
        }
      : {}),
  };
}

/** O que o app saberia de quem vem de outro plano: marcações, pausa, etapa e objetivo recente. */
export function sortearHistorico(s: Sorteio, inicio: DataISO): RespostasParciais['historico'] {
  const maiorCorridaKm = s.um([0, 0.9, 2.9, 3.5, 4, 6.5, 9, 14, 21, 30, 32]);
  const pausou = s.chance(0.25);
  const etapa = s.chance(0.5) ? null : s.inteiro(1, 10);
  return {
    maiorCorridaKm,
    etapa,
    ...(pausou
      ? { pausa: { dias: 15, km: paraBaixo(maiorCorridaKm * 0.7), voltouEtapa: false } }
      : {}),
    ...(s.chance(0.7)
      ? {
          objetivo: {
            data: somarDias(inicio, -s.inteiro(1, 24)),
            distanciaKm: s.um(DISTANCIAS),
          },
          maiorNaVoltaKm: Math.min(maiorCorridaKm, s.um([0, 5, 7.5, 11.5, 17, 32])),
        }
      : {}),
  };
}

export { diaDaSemana, segundaDe };
