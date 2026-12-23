// A linha do treino, de borda a borda, sobre o topo (ADR 0242). Vermelha é o que falta correr;
// branca, com vermelho embaixo, é o que já foi feito.
//
// No dia sem corrida, a mesma linha desenha a outra atividade (ADR 0265). Sem uma coisa nem outra,
// sobra o chão: é o descanso.
import { useMemo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { medidas, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import type { Atividade, Situacao, Trecho } from '../tipos';
import { Enchimento } from './Enchimento';
import { desenharLinha, type DesenhoDaLinha } from './geometria';
import {
  ALTURA_DA_ATIVIDADE,
  desenharAtividade,
  TRACO_DA_ATIVIDADE,
  type DesenhoDaAtividade,
} from './geometriaDaAtividade';

type Props = {
  trechos: readonly Trecho[];
  situacao: Situacao;
  /** Num treino sem trechos, o que desenhar no lugar da corrida. */
  atividade?: Atividade | undefined;
  /** Altura do esforço muito forte: 76 no Hoje, 98 no detalhe de treino antigo, sem zona. */
  altura?: number;
  aoEncher?: (() => void) | undefined;
};

export const TRACEJADO = '14 10';

export function LinhaDoTreino({
  trechos,
  situacao,
  atividade,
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
  const daAtividade = useMemo(
    () => (atividade ? desenharAtividade(atividade, largura) : null),
    [atividade, largura],
  );

  if (soChao && daAtividade) {
    return (
      <View {...FORA_DO_LEITOR} testID={`linha-da-atividade-${situacao}`}>
        <Enchimento
          largura={largura}
          altura={ALTURA_DA_ATIVIDADE}
          feito={situacao === 'feito'}
          aoEncher={aoEncher}
          vazio={
            <DaAtividade
              desenho={daAtividade}
              largura={largura}
              cor={naoFeito ? cores.raia : cores.cor}
              tracejado={naoFeito ? TRACEJADO : undefined}
            />
          }
          cheio={
            <DaAtividade
              desenho={daAtividade}
              largura={largura}
              cor={cores.sobreTopo}
              area={cores.cor}
            />
          }
        />
      </View>
    );
  }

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

/** As anilhas são cheias também no não feito: tracejadas, virariam pontos soltos. */
function DaAtividade({
  desenho: { contorno, area: doFeito, pecas },
  largura,
  cor,
  area,
  tracejado,
}: {
  desenho: DesenhoDaAtividade;
  largura: number;
  cor: string;
  area?: string;
  tracejado?: string | undefined;
}) {
  return (
    <Svg width={largura} height={ALTURA_DA_ATIVIDADE}>
      {area && <Path d={doFeito} fill={area} />}
      <Path
        d={contorno}
        fill="none"
        stroke={cor}
        strokeWidth={TRACO_DA_ATIVIDADE}
        strokeLinejoin="round"
        {...(tracejado ? { strokeDasharray: tracejado } : null)}
      />
      {pecas.map((peca) => (
        <Rect
          key={peca.x}
          x={peca.x}
          y={peca.y}
          width={peca.largura}
          height={peca.altura}
          rx={5}
          fill={cor}
        />
      ))}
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
