// API pública dos provedores de plano (ADRs 0005, 0128 e 0245).
export {
  gerarPlano,
  type FalhaAoGerar,
  type PedidoDePlano,
  type ProvedorDePlano,
} from './provedor';
export { provedorLocal } from './local';
export { criarProvedorFalso, type ProvedorFalso } from './falso';
