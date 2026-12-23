// Onde a pessoa está no setup: uma barra de borda a borda, sob a navegação.
import { StyleSheet, View } from 'react-native';

import { medidas } from '../tema';
import { useCor } from './superficie';

export function Progresso({ passo, total }: { passo: number; total: number }) {
  const corDoTrilho = useCor('linha');
  const corDoFeito = useCor('texto');
  return (
    <View
      testID="progresso"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Passo ${passo} de ${total}`}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={passo}
      style={[estilos.trilho, { backgroundColor: corDoTrilho }]}
    >
      <View
        style={[estilos.feito, { width: `${(passo / total) * 100}%`, backgroundColor: corDoFeito }]}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  trilho: { height: medidas.progresso.altura },
  feito: {
    height: medidas.progresso.altura,
    borderTopRightRadius: medidas.progresso.raio,
    borderBottomRightRadius: medidas.progresso.raio,
  },
});
