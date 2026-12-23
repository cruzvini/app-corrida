// Sobre que fundo o componente está. As cores de texto, controle e aviso mudam conforme o fundo, e
// quem sabe disso é o topo, a folha ou a opção marcada, e não a tela.
import { createContext, useContext } from 'react';

import { useTheme, type NomeDaCor } from '../tema';

export type Superficie = 'fundo' | 'folha' | 'marcada' | 'topo' | 'aviso' | 'avisoNoTopo';

export const ContextoDaSuperficie = createContext<Superficie>('fundo');

/** Cor de botão secundário, atalho livre e contador em cada fundo. */
const corDoControle: Readonly<Record<Superficie, NomeDaCor>> = {
  fundo: 'superficie',
  folha: 'superficieNaFolha',
  marcada: 'fundo',
  topo: 'superficieNoTopo',
  aviso: 'fundo',
  avisoNoTopo: 'topo',
};

/** O que cada cor vira sobre o topo, que é escuro nos dois temas. */
const SOBRE_O_TOPO: Readonly<Partial<Record<NomeDaCor, NomeDaCor>>> = {
  texto: 'sobreTopo',
  textoSecundario: 'sobreTopoSecundario',
  traco: 'sobreTopo',
  risco: 'sobreTopo',
  linha: 'superficieNoTopo',
};

export const useSuperficie = () => useContext(ContextoDaSuperficie);
export const useCorDoControle = (): NomeDaCor => corDoControle[useSuperficie()];

export const ehNoTopo = (superficie: Superficie) =>
  superficie === 'topo' || superficie === 'avisoNoTopo';

/** O valor da cor no tema e no fundo em que o componente está. */
export function useCor(nome: NomeDaCor): string {
  const { cores } = useTheme();
  const noTopo = ehNoTopo(useSuperficie());
  return cores[(noTopo && SOBRE_O_TOPO[nome]) || nome];
}
