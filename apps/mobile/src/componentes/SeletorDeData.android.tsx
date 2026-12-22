// No Android, o seletor é um diálogo do sistema: a folha mostra a data num botão que o abre.
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { Botao } from './Botao';
import { limitar, paraDate, paraTexto } from './data';
import type { PropsDoCalendario } from './SeletorDeData.tipos';

type PropsDoDialogo = Omit<PropsDoCalendario, 'valorEscrito' | 'rotulo'> & {
  aoFechar?: () => void;
};

export function abrirDialogoDeData({
  valor,
  minima,
  maxima,
  aoEscolher,
  aoFechar,
}: PropsDoDialogo): void {
  DateTimePickerAndroid.open({
    mode: 'date',
    value: paraDate(limitar(valor, minima, maxima)),
    ...(minima ? { minimumDate: paraDate(minima) } : null),
    ...(maxima ? { maximumDate: paraDate(maxima) } : null),
    onValueChange: (_, data) => aoEscolher(paraTexto(data)),
    ...(aoFechar ? { onDismiss: aoFechar } : null),
  });
}

export function Calendario({ valorEscrito, rotulo, ...props }: PropsDoCalendario) {
  return (
    <Botao
      testID="calendario"
      rotulo={valorEscrito}
      rotuloDeAcessibilidade={`${rotulo}, ${valorEscrito}`}
      variante="secundario"
      aoTocar={() => abrirDialogoDeData(props)}
    />
  );
}
