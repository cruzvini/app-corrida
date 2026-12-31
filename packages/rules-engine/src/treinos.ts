// Peças para mexer em treinos sem perder o que eram: resumo, "antes", comparação e semana de cada
// um. Só dados, sem regra de quando mexer.
import type { Corrida } from './blocos';
import { segundaDe } from './datas';
import { ehCorrida } from './semana';
import type {
  DataISO,
  DiaMudado,
  Estado,
  Plano,
  ResumoDoTreino,
  Semana,
  Treino,
  TreinoNoDia,
} from './tipos';

export function resumoDe({ id, tipo, distanciaKm, duracaoMin }: ResumoDoTreino): ResumoDoTreino {
  return { id, tipo, distanciaKm, duracaoMin };
}

function noDia(treino: Treino): TreinoNoDia {
  return { ...resumoDe(treino), situacao: treino.situacao };
}

/** Não feito não ocupa lugar no dia. */
export function ativo({ situacao }: Treino): boolean {
  return situacao !== 'naoFeito';
}

export function ehDeCorrida({ tipo }: Pick<Treino, 'tipo'>): boolean {
  return ehCorrida(tipo);
}

/**
 * RN-122: quanto uma corrida contínua vale onde uma regra usa a maior corrida. A leve que o teto da
 * volta segurou vale pela distância que teria sem ele.
 */
export function distanciaQueLimita({
  distanciaKm,
  distanciaSemTetoKm,
}: Pick<Treino, 'distanciaKm' | 'distanciaSemTetoKm'>): number {
  return distanciaSemTetoKm ?? distanciaKm!;
}

/** O campo do treino, ou nada: só existe quando passa da distância dele (RN-122). */
export function semTeto(
  semTetoKm: number | undefined,
  distanciaKm: number,
): Pick<Treino, 'distanciaSemTetoKm'> {
  return semTetoKm !== undefined && semTetoKm > distanciaKm
    ? { distanciaSemTetoKm: semTetoKm }
    : {};
}

/** O mesmo treino com outra distância sem o teto, ou sem ela. */
export function trocarSemTeto(treino: Treino, semTetoKm: number | undefined): Treino {
  const { distanciaSemTetoKm: deAntes, ...outros } = treino;
  if (deAntes === semTetoKm) return treino;
  return { ...outros, ...semTeto(semTetoKm, treino.distanciaKm ?? 0) };
}

/** Só treino previsto de hoje em diante pode mudar (RN-42.1). O objetivo muda pela data. */
export function podeMudar(treino: Treino, hoje: DataISO): boolean {
  return treino.data >= hoje && treino.situacao === 'previsto' && treino.tipo !== 'objetivo';
}

/** O mesmo, contando o que a pessoa tirou: se voltar ao plano, volta com a medida nova. */
export function acompanhaASemana(treino: Treino, hoje: DataISO): boolean {
  return podeMudar({ ...treino, situacao: ativo(treino) ? treino.situacao : 'previsto' }, hoje);
}

/**
 * Muda dia ou conteúdo e guarda como era. Voltar ao que era apaga a nota. Só na corrida e caminhada a
 * duração é a medida do treino; nas outras é estimada, e muda sozinha com o pace e os blocos (P-202).
 * Conteúdo novo traz a sua distância sem o teto: a de antes não vale para ele (RN-122).
 */
export function mudarTreino(
  treino: Treino,
  mudanca: Partial<Corrida & Pick<Treino, 'data' | 'distanciaSemTetoKm'>>,
): Treino {
  const antes = treino.antes ?? { ...resumoDe(treino), data: treino.data };
  const base = 'distanciaKm' in mudanca ? trocarSemTeto(treino, undefined) : treino;
  const novo: Treino = { ...base, ...mudanca };
  const igual =
    antes.data === novo.data &&
    antes.tipo === novo.tipo &&
    antes.distanciaKm === novo.distanciaKm &&
    (novo.etapa === null || antes.duracaoMin === novo.duracaoMin);
  return { ...novo, antes: igual ? null : antes };
}

/** Comparar com `<` basta para AAAA-MM-DD e é muito mais rápido que `localeCompare`. */
function porData(a: Treino, b: Treino): number {
  if (a.data !== b.data) return a.data < b.data ? -1 : 1;
  return Number(ehDeCorrida(b)) - Number(ehDeCorrida(a));
}

export function emOrdem(treinos: readonly Treino[]): Treino[] {
  return [...treinos].sort(porData);
}

/** Agrupa mantendo a ordem de chegada. */
export function agrupar<T>(itens: readonly T[], chave: (item: T) => string): Map<string, T[]> {
  const grupos = new Map<string, T[]>();
  for (const item of itens) {
    const grupo = grupos.get(chave(item));
    if (grupo) grupo.push(item);
    else grupos.set(chave(item), [item]);
  }
  return grupos;
}

export function treinosDoPlano({ semanas }: Pick<Plano, 'semanas'>): Treino[] {
  return semanas.flatMap(({ treinos }) => treinos ?? []);
}

/** Do plano e dos trechos anteriores, em ordem de data. */
export function todosOsTreinos({ plano, anteriores }: Estado): Treino[] {
  return emOrdem([...anteriores, ...(plano ? [plano] : [])].flatMap(treinosDoPlano));
}

export function acharTreino(estado: Estado, id: string): Treino | null {
  return todosOsTreinos(estado).find((treino) => treino.id === id) ?? null;
}

/** Posição da semana que contém o dia, ou -1. */
export function indiceDaSemana({ semanas }: Plano, data: DataISO): number {
  const segunda = segundaDe(data);
  return semanas.findIndex(({ inicio }) => segundaDe(inicio) === segunda);
}

/** Redistribui os treinos pelas semanas mexidas, pela data de cada um. */
export function comTreinos(
  semanas: readonly Semana[],
  treinos: readonly Treino[],
  replanejadas: ReadonlySet<DataISO>,
): Semana[] {
  const porSemana = agrupar(treinos, ({ data }) => segundaDe(data));
  return semanas.map((semana) => {
    const segunda = segundaDe(semana.inicio);
    // Só as semanas mexidas mudam de objeto.
    if (semana.treinos === null || !replanejadas.has(segunda)) return semana;
    return { ...semana, treinos: emOrdem(porSemana.get(segunda) ?? []), replanejada: true };
  });
}

/** Igualdade de dados, sem olhar a ordem dos campos: o estado lido do disco pode vir em outra. */
export function iguais(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const chaves = Object.keys(a) as (keyof typeof a)[];
  return (
    chaves.length === Object.keys(b).length &&
    chaves.every((chave) => chave in b && iguais(a[chave], b[chave]))
  );
}

export interface Diferenca {
  /** Os dias para mostrar, com o antes e o depois. */
  readonly dias: DiaMudado[];
  /** Todo dia em que algum treino mudou, mesmo que nada apareça. É o que limita o desfazer. */
  readonly datas: DataISO[];
  readonly treinos: string[];
}

/**
 * Os dias que mudam entre duas versões, e os treinos que mudaram neles. Com `refeito`, o treino tem
 * outra identidade, e o dia que ficou igual para quem lê não entra na lista.
 */
export function comparar(
  antes: readonly Treino[],
  depois: readonly Treino[],
  {
    refeito = false,
    semEstimativa = false,
  }: {
    refeito?: boolean;
    /** A duração estimada não conta: só a da corrida e caminhada é medida. */
    semEstimativa?: boolean;
  } = {},
): Diferenca {
  const porDiaAntes = agrupar(antes, ({ data }) => data);
  const porDiaDepois = agrupar(depois, ({ data }) => data);
  const datas = [...new Set([...porDiaAntes.keys(), ...porDiaDepois.keys()])].sort();
  const dias: DiaMudado[] = [];
  const mudadas: DataISO[] = [];
  const treinos = new Set<string>();
  for (const data of datas) {
    const deAntes = porDiaAntes.get(data) ?? [];
    const deDepois = porDiaDepois.get(data) ?? [];
    if (
      deAntes.length === deDepois.length &&
      deAntes.every((treino, i) => treino === deDepois[i])
    ) {
      continue;
    }
    // A nota "antes" e a distância sem o teto mudam junto com o treino e não contam sozinhas. Nem a
    // medida do que foi tirado.
    const essencia = ({ id, data: dia, situacao, ...treino }: Treino) => ({
      id,
      dia,
      situacao,
      ...(situacao === 'naoFeito' ? {} : { ...treino, antes: null, distanciaSemTetoKm: null }),
    });
    if (iguais(deAntes.map(essencia), deDepois.map(essencia))) continue;
    mudadas.push(data);
    const ordem = ({ tipo, situacao }: Treino) => `${tipo} ${situacao}`;
    const queSeLe = (doDia: readonly Treino[]) =>
      [...doDia]
        .sort((a, b) => (ordem(a) < ordem(b) ? -1 : 1))
        .map((treino) => ({
          ...noDia(treino),
          id: '',
          ...(semEstimativa && treino.etapa === null ? { duracaoMin: null } : {}),
        }));
    if (!refeito || !iguais(queSeLe(deAntes), queSeLe(deDepois))) {
      dias.push({ data, antes: deAntes.map(noDia), depois: deDepois.map(noDia) });
    }
    for (const treino of [...deAntes, ...deDepois]) {
      const de = deAntes.find(({ id }) => id === treino.id);
      const para = deDepois.find(({ id }) => id === treino.id);
      if (!de || !para || !iguais(essencia(de), essencia(para))) treinos.add(treino.id);
    }
  }
  return { dias, datas: mudadas, treinos: [...treinos] };
}
