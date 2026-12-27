// O que a tela já diz do treino, enquanto a linha enche (ADR 0242, RN-108).
import { describe, expect, it } from '@jest/globals';
import { act, renderHook } from '@testing-library/react-native';

import { useSituacaoMostrada, type Situacao } from '../../../../../apps/mobile/src/componentes';

const abrir = async (situacao: Situacao) => {
  const { result, rerender } = await renderHook(
    (props: { id: string; situacao: Situacao }) => useSituacaoMostrada(props.id, props.situacao),
    { initialProps: { id: 'a', situacao } },
  );
  return {
    agora: () => ({ mostrada: result.current.mostrada, animar: result.current.animar }),
    encher: () => act(async () => result.current.aoEncher()),
    mudar: (nova: Situacao, id = 'a') => rerender({ id, situacao: nova }),
  };
};

describe('useSituacaoMostrada', () => {
  it.each(['previsto', 'naoFeito', 'semResposta'] as const)(
    'de "%s" para feito, espera a linha encher',
    async (antes) => {
      const { agora, encher, mudar } = await abrir(antes);
      await mudar('feito');
      expect(agora()).toEqual({ mostrada: antes, animar: false });
      await encher();
      expect(agora()).toEqual({ mostrada: 'feito', animar: true });
    },
  );

  it('desmarcar troca na hora', async () => {
    const { agora, mudar } = await abrir('feito');
    await mudar('semResposta');
    expect(agora()).toEqual({ mostrada: 'semResposta', animar: false });
  });

  it('treino que abre feito, ou outro treino no mesmo lugar, não anima', async () => {
    const { agora, mudar } = await abrir('feito');
    expect(agora()).toEqual({ mostrada: 'feito', animar: false });
    await mudar('previsto');
    await mudar('feito', 'b');
    expect(agora()).toEqual({ mostrada: 'feito', animar: false });
  });

  it('a linha que acaba de encher depois de desmarcar não traz "Feito" de volta', async () => {
    const { agora, encher, mudar } = await abrir('previsto');
    await mudar('feito');
    await mudar('previsto');
    await encher();
    expect(agora()).toEqual({ mostrada: 'previsto', animar: false });
  });
});
