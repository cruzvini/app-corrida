// Sobre que fundo o componente está. O botão secundário, o atalho e o aviso mudam de cor conforme
// o fundo, e quem sabe disso é a folha, a opção marcada ou o campo de feito, e não a tela.
import { createContext, useContext } from 'react';

import type { NomeDaCor } from '../tema';

export type Superficie = 'fundo' | 'folha' | 'marcada' | 'aviso' | 'cor';

export const ContextoDaSuperficie = createContext<Superficie>('fundo');

/** Cor de botão secundário, atalho livre e contador em cada fundo. */
const corDoControle: Readonly<Record<Superficie, NomeDaCor>> = {
  fundo: 'superficie',
  folha: 'superficieNaFolha',
  marcada: 'fundo',
  aviso: 'fundo',
  cor: 'sobreCorBotao',
};

export const useSuperficie = () => useContext(ContextoDaSuperficie);
export const useCorDoControle = (): NomeDaCor => corDoControle[useSuperficie()];
