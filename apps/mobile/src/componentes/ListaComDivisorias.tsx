// Itens em lista com divisória fina entre eles, e não em volta (ADR 0244).
import { Children, Fragment, type ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { margemDaTela, useTheme } from '../tema';

type Props = Omit<ViewProps, 'children' | 'style'> & {
  children: ReactNode;
  /** A divisória vai de borda a borda, como nas opções do setup. */
  deBorda?: boolean;
  /** Também em cima da primeira, quando a lista vem logo depois de um texto. */
  fioEmCima?: boolean;
};

export function ListaComDivisorias({
  children,
  deBorda = false,
  fioEmCima = false,
  ...props
}: Props) {
  return (
    <View {...props}>
      {Children.toArray(children).map((item, i) => (
        <Fragment key={i}>
          {(i > 0 || fioEmCima) && <Divisoria deBorda={deBorda} />}
          {item}
        </Fragment>
      ))}
    </View>
  );
}

export function Divisoria({ deBorda = false, testID }: { deBorda?: boolean; testID?: string }) {
  const { cores } = useTheme();
  return (
    <View
      testID={testID}
      style={[
        estilos.divisoria,
        { backgroundColor: cores.linha },
        !deBorda && { marginHorizontal: margemDaTela },
      ]}
    />
  );
}

const estilos = StyleSheet.create({
  divisoria: { height: StyleSheet.hairlineWidth },
});
