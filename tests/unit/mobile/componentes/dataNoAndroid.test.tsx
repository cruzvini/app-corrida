// No Android, o seletor é o diálogo do sistema: abre uma vez, respeita os limites e fecha sem mudar.
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { FolhaDeData } from '../../../../apps/mobile/src/componentes/FolhaDeData.android';
import { Calendario } from '../../../../apps/mobile/src/componentes/SeletorDeData.android';

type Opcoes = Parameters<typeof DateTimePickerAndroid.open>[0];

const abrir = jest.spyOn(DateTimePickerAndroid, 'open');
const pedido = (): Opcoes => {
  const opcoes = abrir.mock.calls[0]?.[0];
  if (!opcoes) throw new Error('o diálogo não abriu');
  return opcoes;
};
const EVENTO = { nativeEvent: { timestamp: 0, utcOffset: 0 } };

beforeEach(() => {
  abrir.mockReset();
  abrir.mockImplementation(() => undefined as never);
});

describe('data no Android', () => {
  it('abre o diálogo uma vez, com os limites, e entrega a data escolhida', async () => {
    const aoEscolher = jest.fn();
    const aoFechar = jest.fn();
    await render(
      <FolhaDeData
        aberta
        rotulo="Data do objetivo"
        valor="2026-01-01"
        minima="2027-01-10"
        maxima="2027-12-22"
        aoEscolher={aoEscolher}
        aoFechar={aoFechar}
      />,
    );
    expect(abrir).toHaveBeenCalledTimes(1);
    expect(pedido().value).toEqual(new Date(2027, 0, 10, 12));
    expect(pedido().maximumDate).toEqual(new Date(2027, 11, 22, 12));

    pedido().onValueChange?.(EVENTO, new Date(2027, 2, 14));
    expect(aoEscolher).toHaveBeenCalledWith('2027-03-14');
    expect(aoFechar).toHaveBeenCalledTimes(1);
  });

  it('cancelar só fecha, e fechada não abre nada', async () => {
    const props = { rotulo: 'Início', valor: '2027-01-10', aoEscolher: jest.fn() };
    const aoFechar = jest.fn();
    await render(<FolhaDeData {...props} aberta={false} aoFechar={aoFechar} />);
    expect(abrir).not.toHaveBeenCalled();
    await screen.rerender(<FolhaDeData {...props} aberta aoFechar={aoFechar} />);
    pedido().onDismiss?.();
    expect(aoFechar).toHaveBeenCalledTimes(1);
    expect(props.aoEscolher).not.toHaveBeenCalled();
  });

  it('dentro da folha, a data é um botão que abre o diálogo', async () => {
    const aoEscolher = jest.fn();
    await render(
      <Calendario
        rotulo="Data do objetivo"
        valor="2027-01-17"
        valorEscrito="Domingo, 17 jan"
        aoEscolher={aoEscolher}
      />,
    );
    await fireEvent.press(
      screen.getByRole('button', { name: 'Data do objetivo, Domingo, 17 jan' }),
    );
    pedido().onValueChange?.(EVENTO, new Date(2027, 0, 24));
    expect(aoEscolher).toHaveBeenCalledWith('2027-01-24');
  });
});
