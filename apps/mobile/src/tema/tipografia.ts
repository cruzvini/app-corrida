// Tipografia do Live Run: Barlow Condensed em números e títulos, Barlow no texto (ADR 0243).
// Cada peso vem do próprio arquivo, e não do índice do pacote, para os outros 32 não entrarem
// no app.
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import type { TextStyle } from 'react-native';

/** Arquivos de fonte carregados no layout raiz com o useFonts do expo-font. */
export const arquivosDeFonte = {
  Barlow_500Medium,
  Barlow_600SemiBold,
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
};

/** No React Native, cada peso de uma fonte carregada é uma família própria. */
const familias = {
  texto: 'Barlow_500Medium',
  textoForte: 'Barlow_600SemiBold',
  condensada: 'BarlowCondensed_600SemiBold',
  condensadaForte: 'BarlowCondensed_700Bold',
} as const satisfies Record<string, keyof typeof arquivosDeFonte>;

/** Altura natural da linha nas duas fontes, em relação ao tamanho da letra (métrica do arquivo). */
export const ALTURA_NATURAL = 1.2;

export type EstiloDeTexto = {
  readonly fontFamily: string;
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly letterSpacing?: number;
  readonly fontVariant?: TextStyle['fontVariant'];
  /** Quanto a letra do sistema pode aumentar este estilo. Sem valor, sem limite. */
  readonly aumentoMaximo?: number;
};

const algarismosTabulares: TextStyle['fontVariant'] = ['tabular-nums'];

export const tipografia = {
  /** A medida do treino e a distância do objetivo. */
  heroi: {
    fontFamily: familias.condensadaForte,
    fontSize: 120,
    lineHeight: 96,
    letterSpacing: -1.5,
    aumentoMaximo: 1.2,
  },
  /** "km" e "min" ao lado do herói. */
  heroiUnidade: {
    fontFamily: familias.condensada,
    fontSize: 42,
    lineHeight: 42,
    aumentoMaximo: 1.2,
  },
  /** "Dia de descanso", "Plano concluído". */
  grande: {
    fontFamily: familias.condensadaForte,
    fontSize: 72,
    lineHeight: 66,
    letterSpacing: -0.5,
    aumentoMaximo: 1.3,
  },
  /** Objetivo no resumo, "Correr com regularidade". */
  grandeCompacto: {
    fontFamily: familias.condensadaForte,
    fontSize: 56,
    lineHeight: 54,
    aumentoMaximo: 1.3,
  },
  /** Título de tela. */
  titulo: {
    fontFamily: familias.condensadaForte,
    fontSize: 40,
    lineHeight: 42,
    aumentoMaximo: 1.5,
  },
  /** Valor digitado. */
  campo: {
    fontFamily: familias.condensadaForte,
    fontSize: 44,
    lineHeight: 46,
    aumentoMaximo: 1.5,
  },
  /** Data do objetivo no setup. */
  data: { fontFamily: familias.condensada, fontSize: 34, lineHeight: 38, aumentoMaximo: 1.5 },
  /** Título de seção, de folha e de diálogo; número dos botões de corridas por semana. */
  secao: { fontFamily: familias.condensadaForte, fontSize: 28, lineHeight: 32, aumentoMaximo: 1.5 },
  /** Número do contador. */
  contador: {
    fontFamily: familias.condensadaForte,
    fontSize: 26,
    lineHeight: 30,
    aumentoMaximo: 1.5,
  },
  /** Tipo do treino, fase, pendentes e unidade do campo. */
  tipo: { fontFamily: familias.condensada, fontSize: 26, lineHeight: 30, aumentoMaximo: 1.5 },
  /** Atalhos: como `valor`, sem algarismos tabulares, porque não formam coluna. */
  atalho: { fontFamily: familias.condensada, fontSize: 20, lineHeight: 24, aumentoMaximo: 1.8 },
  /** Pace, intensidade e número do dia. */
  valor: {
    fontFamily: familias.condensada,
    fontSize: 20,
    lineHeight: 24,
    fontVariant: algarismosTabulares,
    aumentoMaximo: 1.8,
  },
  texto: { fontFamily: familias.texto, fontSize: 17, lineHeight: 24 },
  textoForte: { fontFamily: familias.textoForte, fontSize: 17, lineHeight: 24 },
  botao: { fontFamily: familias.textoForte, fontSize: 17, lineHeight: 22 },
  botaoCompacto: { fontFamily: familias.textoForte, fontSize: 16, lineHeight: 22 },
  apoio: { fontFamily: familias.texto, fontSize: 15, lineHeight: 21 },
  apoioForte: { fontFamily: familias.textoForte, fontSize: 15, lineHeight: 21 },
  legenda: { fontFamily: familias.texto, fontSize: 13, lineHeight: 17 },
  legendaForte: { fontFamily: familias.textoForte, fontSize: 13, lineHeight: 17 },
  /** "Descanso" e "Funcional" na faixa: com 13, passam da coluna em 375. */
  legendaEstreita: { fontFamily: familias.texto, fontSize: 11, lineHeight: 17 },
  /** Em cima da faixa, entre as setas: crescem só até caber numa linha em 375. */
  nomeDaSemana: {
    fontFamily: familias.textoForte,
    fontSize: 15,
    lineHeight: 21,
    aumentoMaximo: 1.5,
  },
  voltarAHoje: {
    fontFamily: familias.textoForte,
    fontSize: 13,
    lineHeight: 17,
    aumentoMaximo: 1.5,
  },
  /** A distância na faixa e a unidade ao lado dela. */
  medidaDaFaixa: {
    fontFamily: familias.condensadaForte,
    fontSize: 28,
    lineHeight: 30,
    aumentoMaximo: 1.5,
  },
  unidadeDaFaixa: { fontFamily: familias.texto, fontSize: 12, lineHeight: 16 },
  /** Número e nome de cada raia; os fortes são os das zonas do treino. A raia não cresce. */
  raia: { fontFamily: familias.condensada, fontSize: 24, lineHeight: 26, aumentoMaximo: 1.3 },
  raiaForte: {
    fontFamily: familias.condensadaForte,
    fontSize: 24,
    lineHeight: 26,
    aumentoMaximo: 1.3,
  },
  nomeDaRaia: { fontFamily: familias.texto, fontSize: 14, lineHeight: 18, aumentoMaximo: 1.3 },
  nomeDaRaiaForte: {
    fontFamily: familias.textoForte,
    fontSize: 14,
    lineHeight: 18,
    aumentoMaximo: 1.3,
  },
  /** Barra de abas. */
  aba: { fontFamily: familias.textoForte, fontSize: 12, lineHeight: 14, aumentoMaximo: 1.3 },
  /** Dia do mês no círculo do Hoje: cabe no círculo, então não cresce. */
  abaDia: { fontFamily: familias.condensadaForte, fontSize: 18, lineHeight: 24, aumentoMaximo: 1 },
} as const satisfies Record<string, EstiloDeTexto>;

export type NomeDoEstilo = keyof typeof tipografia;
