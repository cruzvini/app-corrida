// API pública dos provedores de plano (ADRs 0005, 0128 e 0245).
export {
  gerarPlano,
  type FalhaAoGerar,
  type PedidoDePlano,
  type ProvedorDePlano,
} from './provedor';
export { provedorLocal } from './local';
export { criarProvedorFalso, type ProvedorFalso } from './falso';

export const NOME_DO_PACOTE = '@app-corrida/ai-provider';

/** Fumaça do import sem build (ADR 0134). Sai quando o app usar o provedor de verdade. */
export function identificar(): string {
  return NOME_DO_PACOTE;
}
