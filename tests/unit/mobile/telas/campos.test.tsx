// O que nasce atrás do rodapé, ou do teclado, aparece sem a pessoa rolar (DS-21). As medidas são de
// mentira: no Jest, nada tem tamanho.
import { describe, expect, jest, test } from '@jest/globals';
import { renderHook } from '@testing-library/react-native';

import { useCampos } from '../../../../apps/mobile/src/telas/setup/campos';

type Caixa = { y: number; altura: number };
const com = ({ y, altura }: Caixa) => ({
  measureInWindow: (medir: (...medidas: number[]) => void) => medir(0, y, 375, altura),
});

async function mostrar(caixa: Caixa, rolado = 0) {
  const { result } = await renderHook(() => useCampos([]));
  const { current: campos } = result;
  const scrollTo = jest.fn();
  // A parte que rola vai de 100 a 400: o teclado cobre o resto.
  campos.registrarRolagem({ ...com({ y: 100, altura: 300 }), scrollTo } as never);
  campos.registrarConteudo(com({ y: 100 - rolado, altura: 900 }) as never);
  campos.registrarCaixa('frase', com(caixa) as never);
  campos.mostrarInteiro('frase');
  campos.mostrarInteiro('outra');
  return scrollTo.mock.calls;
}

describe('mostrarInteiro', () => {
  test('rola só até a caixa ficar inteira, 12 acima do rodapé', async () => {
    expect(await mostrar({ y: 360, altura: 63 })).toEqual([[{ y: 35, animated: true }]]);
    expect(await mostrar({ y: 360, altura: 63 }, 50)).toEqual([[{ y: 85, animated: true }]]);
  });

  test('o que já está à vista não se mexe', async () => {
    expect(await mostrar({ y: 325, altura: 63 })).toEqual([]);
  });
});
