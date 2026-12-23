// "Como foi?" em palavras (2-ux.md da entrega 003, seção 2): os grupos, os botões e o que o leitor de
// tela diz. O comentário é da pessoa, e nunca passa por aqui.
import {
  GRUPOS,
  type DataISO,
  type GrupoMuscular,
  type ResumoDoTreino,
} from '@app-corrida/rules-engine';

import { diaEmFrase } from './datas';
import { falar } from './falar';
import { lista, maiuscula, minuscula } from './formatos';
import { nomeDoTreino, treinoNaFrase } from './treinos';

const NOME_DO_GRUPO: Readonly<Record<GrupoMuscular, string>> = {
  peito: 'Peito',
  costas: 'Costas',
  ombros: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  abdomen: 'Abdômen',
  quadriceps: 'Quadríceps',
  posterior: 'Posterior',
  gluteos: 'Glúteos',
  panturrilha: 'Panturrilha',
};

const DE_PERNA: ReadonlySet<GrupoMuscular> = new Set([
  'quadriceps',
  'posterior',
  'gluteos',
  'panturrilha',
]);

/** Os dez, com os de perna primeiro em inferiores. */
export function gruposParaMarcar(
  tipo: ResumoDoTreino['tipo'],
): { readonly valor: GrupoMuscular; readonly rotulo: string }[] {
  const pernas = GRUPOS.filter((grupo) => DE_PERNA.has(grupo));
  const tronco = GRUPOS.filter((grupo) => !DE_PERNA.has(grupo));
  const ordem = tipo === 'inferiores' ? [...pernas, ...tronco] : [...tronco, ...pernas];
  return ordem.map((valor) => ({ valor, rotulo: NOME_DO_GRUPO[valor] }));
}

/** "Costas e posterior". Nula sem nenhum. */
export function gruposEmTexto(grupos: readonly GrupoMuscular[]): string | null {
  if (grupos.length === 0) return null;
  return maiuscula(lista(grupos.map((grupo) => minuscula(NOME_DO_GRUPO[grupo]))));
}

export const REGISTRO = {
  titulo: 'Como foi?',
  dizerOQueTreinei: 'Dizer o que treinei',
  editar: 'Editar registro',
  comentar: 'Comentar',
  editarComentario: 'Editar comentário',
} as const;

type NoDia = ResumoDoTreino & { readonly data: DataISO };

/** "Dizer o que treinei, superiores de hoje" ou "Comentar, leve 7 quilômetros de ontem". */
export function registrarFalado(rotulo: string, treino: NoDia, hoje: DataISO): string {
  return falar(`${rotulo}, ${treinoNaFrase(treino)} de ${diaEmFrase(treino.data, hoje)}`);
}

/** "Superiores, hoje", ao lado do título da folha. */
export function treinoDaFolha(treino: NoDia, hoje: DataISO): string {
  return `${nomeDoTreino(treino)}, ${diaEmFrase(treino.data, hoje)}`;
}

export function desmarcarFalado(treino: ResumoDoTreino): string {
  return falar(`Desmarcar ${treinoNaFrase(treino)}`);
}
