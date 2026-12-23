// A linha do treino em tamanho pequeno: faixa, Plano e antes e depois (ADR 0242). A largura é a
// distância, então dá para comparar os treinos da semana de olho.
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { medidas, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import { Icone } from '../Icone';
import type { Corrida, FiguraDoDia, Situacao } from '../tipos';
import { desenharSilhueta, escalaDaSemana, tamanhoTotal } from './geometria';

/** Largura da corrida e caminhada, que é medida em tempo e não entra na escala da semana. */
const LARGURA_POR_TEMPO = 36;

export type Escala = { readonly altura: number; readonly porKm: number };

/** Escala comum às figuras de uma lista: a maior corrida cabe, e as outras encolhem junto. */
export function escalaDasFiguras(
  figuras: readonly (FiguraDoDia | null | undefined)[],
  medida: { altura: number; porKm: number; larguraMaxima: number },
): Escala {
  const distancias = figuras.flatMap((figura) =>
    figura?.tipo === 'corrida' && !figura.corrida.porTempo
      ? [tamanhoTotal(figura.corrida.trechos)]
      : [],
  );
  return { altura: medida.altura, porKm: escalaDaSemana(distancias, medida) };
}

export function Silhueta({
  corrida,
  situacao,
  escala,
  justa = false,
}: {
  corrida: Corrida;
  situacao: Situacao;
  escala: Escala;
  /** Na altura do desenho, para ficar no centro da linha. Sem ela, os dias dividem o mesmo chão. */
  justa?: boolean;
}) {
  const { cores } = useTheme();
  const desenho = desenharSilhueta(
    corrida.trechos,
    escala.altura,
    corrida.porTempo ? { largura: LARGURA_POR_TEMPO } : { porKm: escala.porKm },
    justa,
  );
  const cheia = situacao === 'feito';
  const cor = cheia ? cores.cor : situacao === 'naoFeito' ? cores.contorno : cores.traco;

  return (
    <View {...FORA_DO_LEITOR} testID={`silhueta-${situacao}`}>
      <Svg width={desenho.largura} height={desenho.altura}>
        <Path
          d={desenho.caminho}
          fill={cheia ? cor : 'none'}
          stroke={cor}
          strokeWidth={cheia ? 0.8 : desenho.traco}
          strokeLinejoin="round"
          {...(situacao === 'naoFeito' ? { strokeDasharray: '3 3' } : null)}
        />
      </Svg>
    </View>
  );
}

/** A silhueta da corrida ou, no lugar dela, o ícone da outra atividade. */
export function Figura({
  figura,
  escala,
  icone = medidas.faixa.icone,
  justa = false,
}: {
  figura: FiguraDoDia;
  escala: Escala;
  icone?: number;
  justa?: boolean;
}) {
  return figura.tipo === 'corrida' ? (
    <Silhueta corrida={figura.corrida} situacao={figura.situacao} escala={escala} justa={justa} />
  ) : (
    <Icone nome={figura.atividade} tamanho={icone} cor="textoSecundario" />
  );
}
