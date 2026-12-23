// Android e web: não há Apple Watch para receber o treino, e nada disto é empacotado (RN-75). O do
// iPhone está em compartilhamento.ios.ts, que o Metro escolhe sozinho.
import type { Compartilhamento } from './tipos';

export const compartilhamento: Compartilhamento | null = null;
