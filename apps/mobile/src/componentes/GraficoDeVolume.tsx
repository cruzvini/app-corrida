// O plano inteiro na mesma linguagem da linha do treino: um degrau por semana (ADRs 0171 e 0251).
// Fica fora do leitor de tela, porque a lista de semanas diz os mesmos números.
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { espaco, margemDaTela, useEscalaDaLetra, useTheme } from '../tema';
import { FORA_DO_LEITOR } from './acessibilidade';
import {
  caminhoArredondado,
  passoDosNumeros,
  pontosDoVolume,
  semanaTemNumero,
} from './linha/geometria';
import { Texto } from './Texto';

type Props = {
  /** Volume previsto de cada semana, em km ou minutos. */
  previsto: readonly number[];
  /** Volume feito, da primeira semana até a atual. */
  feito: readonly number[];
  /** Índice da semana atual; nulo no plano concluído. */
  atual: number | null;
};

const ALTURA = 120;
/** Do topo do desenho ao topo do maior degrau, para o traço não ser cortado. */
const FOLGA = 3;
const NUMERO = 24;

export function GraficoDeVolume({ previsto, feito, atual }: Props) {
  const { cores } = useTheme();
  const { escala } = useEscalaDaLetra();
  const largura = useWindowDimensions().width - 2 * margemDaTela;
  const total = previsto.length;
  const maximo = Math.max(0, ...previsto, ...feito);
  const medida = { largura, altura: ALTURA, maximo, total };
  const chao = ALTURA + FOLGA;
  const doPrevisto = caminhoArredondado(pontosDoVolume(previsto, medida), chao, 4);
  const doFeito = caminhoArredondado(pontosDoVolume(feito, medida), chao, 4);
  const semana = total ? largura / total : 0;
  const passo = passoDosNumeros(total, semana, escala);

  return (
    <View {...FORA_DO_LEITOR} testID="grafico-de-volume">
      <Svg
        width={largura + 2 * FOLGA}
        height={chao + 1}
        viewBox={`${-FOLGA} 0 ${largura + 2 * FOLGA} ${chao + 1}`}
        style={estilos.desenho}
      >
        {feito.length > 0 && <Path d={`${doFeito}Z`} fill={cores.cor} />}
        <Path
          d={doPrevisto}
          fill="none"
          stroke={cores.cor}
          strokeWidth={total > 26 ? 2 : 3}
          strokeLinejoin="round"
        />
        <Rect y={chao} width={largura} height={1} fill={cores.linha} />
      </Svg>
      <View style={[estilos.numeros, { minHeight: NUMERO * Math.min(escala, 1.6) }]}>
        {previsto.map((_, i) =>
          semanaTemNumero(i, passo, atual) ? (
            <View
              key={i}
              style={[
                estilos.numero,
                {
                  left: (i + 0.5) * semana - LARGURA_DO_NUMERO / 2,
                  width: LARGURA_DO_NUMERO,
                },
              ]}
            >
              <View
                style={[
                  estilos.caixa,
                  { minWidth: Math.max(semana, NUMERO) },
                  i === atual && { backgroundColor: cores.atual },
                ]}
              >
                <Texto
                  estilo={i === atual ? 'legendaForte' : 'legenda'}
                  cor={i === atual ? 'sobreAtual' : 'textoSecundario'}
                >
                  {i + 1}
                </Texto>
              </View>
            </View>
          ) : null,
        )}
      </View>
    </View>
  );
}

/** Caixa larga e centrada na semana, para o número nunca quebrar em duas linhas. */
const LARGURA_DO_NUMERO = 80;

/** Título do gráfico com a legenda: contorno é previsto, cor cheia é feito. */
export function LegendaDoVolume({ titulo = 'Volume por semana' }: { titulo?: string }) {
  const { cores } = useTheme();
  return (
    <View style={estilos.legenda}>
      <View style={estilos.titulo}>
        <Texto estilo="apoio" cor="textoSecundario">
          {titulo}
        </Texto>
      </View>
      <View style={estilos.item}>
        <Svg width={18} height={12}>
          <Path
            d="M1.5 11V4Q1.5 2 3.5 2H14.5Q16.5 2 16.5 4V11"
            fill="none"
            stroke={cores.cor}
            strokeWidth={3}
          />
        </Svg>
        <Texto estilo="apoio" cor="textoSecundario">
          Previsto
        </Texto>
      </View>
      <View style={estilos.item}>
        <Svg width={18} height={12}>
          <Rect y={1} width={18} height={11} rx={2} fill={cores.cor} />
        </Svg>
        <Texto estilo="apoio" cor="textoSecundario">
          Feito
        </Texto>
      </View>
    </View>
  );
}

const ALTURA_DO_CONCLUIDO = 130;

/** O plano concluído, de borda a borda, no topo. O campo de cor com o resumo encosta embaixo. */
export function SilhuetaDoPlano({
  previsto,
  feito,
}: {
  previsto: readonly number[];
  feito: readonly number[];
}) {
  const { cores } = useTheme();
  const { width: largura } = useWindowDimensions();
  const medida = {
    largura,
    altura: ALTURA_DO_CONCLUIDO,
    maximo: Math.max(0, ...previsto, ...feito),
    total: previsto.length,
    aberto: true,
    rampa: 10,
  };
  const chao = ALTURA_DO_CONCLUIDO + 5;
  const altura = chao + 1;
  const linha = (semanas: readonly number[]) =>
    caminhoArredondado(pontosDoVolume(semanas, medida), chao, 6);
  return (
    <View {...FORA_DO_LEITOR} testID="silhueta-do-plano">
      <Svg width={largura} height={altura}>
        {feito.length > 0 && (
          <Path d={`${linha(feito)}L${largura} ${altura}L0 ${altura}Z`} fill={cores.cor} />
        )}
        <Path d={linha(previsto)} fill="none" stroke={cores.sobreTopo} strokeWidth={4} />
      </Svg>
    </View>
  );
}

const estilos = StyleSheet.create({
  desenho: { marginHorizontal: -FOLGA },
  numeros: { marginTop: -1 },
  numero: { position: 'absolute', top: 0, alignItems: 'center' },
  caixa: { minHeight: NUMERO, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  legenda: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: espaco[1] },
  titulo: { flexGrow: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
