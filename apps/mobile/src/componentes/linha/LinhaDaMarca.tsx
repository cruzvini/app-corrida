// O pulso do ícone Ritmo que vira treino, no campo azul do primeiro passo do setup.
import { useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { espaco, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import { caminhoDaMarca } from './geometria';

const ALTURA = 96;
const ALTURA_MINIMA_DA_TELA = 700;

export function LinhaDaMarca() {
  const { cores } = useTheme();
  const { width, height } = useWindowDimensions();
  // Tela baixa: fica só o nome e a contagem, para a pergunta aparecer inteira.
  if (height < ALTURA_MINIMA_DA_TELA) return null;
  return (
    <View {...FORA_DO_LEITOR} style={{ paddingTop: espaco[1], paddingBottom: espaco[3] }}>
      <Svg width={width} height={ALTURA}>
        <Path
          d={caminhoDaMarca(width)}
          fill="none"
          stroke={cores.sobreCor}
          strokeWidth={8}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}
