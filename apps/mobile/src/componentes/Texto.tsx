// O único lugar que usa o Text do React Native: todo texto do app passa por aqui, com um estilo e
// uma cor do tema e o limite de aumento de cada estilo (`maxFontSizeMultiplier`).
//
// Nos estilos condensados, a linha é menor que a altura natural da letra (120 em 96, no herói).
// O iOS e o Android cortam o que passa da caixa do texto, e o iOS ainda apoia a letra mais em
// cima que a web e o Android. O respiro com margem negativa dá espaço para o til, a vírgula e a
// perna do g sem mudar o layout, e põe a letra na mesma altura nas três plataformas.
import { Children, useMemo, type ReactNode } from 'react';
import { Platform, Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';

import {
  ALTURA_NATURAL,
  tipografia,
  useEscalaDaLetra,
  type EstiloDeTexto,
  type NomeDaCor,
  type NomeDoEstilo,
} from '../tema';
import { escalaSimulada } from '../tema/escalaDaLetra';
import { juntarUnidades } from './espacoInseparavel';
import { useCor } from './superficie';

/** O que a tela pode ajustar. Letra e cor vêm do tema, e espaço em volta é de quem agrupa. */
type EstiloPermitido = Pick<
  TextStyle,
  | 'textAlign'
  | 'textDecorationLine'
  | 'flex'
  | 'flexGrow'
  | 'flexShrink'
  | 'alignSelf'
  | 'minWidth'
  | 'width'
>;

export type PropsDoTexto = Omit<
  TextProps,
  'style' | 'maxFontSizeMultiplier' | 'allowFontScaling'
> & {
  estilo?: NomeDoEstilo;
  /** No topo, a cor de texto vira a que vale sobre ele. */
  cor?: NomeDaCor;
  /** Título de tela ou de seção: vira cabeçalho no leitor de tela. */
  cabecalho?: boolean;
  style?: StyleProp<EstiloPermitido>;
};

/** Estilo de letra pronto para o Text ou o TextInput, com a letra simulada da web, se houver. */
export function letraDo(nome: NomeDoEstilo, fixa = false): TextStyle {
  const { aumentoMaximo, ...letra }: EstiloDeTexto = tipografia[nome];
  if (escalaSimulada === null || fixa) return letra;
  const aumento = Math.min(escalaSimulada, aumentoMaximo ?? Infinity);
  return {
    ...letra,
    fontSize: letra.fontSize * aumento,
    lineHeight: letra.lineHeight * aumento,
  };
}

export const aumentoMaximoDo = (nome: NomeDoEstilo): number | undefined =>
  (tipografia[nome] as EstiloDeTexto).aumentoMaximo;

/** Respiro que evita o corte da letra, já no tamanho escolhido no sistema. */
export function respiroDaLetra(
  nome: NomeDoEstilo,
  escala: number,
  sistema: typeof Platform.OS = Platform.OS,
): TextStyle | null {
  const { fontSize, lineHeight, aumentoMaximo }: EstiloDeTexto = tipografia[nome];
  const falta = fontSize * ALTURA_NATURAL - lineHeight;
  if (falta <= 0) return null;
  const respiro = (falta / 2) * Math.min(escala, aumentoMaximo ?? Infinity);
  return {
    marginVertical: -respiro,
    // O iOS apoia a letra no fim da linha apertada; os outros dividem a sobra entre cima e baixo.
    paddingTop: sistema === 'ios' ? 2 * respiro : respiro,
    paddingBottom: sistema === 'ios' ? 0 : respiro,
  };
}

/** Do fim da caixa do texto até a linha de base da letra. */
export function sobraAbaixoDaBase(estilo: NomeDoEstilo, escala: number): number {
  const { fontSize, lineHeight } = tipografia[estilo];
  const abaixoDaBase = fontSize * (ALTURA_NATURAL - 1);
  const folga = (lineHeight - fontSize * ALTURA_NATURAL) / 2;
  return (abaixoDaBase + folga) * Math.min(escala, aumentoMaximoDo(estilo) ?? Infinity);
}

/** Junta os pedaços do JSX (`{km} km`) antes de procurar número e unidade. */
function comUnidadesJuntas(children: ReactNode): ReactNode {
  const partes = Children.toArray(children);
  return partes.every((parte) => typeof parte === 'string' || typeof parte === 'number')
    ? juntarUnidades(partes.join(''))
    : children;
}

export function Texto({
  estilo = 'texto',
  cor = 'texto',
  cabecalho = false,
  style,
  children,
  ...props
}: PropsDoTexto) {
  const valorDaCor = useCor(cor);
  const { escala, fixa } = useEscalaDaLetra();
  const letra = useMemo(
    () => [letraDo(estilo, fixa), respiroDaLetra(estilo, escala)],
    [estilo, escala, fixa],
  );

  return (
    <Text
      accessibilityRole={cabecalho ? 'header' : undefined}
      {...props}
      allowFontScaling={!fixa}
      maxFontSizeMultiplier={aumentoMaximoDo(estilo)}
      style={[letra, { color: valorDaCor }, style]}
    >
      {comUnidadesJuntas(children)}
    </Text>
  );
}
