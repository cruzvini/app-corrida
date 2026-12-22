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

/** Longão inicial da RN-15, com o que a RN-22 e a RN-46 acrescentam. */
function longaoInicial({ nivel, corridaMaisLongaKm, historico }: Respostas): number {
  const teto = { naoPraticante: 6, iniciante: 6, intermediario: 12, avancado: 18 }[nivel];
  const corrida = corridaMaisLongaKm ?? historico?.maiorCorridaKm ?? 0;
  if (nivel === 'naoPraticante' && (historico?.maiorCorridaKm ?? 0) < 4) return 4;
  if (nivel === 'iniciante' && corrida < 3) return 4;
  const maximo = Math.max(teto, Math.floor((historico?.maiorCorridaKm ?? 0) * 2) / 2);
  return Math.min(Math.max(3, Math.floor(corrida * 2) / 2), maximo);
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

/** Itens 1 a 6 da RN-31, a véspera livre da RN-20 e a conta do volume, num plano recém-gerado. */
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
  for (const { numero, longaoKm, leveKm, tipo, treinos, volumeKm, ...semana } of semanas) {
    const erro = (texto: string) => erros.push(`semana ${numero}, ${texto}`);
    const corridas = treinos.filter(ehCorrida);
    const livre =
      tipo === 'entrada' ||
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
    ...(objetivo === 'melhorarTempo' && s.chance(0.7)
      ? {
          tempoRecente: {
            distanciaKm: tempoKm,
            segundos: Math.ceil(tempoKm * s.um([150, 200, 336, 420, 600, 899])),
          },
        }
      : {}),
  };
}

export { diaDaSemana, segundaDe };
