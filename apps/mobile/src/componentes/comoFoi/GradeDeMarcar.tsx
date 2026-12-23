// Botões que marcam e desmarcam, em duas colunas: os grupos musculares. A marcação é neutra, porque
// não é ação nem situação do treino.
import { Pressable, StyleSheet, View } from 'react-native';

import { alvoDeToque, medidas, raio, useEscalaDaLetra, useTheme } from '../../tema';
import { vibrar } from '../acessibilidade';
import { Icone } from '../Icone';
import { useCorDoControle } from '../superficie';
import { Texto } from '../Texto';

export type OpcaoDeMarcar<V extends string> = { readonly valor: V; readonly rotulo: string };

type Props<V extends string> = {
  /** O que se marca aqui, para o leitor de tela. */
  rotulo: string;
  opcoes: readonly OpcaoDeMarcar<V>[];
  marcadas: readonly V[];
  aoMudar: (marcadas: readonly V[]) => void;
  testID?: string;
};

export function GradeDeMarcar<V extends string>({
  rotulo,
  opcoes,
  marcadas,
  aoMudar,
  testID,
}: Props<V>) {
  const { cores } = useTheme();
  const corLivre = cores[useCorDoControle()];
  const { grande } = useEscalaDaLetra();
  /** Na ordem da lista, e não na do toque: "Costas e posterior" sai sempre igual. */
  const trocar = (valor: V) => {
    vibrar.selecao();
    aoMudar(
      opcoes
        .map((opcao) => opcao.valor)
        .filter((outro) => marcadas.includes(outro) !== (outro === valor)),
    );
  };
  return (
    <View testID={testID} accessibilityLabel={rotulo} style={estilos.grade}>
      {opcoes.map(({ valor, rotulo: nome }) => {
        const marcada = marcadas.includes(valor);
        return (
          <Pressable
            key={valor}
            testID={testID && `${testID}-${valor}`}
            accessibilityRole="checkbox"
            aria-checked={marcada}
            accessibilityLabel={nome}
            onPress={() => trocar(valor)}
            style={({ pressed }) => [
              estilos.botao,
              grande ? estilos.umaColuna : estilos.duasColunas,
              { backgroundColor: marcada ? cores.atual : corLivre },
              pressed && { opacity: 0.7 },
            ]}
          >
            <Texto estilo="atalho" cor={marcada ? 'sobreAtual' : 'texto'} style={{ flexShrink: 1 }}>
              {nome}
            </Texto>
            {marcada && (
              <Icone nome="marcado" tamanho={medidas.gradeDeMarcar.icone} cor="sobreAtual" />
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const { gradeDeMarcar } = medidas;

const estilos = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: gradeDeMarcar.vao },
  botao: {
    minHeight: alvoDeToque,
    borderRadius: raio.controle,
    paddingHorizontal: gradeDeMarcar.recuo,
    paddingVertical: gradeDeMarcar.respiro,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: gradeDeMarcar.entreTextoEIcone,
  },
  // Menos da metade, com a sobra dividida: o vão cabe, e um terceiro botão não.
  duasColunas: { flexBasis: '45%', flexGrow: 1 },
  umaColuna: { flexBasis: '100%' },
});
