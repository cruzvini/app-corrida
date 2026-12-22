// As semanas em palavras: rótulo, fases e a lista do plano inteiro (2-ux.md, "Rótulo da semana" e
// "Plano").
import type { Fase, Semana } from '@app-corrida/rules-engine';

import { intervalo } from './datas';
import { contar, distancia, minutos, NBSP, numero } from './formatos';

const FASE_NO_ROTULO: Readonly<Record<Fase, string>> = {
  base: 'fase de base',
  construcao: 'fase de construção',
  especifica: 'fase específica',
  polimento: 'polimento',
};

/** "Semana 3 de 10, fase de base". Sem objetivo não há total: "Semana 3". */
export function rotuloDaSemana(
  { numero: qual, tipo, fase }: Pick<Semana, 'numero' | 'tipo' | 'fase'>,
  total: number | null,
): string {
  const semana = `Semana${NBSP}${qual}${total === null ? '' : ` de${NBSP}${total}`}`;
  if (tipo === 'descarga') return `${semana}, de recuperação`;
  if (tipo === 'objetivo') return `${semana}, a do objetivo`;
  return fase === null ? semana : `${semana}, ${FASE_NO_ROTULO[fase]}`;
}

/** "10", "8 e 9" ou "1 a 4". */
function numerosDasSemanas(primeira: number, ultima: number): string {
  if (primeira === ultima) return String(primeira);
  return `${primeira}${NBSP}${ultima - primeira === 1 ? 'e' : 'a'}${NBSP}${ultima}`;
}

const TEXTO_DA_FASE: Readonly<Record<Fase, { nome: string; apoio: string }>> = {
  base: { nome: 'Base', apoio: 'Acostumar o corpo a correr mais.' },
  construcao: { nome: 'Construção', apoio: 'Crescer aos poucos na distância e no ritmo.' },
  especifica: { nome: 'Específica', apoio: 'Treinar para o seu objetivo.' },
  polimento: { nome: 'Polimento', apoio: 'Descansar para chegar bem.' },
};

/** "Base, semanas 1 a 4" / "Acostumar o corpo a correr mais." */
export function tituloDaFase(
  fase: Fase,
  primeira: number,
  ultima: number,
): { titulo: string; apoio: string } {
  const { nome, apoio } = TEXTO_DA_FASE[fase];
  const palavra = primeira === ultima ? 'semana' : 'semanas';
  return { titulo: `${nome}, ${palavra}${NBSP}${numerosDasSemanas(primeira, ultima)}`, apoio };
}

/** "Semanas anteriores, 1 a 3". */
export function tituloDasAnteriores(primeira: number, ultima: number): string {
  const nome = primeira === ultima ? 'Semana anterior' : 'Semanas anteriores';
  return `${nome}, ${numerosDasSemanas(primeira, ultima)}`;
}

/** O que uma semana tem de previsto e de feito. */
export interface ContaDaSemana {
  readonly previstoKm: number;
  readonly feitoKm: number;
  readonly corridas: number;
  readonly feitas: number;
  /** Corrida e caminhada: a semana conta em treinos, porque a distância é estimada. */
  readonly porTempo: boolean;
}

/** "18 de 23 km feitos" ou, na corrida e caminhada, "2 de 3 treinos feitos". */
export function progressoDaSemana(conta: ContaDaSemana): string {
  if (conta.porTempo) {
    const treinos = contar(conta.corridas, 'treino');
    return `${conta.feitas} de${NBSP}${treinos} ${conta.corridas === 1 ? 'feito' : 'feitos'}`;
  }
  return `${numero(conta.feitoKm)} de${NBSP}${distancia(conta.previstoKm)} feitos`;
}

export type LugarDaSemana = 'passada' | 'atual' | 'futura';

/** "Semana 3, 18 a 24 jan, esta semana". */
export function tituloDaSemana(
  { numero: qual, inicio, fim }: Pick<Semana, 'numero' | 'inicio' | 'fim'>,
  lugar: LugarDaSemana,
): string {
  const titulo = `Semana${NBSP}${qual}, ${intervalo(inicio, fim)}`;
  return lugar === 'atual' ? `${titulo}, esta semana` : titulo;
}

/** O previsto de uma semana sem os dias: "27,5 km, longão de 9,5 km". */
export function previstoDaSemana(
  semana: Pick<Semana, 'tipo' | 'longaoKm'>,
  conta: Pick<ContaDaSemana, 'previstoKm' | 'corridas'>,
  /** Duração de cada treino, só na corrida e caminhada. */
  minutosDoTreino: number | null,
): string {
  if (minutosDoTreino !== null) {
    return `${contar(conta.corridas, 'treino')} de${NBSP}${minutos(minutosDoTreino)}`;
  }
  const partes = [distancia(conta.previstoKm)];
  if (semana.tipo === 'objetivo') partes.push('contando o objetivo');
  else if (semana.longaoKm !== null) partes.push(`longão de${NBSP}${distancia(semana.longaoKm)}`);
  if (semana.tipo === 'descarga') partes.push('de recuperação');
  return partes.join(', ');
}

/** "25 a 31 jan. 4 corridas, 25 km." */
export function resumoDaSemanaQueVem(
  { inicio, fim }: Pick<Semana, 'inicio' | 'fim'>,
  conta: Pick<ContaDaSemana, 'previstoKm' | 'corridas'>,
  minutosDoTreino: number | null,
): string {
  const previsto =
    minutosDoTreino === null
      ? `${contar(conta.corridas, 'corrida')}, ${distancia(conta.previstoKm)}`
      : `${contar(conta.corridas, 'treino')} de${NBSP}${minutos(minutosDoTreino)}`;
  return `${intervalo(inicio, fim)}. ${previsto}.`;
}

export const NOTAS_DA_LISTA = [
  'Os treinos de cada dia aparecem na semana anterior.',
  'Feito soma a distância prevista dos treinos que você marcou.',
] as const;
