// A linha do treino, de borda a borda, sobre o topo (ADR 0242). Vermelha é o que falta correr;
// branca, com vermelho embaixo, é o que já foi feito.
//
// Sem trechos, sobra o chão: é o descanso e o dia só com outra atividade.
import { useMemo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { medidas, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import type { Situacao, Trecho } from '../tipos';
import { Enchimento } from './Enchimento';
import { desenharLinha, type DesenhoDaLinha } from './geometria';

type Props = {
  trechos: readonly Trecho[];
  situacao: Situacao;
  /** Altura do esforço muito forte: 76 no Hoje, 98 no detalhe de treino antigo, sem zona. */
  altura?: number;
  aoEncher?: (() => void) | undefined;
};

export const TRACEJADO = '14 10';

export function LinhaDoTreino({
  trechos,
  situacao,
  altura = medidas.linhaDoTreino.alturaNoHoje,
  aoEncher,
}: Props) {
  const { cores } = useTheme();
  const largura = useWindowDimensions().width;
  const desenho = useMemo(
    () => desenharLinha(trechos, largura, altura),
    [trechos, largura, altura],
  );
  const soChao = trechos.length === 0;
  const naoFeito = situacao === 'naoFeito';

  return (
    <View {...FORA_DO_LEITOR} testID={`linha-do-treino-${situacao}`}>
      <Enchimento
        largura={largura}
        altura={soChao ? medidas.linhaDoTreino.chaoDoDescanso : desenho.altura}
        feito={situacao === 'feito'}
        aoEncher={aoEncher}
        vazio={
          soChao ? (
            <Chao cor={cores.raia} largura={largura} />
          ) : (
            <Contorno
              desenho={desenho}
              cor={naoFeito ? cores.raia : cores.cor}
              tracejado={naoFeito ? TRACEJADO : undefined}
            />
          )
        }
        cheio={
          soChao ? (
            <Chao cor={cores.cor} largura={largura} />
          ) : (
            <Contorno desenho={desenho} cor={cores.sobreTopo} area={cores.cor} />
          )
        }
      />
    </View>
  );
}

function Contorno({
  desenho,
  cor,
  area,
  tracejado,
}: {
  desenho: DesenhoDaLinha;
  cor: string;
  area?: string;
  tracejado?: string | undefined;
}) {
  return (
    <Svg width={desenho.largura} height={desenho.altura}>
      {area && <Path d={desenho.area} fill={area} />}
      <Path
        d={desenho.contorno}
        fill="none"
        stroke={cor}
        strokeWidth={desenho.traco}
        strokeLinejoin="round"
        {...(tracejado ? { strokeDasharray: tracejado } : null)}
      />
    </Svg>
  );
}

function Chao({ cor, largura }: { cor: string; largura: number }) {
  const altura = medidas.linhaDoTreino.chaoDoDescanso;
  return (
    <Svg width={largura} height={altura}>
      <Rect width={largura} height={altura} fill={cor} />
    </Svg>
  );
}
