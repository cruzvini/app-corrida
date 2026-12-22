import type { PropsDoCalendario } from './SeletorDeData.tipos';

export type PropsDaFolhaDeData = Omit<PropsDoCalendario, 'valorEscrito'> & {
  aberta: boolean;
  aoFechar: () => void;
};
