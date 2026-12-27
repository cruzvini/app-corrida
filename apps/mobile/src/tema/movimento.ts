// Durações e curvas do Live Run (3-design.md, "Movimento e resposta tátil").
// Tela de todo dia abre parada: só o que responde a um toque se mexe.
import { Easing } from 'react-native';

export const duracao = {
  /** A cor enche a linha do treino. */
  encher: 700,
  /** A folha sobe e desce. */
  descer: 260,
  /** Os campos de uma opção abrem; "Feito" entra no alto do treino. */
  abrir: 220,
  /** "Continua" vira "recomeça", em cima do botão. */
  trocarOEfeito: 150,
  /** Troca de estado, e tudo quando o sistema pede menos movimento. */
  trocar: 120,
} as const;

export const curva = {
  encher: Easing.bezier(0.65, 0, 0.35, 1),
  descer: Easing.bezier(0.22, 1, 0.36, 1),
} as const;
