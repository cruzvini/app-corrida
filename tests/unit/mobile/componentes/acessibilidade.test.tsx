// O que só a web precisa: o Pressable dela não repassa o `aria-disabled` (P-346).
import { afterEach, expect, jest, test } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';
import { Platform } from 'react-native';

import {
  useIndisponivelNaWeb,
  type AlvoDeFoco,
} from '../../../../apps/mobile/src/componentes/acessibilidade';

afterEach(() => {
  jest.restoreAllMocks();
});

function elemento() {
  const atributos = new Map<string, string>();
  const alvo = {
    setAttribute: (nome: string, valor: string) => void atributos.set(nome, valor),
    removeAttribute: (nome: string) => void atributos.delete(nome),
  };
  return { atributos, ref: { current: alvo as unknown as AlvoDeFoco } };
}

test('P-346: na web, o botão no limite se diz indisponível, e deixa de dizer quando volta a valer', async () => {
  jest.replaceProperty(Platform, 'OS', 'web');
  const { atributos, ref } = elemento();
  const { rerender } = await renderHook((sim: boolean) => useIndisponivelNaWeb(ref, sim), {
    initialProps: true,
  });
  expect(Object.fromEntries(atributos)).toEqual({ 'aria-disabled': 'true' });
  await rerender(false);
  expect(atributos.size).toBe(0);
});

test('no iPhone e no Android, o elemento não é tocado: o próprio botão diz', async () => {
  const { atributos, ref } = elemento();
  await renderHook(() => useIndisponivelNaWeb(ref, true));
  expect(atributos.size).toBe(0);
});
