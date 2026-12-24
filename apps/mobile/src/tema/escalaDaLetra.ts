// Tamanho de letra que a pessoa escolheu no sistema.
//
// No aparelho, o React Native já aumenta o texto sozinho; aqui só se descobre quanto, para a tela
// se reorganizar. A web não tem essa configuração, então a versão de conferência aceita `?letra=2`
// no endereço e o componente Texto aumenta por conta própria.
import { createContext, useContext } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

import { MODO_DE_CONFERENCIA } from '../conferencia';

/** A partir daqui, nome e pace ficam um sobre o outro, e os botões empilham. */
const LETRA_GRANDE = 1.3;
/** A partir daqui, o ícone da outra atividade sai da linha do Plano. */
const LETRA_MUITO_GRANDE = 1.6;
/** Ícone que informa cresce junto com o texto, até este limite. */
const AUMENTO_MAXIMO_DO_ICONE = 1.6;

export function lerEscalaDoEndereco(busca: string): number | null {
  const valor = Number(new URLSearchParams(busca).get('letra'));
  return valor >= 1 && valor <= 3 ? valor : null;
}

/** Escala simulada na web de conferência; nula no aparelho e na web comum. */
export const escalaSimulada: number | null =
  MODO_DE_CONFERENCIA && Platform.OS === 'web' && typeof window !== 'undefined'
    ? lerEscalaDoEndereco(window.location.search)
    : null;

/** Verdadeiro onde a letra e os ícones ficam no tamanho padrão, com qualquer letra no sistema. */
export const LetraFixa = createContext(false);

export type EscalaDaLetra = {
  readonly escala: number;
  readonly grande: boolean;
  readonly muitoGrande: boolean;
  readonly doIcone: number;
  /** Dentro de `LetraFixa`: o texto também não pode crescer por conta do sistema. */
  readonly fixa: boolean;
};

export function useEscalaDaLetra(): EscalaDaLetra {
  const { fontScale } = useWindowDimensions();
  const fixa = useContext(LetraFixa);
  const escala = fixa ? 1 : (escalaSimulada ?? fontScale);
  return {
    escala,
    grande: escala >= LETRA_GRANDE,
    muitoGrande: escala >= LETRA_MUITO_GRANDE,
    doIcone: Math.min(Math.max(escala, 1), AUMENTO_MAXIMO_DO_ICONE),
    fixa,
  };
}
