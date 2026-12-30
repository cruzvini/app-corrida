// Um pedido simulado sobre o plano, antes de ser mostrado ou guardado: a forma comum a toda mudança.
import { planoConcluido } from './estado';
import type { Ajuste, DataISO, Descricao, Estado, MotivoDeRecusa, Plano, Resultado } from './tipos';

export type Resposta<T> = Resultado<T, MotivoDeRecusa>;
export const sim = <T>(valor: T): Resposta<T> => ({ ok: true, valor });
export const nao = (erro: MotivoDeRecusa): Resposta<never> => ({ ok: false, erro });

/** O plano depois do pedido, ainda sem ter sido guardado. */
export interface Simulacao {
  readonly plano: Plano;
  readonly descricao: Descricao;
  readonly ajustes: readonly Ajuste[];
  readonly naoFeito: string | null;
  /** Só em plano novo: o trecho vivido do plano que sai. */
  readonly arquivado?: Plano | null;
}

/** O plano em andamento, ou o motivo de não dar para mexer nele. */
export function planoAtivo({ plano }: Estado, hoje: DataISO): Resposta<Plano> {
  if (!plano) return nao('semPlano');
  return planoConcluido(plano, hoje) ? nao('planoConcluido') : sim(plano);
}
