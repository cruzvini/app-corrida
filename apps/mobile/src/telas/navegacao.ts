// Para onde as telas levam. O nome da origem vai junto, porque é o texto do voltar.
import { useRouter } from 'expo-router';
import { useMemo } from 'react';

import type { Origem } from '../textos';

export function useNavegar() {
  const router = useRouter();
  return useMemo(
    () => ({
      abrirTreino: (id: string, origem?: Origem) =>
        router.navigate({ pathname: '/treino/[id]', params: { id, ...de(origem) } }),
      /** Com uma mudança, ela já vem aberta. */
      abrirMudancas: (origem?: Origem, mudanca?: string | null) =>
        router.navigate({
          pathname: '/mudancas',
          params: { ...de(origem), ...(mudanca ? { mudanca } : null) },
        }),
      abrirMudarOPlano: (origem?: Origem) =>
        router.navigate({ pathname: '/mudar-plano', params: de(origem) }),
      /** Sem origem, veio de um treino, e volta a ele depois de confirmar. */
      abrirTempoRecente: (origem?: Origem) =>
        router.navigate({ pathname: '/tempo-recente', params: de(origem) }),
      /** `anteriores` abre a lista das semanas que passaram, em "Corri e não marquei". */
      abrirPlano: ({ anteriores = false }: { anteriores?: boolean } = {}) =>
        router.navigate({
          pathname: '/plano',
          params: anteriores ? { anteriores: 'abertas' } : {},
        }),
      voltar: () => (router.canGoBack() ? router.back() : router.replace('/')),
      irParaOHoje: () => router.dismissTo('/'),
    }),
    [router],
  );
}

const de = (origem: Origem | undefined) => (origem ? { origem } : {});
