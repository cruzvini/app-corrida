// Provedor falso para os testes (ADR 0005): devolve a proposta combinada, válida ou não.
import type { PedidoDePlano, ProvedorDePlano } from './provedor';

export interface ProvedorFalso extends ProvedorDePlano {
  /** Os pedidos recebidos, para conferir o que chega a um provedor. */
  readonly pedidos: readonly PedidoDePlano[];
}

/** Um `Error` como resposta faz o provedor falhar. */
export function criarProvedorFalso(resposta: unknown): ProvedorFalso {
  const pedidos: PedidoDePlano[] = [];
  return {
    nome: 'falso',
    pedidos,
    async proporPlano(pedido) {
      pedidos.push(pedido);
      if (resposta instanceof Error) throw resposta;
      return resposta;
    },
  };
}
