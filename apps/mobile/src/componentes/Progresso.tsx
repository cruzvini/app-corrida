// Onde a pessoa está no setup: uma barra de borda a borda, sob a navegação.
import { StyleSheet, View } from 'react-native';

import { medidas, useTheme } from '../tema';
import { useSuperficie } from './superficie';

export function Progresso({ passo, total }: { passo: number; total: number }) {
  const { cores } = useTheme();
  const sobreCor = useSuperficie() === 'cor';
  return (
    <View
      testID="progresso"
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Passo ${passo} de ${total}`}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={passo}
      style={[estilos.trilho, { backgroundColor: sobreCor ? cores.sobreCorTrilho : cores.linha }]}
    >
      <View
        style={[
          estilos.feito,
          {
            width: `${(passo / total) * 100}%`,
            backgroundColor: sobreCor ? cores.sobreCor : cores.traco,
          },
        ]}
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
