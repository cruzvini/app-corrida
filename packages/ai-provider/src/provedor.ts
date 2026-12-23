// A interface que todo provedor de plano cumpre (ADRs 0005 e 0022). Trocar o provedor local por um
// com IA muda só qual objeto o app passa a `gerarPlano`.
import {
  montarPlano,
  type Contexto,
  type Plano,
  type Respostas,
  type Resultado,
} from '@app-corrida/rules-engine';

/**
 * Tudo o que um provedor recebe. São só as respostas do setup: dado do Strava nunca entra aqui,
 * nem derivado (ADR 0106).
 */
export interface PedidoDePlano {
  readonly respostas: Respostas;
}

export interface ProvedorDePlano {
  readonly nome: string;
  /** A proposta é dado desconhecido até o motor conferir. Pode falhar. */
  proporPlano(pedido: PedidoDePlano): Promise<unknown>;
}

export type FalhaAoGerar =
  /** O provedor não respondeu. */
  | 'provedor'
  /** A resposta não tem o formato de uma proposta. */
  | 'formato'
  /** A proposta tem algum erro de coerência da RN-31. */
  | 'incoerente';

/**
 * Pede a proposta, confere no motor e devolve o plano (RN-13). Nunca lança, e a falha não carrega
 * nenhuma resposta da pessoa.
 */
export async function gerarPlano(
  provedor: ProvedorDePlano,
  respostas: Respostas,
  contexto: Contexto,
): Promise<Resultado<Plano, FalhaAoGerar>> {
  let proposta: unknown;
  try {
    proposta = await provedor.proporPlano({ respostas });
  } catch {
    return { ok: false, erro: 'provedor' };
  }
  return montarPlano(respostas, proposta, contexto);
}
