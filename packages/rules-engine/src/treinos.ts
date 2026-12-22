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

/** Só treino previsto de hoje em diante pode mudar (RN-42.1). O objetivo muda pela data. */
export function podeMudar(treino: Treino, hoje: DataISO): boolean {
  return treino.data >= hoje && treino.situacao === 'previsto' && treino.tipo !== 'objetivo';
}

/** O mesmo, contando o que a pessoa tirou: se voltar ao plano, volta com a medida nova. */
export function acompanhaASemana(treino: Treino, hoje: DataISO): boolean {
  return podeMudar({ ...treino, situacao: ativo(treino) ? treino.situacao : 'previsto' }, hoje);
}

/** Muda dia ou conteúdo e guarda como era. Voltar ao que era apaga a nota. */
export function mudarTreino(
  treino: Treino,
  mudanca: Partial<Corrida & Pick<Treino, 'data'>>,
): Treino {
  const antes = treino.antes ?? { ...resumoDe(treino), data: treino.data };
  const novo = { ...treino, ...mudanca };
  const igual =
    antes.data === novo.data &&
    antes.tipo === novo.tipo &&
    antes.distanciaKm === novo.distanciaKm &&
    antes.duracaoMin === novo.duracaoMin;
  return { ...novo, antes: igual ? null : antes };
}

export function emOrdem(treinos: readonly Treino[]): Treino[] {
  return [...treinos].sort(
    (a, b) => a.data.localeCompare(b.data) || Number(ehDeCorrida(b)) - Number(ehDeCorrida(a)),
  );
}

export function treinosDoPlano(plano: Plano): Treino[] {
  return plano.semanas.flatMap(({ treinos }) => treinos ?? []);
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

/** Redistribui os treinos pelas semanas já detalhadas, pela data de cada um. */
export function comTreinos(
  semanas: readonly Semana[],
  treinos: readonly Treino[],
  replanejadas: ReadonlySet<DataISO>,
): Semana[] {
  return semanas.map((semana) => {
    if (semana.treinos === null) return semana;
    const segunda = segundaDe(semana.inicio);
    return {
      ...semana,
      treinos: emOrdem(treinos.filter(({ data }) => segundaDe(data) === segunda)),
      replanejada: semana.replanejada || replanejadas.has(segunda),
    };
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
  readonly dias: DiaMudado[];
  readonly treinos: string[];
}

/** Os dias que mudam entre duas versões, e os treinos que mudaram neles. */
export function comparar(antes: readonly Treino[], depois: readonly Treino[]): Diferenca {
  const datas = [...new Set([...antes, ...depois].map(({ data }) => data))].sort();
  const dias: DiaMudado[] = [];
  const treinos = new Set<string>();
  for (const data of datas) {
    const deAntes = antes.filter((treino) => treino.data === data);
    const deDepois = depois.filter((treino) => treino.data === data);
    // A nota "antes" muda junto com o treino e não conta sozinha. Nem a medida do que foi tirado.
    const essencia = ({ id, data: dia, situacao, ...treino }: Treino) => ({
      id,
      dia,
      situacao,
      ...(situacao === 'naoFeito' ? {} : { ...treino, antes: null }),
    });
    if (iguais(deAntes.map(essencia), deDepois.map(essencia))) continue;
    dias.push({ data, antes: deAntes.map(noDia), depois: deDepois.map(noDia) });
    for (const treino of [...deAntes, ...deDepois]) {
      const de = deAntes.find(({ id }) => id === treino.id);
      const para = deDepois.find(({ id }) => id === treino.id);
      if (!de || !para || !iguais(essencia(de), essencia(para))) treinos.add(treino.id);
    }
  }
  return { dias, treinos: [...treinos] };
}
