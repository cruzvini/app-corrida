// Em que dia cai cada outra atividade (RN-24). A escolha é um dia por vez, na ordem de preferência
// da regra, e só vale se as que faltam ainda couberem: sem olhar à frente, semanas cheias ficam
// sem saída.
import { ATIVIDADES, ATIVIDADES_DE_PERNA, SEMANA } from './parametros';
import type { AtividadesPorSemana, TipoDeAtividade } from './tipos';

export interface DiaDaSemana {
  readonly corrida: 'nenhuma' | 'leve' | 'puxado';
  /** O dia seguinte tem treino puxado. */
  readonly vespera: boolean;
  /** Dias até o próximo puxado, sem contar o de hoje. */
  readonly ateOPuxado: number;
  /** Nada entra: véspera ou dia do objetivo. */
  readonly bloqueado: boolean;
  /** Perto do objetivo: atividade de perna não entra. */
  readonly semPerna: boolean;
}

export interface Condicoes {
  /** Índice do dia que fica livre, ou nulo. */
  readonly diaLivre: number | null;
  /** Falso aceita perna na véspera de puxado, quando não há outra saída (RK-6). */
  readonly evitarVespera: boolean;
  /** Deixa de fora o que não couber: semanas de entrada e do objetivo. */
  readonly parcial: boolean;
}

export type Alocacao = TipoDeAtividade[][];

export function ehDePerna(tipo: string): boolean {
  return ATIVIDADES_DE_PERNA.has(tipo);
}

function diaServe(
  dia: DiaDaSemana,
  indice: number,
  tipo: TipoDeAtividade,
  { diaLivre, evitarVespera }: Condicoes,
): boolean {
  if (dia.bloqueado || indice === diaLivre) return false;
  if (!ehDePerna(tipo)) return true;
  return !dia.semPerna && !(evitarVespera && dia.vespera);
}

function vagasDo(dia: DiaDaSemana, ocupado: number): number {
  return SEMANA.atividadesPorDia - (dia.corrida === 'nenhuma' ? 0 : 1) - ocupado;
}

/** Menor primeiro. Perna: longe do próximo puxado. As demais: dia vazio, leve, dividido, puxado. */
function preferencia(
  dia: DiaDaSemana,
  noDia: readonly TipoDeAtividade[],
  perna: boolean,
): number[] {
  if (perna) {
    return [
      dia.vespera ? 1 : 0,
      dia.corrida === 'puxado' ? 1 : 0,
      noDia.some(ehDePerna) ? 1 : 0,
      -dia.ateOPuxado,
      dia.corrida === 'nenhuma' ? 0 : 1,
    ];
  }
  if (dia.corrida === 'puxado') return [3];
  if (dia.corrida === 'leve') return [1];
  return [noDia.length === 0 ? 0 : 2];
}

function comparar(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < a.length; i++) {
    const diferenca = a[i]! - b[i]!;
    if (diferenca !== 0) return diferenca;
  }
  return 0;
}

/** O que falta alocar cabe? Emparelhamento com caminhos de aumento, um dia por vez de cada tipo. */
function aindaCabe(
  dias: readonly DiaDaSemana[],
  alocado: Alocacao,
  faltam: readonly TipoDeAtividade[],
  condicoes: Condicoes,
): boolean {
  const vagas = dias.map((dia, i) => vagasDo(dia, alocado[i]!.length));
  const novos: TipoDeAtividade[][] = dias.map(() => []);

  const encaixar = (tipo: TipoDeAtividade, visitados: Set<number>): boolean => {
    for (let i = 0; i < dias.length; i++) {
      if (visitados.has(i) || !diaServe(dias[i]!, i, tipo, condicoes)) continue;
      if (alocado[i]!.includes(tipo) || novos[i]!.includes(tipo)) continue;
      visitados.add(i);
      if (novos[i]!.length < vagas[i]!) {
        novos[i]!.push(tipo);
        return true;
      }
      for (const outro of [...novos[i]!]) {
        if (encaixar(outro, visitados)) {
          novos[i] = [...novos[i]!.filter((t) => t !== outro), tipo];
          return true;
        }
      }
    }
    return false;
  };
  return faltam.every((tipo) => encaixar(tipo, new Set()));
}

/** Os dias que servem a um tipo, do melhor ao pior. */
export function diasPorPreferencia(
  dias: readonly DiaDaSemana[],
  alocado: Alocacao,
  tipo: TipoDeAtividade,
  condicoes: Condicoes,
): number[] {
  const perna = ehDePerna(tipo);
  return dias
    .map((_, i) => i)
    .filter(
      (i) =>
        diaServe(dias[i]!, i, tipo, condicoes) &&
        !alocado[i]!.includes(tipo) &&
        vagasDo(dias[i]!, alocado[i]!.length) > 0,
    )
    .sort(
      (a, b) =>
        comparar(
          preferencia(dias[a]!, alocado[a]!, perna),
          preferencia(dias[b]!, alocado[b]!, perna),
        ) || a - b,
    );
}

/** Nulo quando não há combinação que cumpra as condições. */
export function alocar(
  dias: readonly DiaDaSemana[],
  atividades: AtividadesPorSemana,
  condicoes: Condicoes,
): Alocacao | null {
  const alocado: Alocacao = dias.map(() => []);
  // Perna primeiro: é a que tem menos dias possíveis.
  const fila = [...ATIVIDADES]
    .sort((a, b) => Number(ehDePerna(b)) - Number(ehDePerna(a)))
    .flatMap((tipo) => Array.from({ length: atividades[tipo] ?? 0 }, () => tipo));

  if (!condicoes.parcial && !aindaCabe(dias, alocado, fila, condicoes)) return null;
  fila.forEach((tipo, posicao) => {
    const faltam = fila.slice(posicao + 1);
    const escolhido = diasPorPreferencia(dias, alocado, tipo, condicoes).find((i) => {
      alocado[i]!.push(tipo);
      const serve = condicoes.parcial || aindaCabe(dias, alocado, faltam, condicoes);
      alocado[i]!.pop();
      return serve;
    });
    if (escolhido !== undefined) alocado[escolhido]!.push(tipo);
  });
  return alocado;
}
