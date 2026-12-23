// O único lugar em que o app liga o motor de regras, o provedor de plano e o armazenamento de
// verdade (ADRs 0231 e 0245). Trocar o provedor local por um com IA, ou o aparelho pelo Supabase,
// é mudar este arquivo.
import { gerarPlano, provedorLocal } from '@app-corrida/ai-provider';
import * as motor from '@app-corrida/rules-engine';

import { compartilhamento } from '../compartilhamento';
import { criarRepositorioLocal } from '../dados';
import type { Dependencias } from './loja';
import { relogioDoAparelho } from './relogio';

export { motor };

export type Motor = Pick<
  typeof motor,
  | 'abrirODia'
  | 'aceitarAlternativa'
  | 'aplicar'
  | 'classificarMudanca'
  | 'completarRespostas'
  | 'desfazer'
  | 'desmarcar'
  | 'dispensarAviso'
  | 'editarRespostas'
  | 'efeitoDaEdicao'
  | 'estadoInicial'
  | 'exportarTreino'
  | 'guardarRascunho'
  | 'iniciarPlano'
  | 'marcarFeito'
  | 'marcarNaoFeito'
  | 'metaAoSair'
  | 'mudarRespostas'
  | 'pedidoDeRitmo'
  | 'prever'
  | 'respostasParaMudar'
  | 'salvarRegistro'
  | 'validarResposta'
  | 'voltarParaOPlano'
>;

/** O que o app usa de verdade. Os testes montam as próprias. */
export function dependenciasDoApp(): Dependencias {
  return {
    motor,
    gerarPlano: (respostas, contexto) => gerarPlano(provedorLocal, respostas, contexto),
    repositorio: criarRepositorioLocal(motor.lerEstado),
    relogio: relogioDoAparelho,
    compartilhamento,
  };
}
