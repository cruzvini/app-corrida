// Onde o estado do app fica guardado (ADR 0231). As telas e o provedor só conhecem esta interface:
// quando o Supabase entrar, troca-se a implementação, e mais nada.
import type { Estado, Resultado } from '@app-corrida/rules-engine';

/** O aparelho não leu, ou o que está guardado não é um estado que o motor aceite. */
export type FalhaAoLer = 'leitura' | 'json' | 'versao' | 'formato';

export interface Repositorio {
  /** Nulo na primeira vez, quando não há nada guardado. */
  ler(): Promise<Resultado<Estado | null, FalhaAoLer>>;
  /** Grava o estado inteiro. Chamadas seguidas não se atropelam, e a última vence. */
  gravar(estado: Estado): Promise<Resultado<null, 'gravacao'>>;
  /** Tira tudo do aparelho e confere que saiu. */
  apagar(): Promise<Resultado<null, 'gravacao'>>;
}
