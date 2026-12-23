import type { PropsDoCalendario } from './SeletorDeData.tipos';

export type PropsDaFolhaDeData = Omit<PropsDoCalendario, 'valorEscrito'> & {
  aberta: boolean;
  aoFechar: () => void;
  /** Em cima do calendário. No Android, o diálogo do sistema não tem onde mostrar. */
  nota?: string | undefined;
};
