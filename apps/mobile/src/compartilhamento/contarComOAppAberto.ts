import { AppState } from 'react-native';

/**
 * Chama `aoTerminar` depois de `ms` com o app aberto. Em segundo plano, a conta para, e segue de onde
 * estava na volta: quem saiu para o app que recebe o treino tem o tempo inteiro para ele. Devolve como
 * cancelar.
 */
export function contarComOAppAberto(ms: number, aoTerminar: () => void): () => void {
  let falta = ms;
  let desde = 0;
  let temporizador: ReturnType<typeof setTimeout> | null = null;

  const parar = () => {
    if (temporizador === null) return;
    clearTimeout(temporizador);
    temporizador = null;
    // O relógio do aparelho pode ter mudado no meio: a conta nunca aumenta nem passa do que faltava.
    falta -= Math.min(Math.max(Date.now() - desde, 0), falta);
  };
  const contar = () => {
    if (temporizador !== null) return;
    desde = Date.now();
    temporizador = setTimeout(() => {
      escuta.remove();
      aoTerminar();
    }, falta);
  };

  const escuta = AppState.addEventListener('change', (situacao) => {
    if (situacao === 'background') parar();
    else contar();
  });
  // A folha pode fechar justamente porque o outro app abriu.
  if (AppState.currentState !== 'background') contar();

  return () => {
    parar();
    escuta.remove();
  };
}
