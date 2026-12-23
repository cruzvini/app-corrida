// A linha do treino em cinco raias, uma por zona cardíaca, no detalhe (ADR 0253). Fica fora do leitor
// de tela: as linhas de texto dos blocos, logo abaixo, dizem tudo.
import { useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { margemDaTela, medidas, useEscalaDaLetra, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import { Texto } from '../Texto';
import type { NumeroDaRaia, Situacao, Trecho } from '../tipos';
import { Enchimento } from './Enchimento';
import {
  ALTURA_DAS_RAIAS,
  desenharRaias,
  raiasUsadas,
  type DesenhoDasRaias,
} from './geometriaDasRaias';
import { TRACEJADO } from './LinhaDoTreino';

/** O que se lê nas raias. Vem de `textos/nomesCurtos`. */
export type RotulosDasRaias = {
  /** "Zona cardíaca de cada trecho". */
  readonly legenda: string;
  /** O esforço de cada raia: "Bem leve" na 1, "Muito forte" na 5. */
  readonly nomes: Readonly<Record<NumeroDaRaia, string>>;
};

type Props = {
  trechos: readonly Trecho[];
  situacao: Situacao;
  rotulos: RotulosDasRaias;
  aoEncher?: (() => void) | undefined;
};

const { raias } = medidas;
/** De cima para baixo. */
const RAIAS: readonly NumeroDaRaia[] = [5, 4, 3, 2, 1];

export function Raias({ trechos, situacao, rotulos, aoEncher }: Props) {
  const { cores } = useTheme();
  const { width: largura } = useWindowDimensions();
  // A raia não cresce com a letra: a partir de 130% ficam só os números.
  const { grande } = useEscalaDaLetra();
  const inicio = grande ? raias.inicioSemNomes : raias.inicioDaLinha;
  const fim = largura - raias.margemDireita;

  const { previsto, feito } = useMemo(
    () => ({
      previsto: desenharRaias(trechos, { inicio, fim }),
      feito: desenharRaias(trechos, { inicio, fim, borda: largura }),
    }),
    [trechos, inicio, fim, largura],
  );
  const usadas = useMemo(() => raiasUsadas(trechos), [trechos]);
  const naoFeito = situacao === 'naoFeito';

  return (
    <View {...FORA_DO_LEITOR} testID={`raias-${situacao}`}>
      <View style={estilos.legenda}>
        <Texto estilo="apoio" cor="textoSecundario">
          {rotulos.legenda}
        </Texto>
      </View>
      <View style={{ height: ALTURA_DAS_RAIAS }}>
        <Svg width={largura} height={ALTURA_DAS_RAIAS} style={StyleSheet.absoluteFill}>
          <Path d={fiosAte(largura)} stroke={cores.raia} strokeWidth={raias.fio} />
        </Svg>
        <View style={StyleSheet.absoluteFill}>
          <Enchimento
            largura={largura}
            altura={ALTURA_DAS_RAIAS}
            feito={situacao === 'feito'}
            aoEncher={aoEncher}
            vazio={
              <Linha
                desenho={previsto}
                largura={largura}
                cor={naoFeito ? cores.raia : cores.cor}
                tracejado={naoFeito ? TRACEJADO : undefined}
              />
            }
            cheio={
              <Linha desenho={feito} largura={largura} cor={cores.sobreTopo} area={cores.cor} />
            }
          />
        </View>
        {RAIAS.map((raia) => {
          const usada = usadas.has(raia);
          const cor = usada ? 'texto' : 'textoSecundario';
          return (
            <View key={raia} style={estilos.raia} testID={`raia-${raia}`}>
              <View style={{ minWidth: raias.numero }}>
                <Texto estilo={usada ? 'raiaForte' : 'raia'} cor={cor}>
                  {raia}
                </Texto>
              </View>
              {!grande && (
                <Texto estilo={usada ? 'nomeDaRaiaForte' : 'nomeDaRaia'} cor={cor}>
                  {rotulos.nomes[raia]}
                </Texto>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Seis fios, meio ponto para dentro, para cada um ocupar um ponto inteiro. */
const fiosAte = (largura: number) =>
  Array.from(
    { length: raias.quantas + 1 },
    (_, i) => `M0 ${i * raias.altura + raias.fio / 2}H${largura}`,
  ).join('');

function Linha({
  desenho,
  largura,
  cor,
  area,
  tracejado,
}: {
  desenho: DesenhoDasRaias;
  largura: number;
  cor: string;
  area?: string;
  tracejado?: string | undefined;
}) {
  const comum = { fill: 'none', stroke: cor, strokeLinejoin: 'round' } as const;
  return (
    <Svg width={largura} height={ALTURA_DAS_RAIAS}>
      {area && <Path d={desenho.area} fill={area} />}
      {desenho.finos.length > 0 && (
        <Path {...comum} d={desenho.finos.join('')} strokeWidth={desenho.tracoFino} />
      )}
      {desenho.grossos.map((d) => (
        <Path
          key={d}
          {...comum}
          d={d}
          strokeWidth={desenho.traco}
          strokeLinecap="round"
          {...(tracejado ? { strokeDasharray: tracejado } : null)}
        />
      ))}
    </Svg>
  );
}

const estilos = StyleSheet.create({
  legenda: {
    paddingHorizontal: margemDaTela,
    paddingTop: raias.acimaDaLegenda,
    paddingBottom: raias.abaixoDaLegenda,
  },
  raia: {
    height: raias.altura,
    flexDirection: 'row',
    alignItems: 'center',
    gap: raias.vao,
    paddingLeft: margemDaTela,
  },
});
