// O dia vira com o app aberto, à meia-noite do aparelho, e também enquanto ele estava no fundo
// (RN-34).
import { AppState } from 'react-native';

import { msAteAMeiaNoite, type Relogio } from './relogio';

/** O temporizador pode disparar um pouco antes da hora: aí confere de novo logo depois. */
const ESPERA_MINIMA_MS = 1000;

/** Chama `conferir` quando o dia pode ter virado. Devolve como parar. */
export function acompanharODia(conferir: () => void, relogio: Relogio): () => void {
  let temporizador: ReturnType<typeof setTimeout>;
  const armar = () => {
    clearTimeout(temporizador);
    const falta = Math.max(msAteAMeiaNoite(relogio.agora()), ESPERA_MINIMA_MS);
    temporizador = setTimeout(conferirDeNovo, falta);
  };
  const conferirDeNovo = () => {
    conferir();
    armar();
  };
  const escuta = AppState.addEventListener('change', (situacao) => {
    // No fundo, o sistema pausa o temporizador.
    if (situacao === 'active') conferirDeNovo();
  });
  armar();
  return () => {
    clearTimeout(temporizador);
    escuta.remove();
  };
}
