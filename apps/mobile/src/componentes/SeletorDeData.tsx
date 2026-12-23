// Seletor de data do sistema. No iPhone, o calendário aparece dentro da folha; no Android, é o
// diálogo do sistema (SeletorDeData.android.tsx); na web, que só serve para validar, um input
// (SeletorDeData.web.tsx).
import DateTimePicker from '@react-native-community/datetimepicker';

import { useTheme } from '../tema';
import { limitar, paraDate, paraTexto } from './data';
import type { PropsDoCalendario } from './SeletorDeData.tipos';

export function Calendario({ valor, minima, maxima, aoEscolher, rotulo }: PropsDoCalendario) {
  const { cores, esquema } = useTheme();
  return (
    <DateTimePicker
      testID="calendario"
      mode="date"
      display="inline"
      locale="pt-BR"
      accessibilityLabel={rotulo}
      value={paraDate(limitar(valor, minima, maxima))}
      {...(minima ? { minimumDate: paraDate(minima) } : null)}
      {...(maxima ? { maximumDate: paraDate(maxima) } : null)}
      // O iPhone escreve em branco por cima do destaque: `atual` sumiria no escuro.
      accentColor={cores.cor}
      themeVariant={esquema === 'escuro' ? 'dark' : 'light'}
      onValueChange={(_, data) => aoEscolher(paraTexto(data))}
    />
  );
}
