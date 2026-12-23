// Leitor de tela, movimento reduzido e resposta tátil.
import * as Haptics from 'expo-haptics';
import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { AccessibilityInfo, Animated, Platform, type View, type ViewProps } from 'react-native';

/** Desenho que repete o que já está escrito: o leitor de tela pula. */
export const FORA_DO_LEITOR = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
  'aria-hidden': true,
} as const satisfies ViewProps;

/** O que aceita o foco do leitor de tela. */
export type AlvoDeFoco = ComponentRef<typeof View>;

/** Lê um texto em voz alta quando algo muda sem a tela mudar ("Feito", "Desmarcado"). */
export function anunciar(texto: string): void {
  if (Platform.OS === 'web') anunciarNaWeb(texto);
  else AccessibilityInfo.announceForAccessibility(texto);
}

const ESPERA_DO_ANUNCIO = 100;

/** Outra coisa muda no mesmo toque e também se anuncia: esta espera e entra na fila, sem calar a primeira. */
export function anunciarDepois(texto: string): void {
  setTimeout(() => {
    if (Platform.OS === 'web') anunciarNaWeb(texto, { junto: true });
    else AccessibilityInfo.announceForAccessibilityWithOptions(texto, { queue: true });
  }, ESPERA_DO_ANUNCIO);
}

// O react-native-web não anuncia nada; uma região viva faz o mesmo papel na versão de validação.
let regiaoViva: HTMLElement | null = null;
function anunciarNaWeb(texto: string, { junto = false } = {}): void {
  if (typeof document === 'undefined') return;
  if (!regiaoViva) {
    regiaoViva = document.createElement('div');
    regiaoViva.setAttribute('aria-live', 'polite');
    regiaoViva.setAttribute('data-testid', 'anuncio');
    regiaoViva.style.cssText =
      'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';
    document.body.appendChild(regiaoViva);
  }
  if (!junto) {
    regiaoViva.textContent = texto;
    return;
  }
  // Só o que entra na região é lido.
  const frase = document.createElement('p');
  frase.textContent = texto;
  regiaoViva.appendChild(frase);
}

/** Leva o foco do leitor de tela para um elemento: título da folha, campo com erro. */
export function focarNoLeitor(alvo: RefObject<AlvoDeFoco | null>): void {
  if (!alvo.current) return;
  if (Platform.OS === 'web') alvo.current.focus();
  else AccessibilityInfo.sendAccessibilityEvent(alvo.current, 'focus');
}

/**
 * Na web, o `Pressable` troca o `aria-disabled` pelo `disabled` dele, que tiraria o foco do botão. Aqui
 * ele vai direto no elemento, e quem está com o foco continua com ele (P-346).
 */
export function useIndisponivelNaWeb(
  alvo: RefObject<AlvoDeFoco | null>,
  indisponivel: boolean,
): void {
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const elemento = alvo.current as unknown as Partial<HTMLElement> | null;
    if (indisponivel) elemento?.setAttribute?.('aria-disabled', 'true');
    else elemento?.removeAttribute?.('aria-disabled');
  }, [alvo, indisponivel]);
}

export function useMovimentoReduzido(): boolean {
  const [reduzido, setReduzido] = useState(false);
  useEffect(() => {
    let montado = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((valor) => {
      if (montado) setReduzido(valor);
    });
    const escuta = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduzido);
    return () => {
      montado = false;
      escuta.remove();
    };
  }, []);
  return reduzido;
}

/** Valor animado que dura enquanto o componente existir. */
export function useValorAnimado(inicial: number): Animated.Value {
  const [valor] = useState(() => new Animated.Value(inicial));
  return valor;
}

/** Na web, o driver nativo não existe, e pedi-lo só gera aviso no console. */
export const DRIVER_NATIVO = Platform.OS !== 'web';

/**
 * Vibração curta. Nunca é o único sinal: o iPhone não vibra com pouca bateria nem com a função
 * desligada, e por isso a falha é ignorada.
 */
const semFalhar = (vibracao: () => Promise<void>) => () => {
  if (Platform.OS === 'web') return;
  vibracao().catch(() => undefined);
};

export const vibrar = {
  /** Marcar um treino. */
  leve: semFalhar(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** Escolher opção, atalho ou contador. */
  selecao: semFalhar(() => Haptics.selectionAsync()),
  /** A linha encheu; a mudança foi confirmada. */
  sucesso: semFalhar(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
} as const;
