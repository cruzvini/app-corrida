// Liga a loja ao React: um provedor na raiz do app e os hooks das telas.
import type { Contexto, Estado } from '@app-corrida/rules-engine';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { acompanharODia } from './acompanharODia';
import { criarLoja, type Acoes, type Loja, type Retrato } from './loja';
import { dependenciasDoApp } from './motor';

const ContextoDaLoja = createContext<Loja | null>(null);

type Props = {
  /** Só os testes passam uma: relógio parado e armazenamento na memória. */
  loja?: Loja;
  children: ReactNode;
};

export function ProvedorDoEstado({ loja: dada, children }: Props) {
  const [loja] = useState(() => dada ?? criarLoja(dependenciasDoApp()));
  useEffect(() => {
    void loja.acoes.abrir();
    return acompanharODia(loja.acoes.conferirODia, loja.relogio);
  }, [loja]);
  return <ContextoDaLoja.Provider value={loja}>{children}</ContextoDaLoja.Provider>;
}

function useLoja(): Loja {
  const loja = useContext(ContextoDaLoja);
  if (!loja) throw new Error('Falta o ProvedorDoEstado na raiz do app.');
  return loja;
}

/** Tudo o que a tela lê. Muda a cada ação e quando o dia vira. */
export function useRetrato(): Retrato {
  const loja = useLoja();
  return useSyncExternalStore(loja.ouvir, loja.retrato, loja.retrato);
}

/** As ações não mudam entre desenhos: podem ir direto para `onPress` e `useEffect`. */
export function useAcoes(): Acoes {
  return useLoja().acoes;
}

/**
 * Monta uma tela a partir do estado e do dia, e só refaz a conta quando um deles muda:
 * `useTela(montarTelaDoPlano)`. Para passar mais dados, a função precisa vir de um `useCallback`.
 */
export function useTela<T>(montar: (estado: Estado, contexto: Contexto) => T): T {
  const { estado, contexto } = useRetrato();
  return useMemo(() => montar(estado, contexto), [montar, estado, contexto]);
}
