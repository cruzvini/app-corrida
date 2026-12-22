// Escolha de um valor entre poucos, num toque: distâncias, corridas por semana e dia de início.
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { medidas, raio, useEscalaDaLetra, useTheme } from '../tema';
import { vibrar } from './acessibilidade';
import { useCorDoControle } from './superficie';
import { Texto } from './Texto';

type Opcao<V> = {
  readonly valor: V;
  readonly rotulo: string;
  /** Segunda linha, nos botões de data: "ter, 22 dez". */
  readonly apoio?: string;
  readonly rotuloDeAcessibilidade?: string;
};

type Props<V> = {
  /** O que se escolhe aqui, para o leitor de tela. */
  rotulo: string;
  opcoes: readonly Opcao<V>[];
  valor: V | null;
  aoEscolher: (valor: V) => void;
  /**
   * - `fila`: largura pelo texto, com a sobra dividida.
   * - `numeros`: sete botões iguais, com o número grande.
   * - `datas`: grade de três, com duas linhas em cada botão.
   */
  formato?: 'fila' | 'numeros' | 'datas';
  testID?: string;
};

export function Atalhos<V extends string | number>({
  rotulo,
  opcoes,
  valor,
  aoEscolher,
  formato = 'fila',
  testID,
}: Props<V>) {
  const { cores } = useTheme();
  const corLivre = cores[useCorDoControle()];
  const { grande } = useEscalaDaLetra();
  const estreita = useWindowDimensions().width < medidas.LARGURA_NORMAL;

  const escolher = (novo: V) => {
    vibrar.selecao();
    aoEscolher(novo);
  };

  const botoes = opcoes.map((opcao) => {
    const marcado = opcao.valor === valor;
    return (
      <Pressable
        key={opcao.valor}
        testID={testID && `${testID}-${opcao.valor}`}
        accessibilityRole="radio"
        aria-checked={marcado}
        accessibilityLabel={
          opcao.rotuloDeAcessibilidade ??
          (opcao.apoio ? `${opcao.rotulo}, ${opcao.apoio}` : opcao.rotulo)
        }
        onPress={() => escolher(opcao.valor)}
        style={({ pressed }) => [
          estilos.botao,
          estilos[formato],
          formato === 'datas' && grande && estilos.dataGrande,
          { backgroundColor: marcado ? cores.cor : corLivre },
          pressed && !marcado && { opacity: 0.7 },
          pressed && marcado && { backgroundColor: cores.corPressionada },
        ]}
      >
        <Texto
          estilo={formato === 'numeros' ? 'secao' : 'atalho'}
          cor={marcado ? 'sobreCor' : 'texto'}
        >
          {opcao.rotulo}
        </Texto>
        {opcao.apoio && (
          <Texto estilo="legenda" cor={marcado ? 'sobreCorSecundario' : 'textoSecundario'}>
            {opcao.apoio}
          </Texto>
        )}
      </Pressable>
    );
  });

  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={rotulo}
      style={[
        estilos.grupo,
        formato === 'numeros' && estreita && estilos.numerosEmTelaEstreita,
        formato === 'datas' && estilos.grade,
        formato === 'fila' && grande && estilos.quebra,
      ]}
    >
      {botoes}
    </View>
  );
}

const { atalho } = medidas;

const estilos = StyleSheet.create({
  grupo: { flexDirection: 'row', gap: atalho.vao },
  quebra: { flexWrap: 'wrap' },
  grade: { flexWrap: 'wrap', gap: 8 },
  // Sete botões em 375 de largura: a fila avança sobre a margem para cada um ter 44.
  numerosEmTelaEstreita: {
    gap: atalho.vaoEstreito,
    marginHorizontal: atalho.margemEstreita - medidas.margemDaTela,
  },
  botao: {
    borderRadius: raio.controle,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: medidas.alvoDeToque,
  },
  fila: {
    flexGrow: 1,
    minHeight: atalho.altura,
    paddingHorizontal: atalho.recuo,
  },
  numeros: { flex: 1, minHeight: atalho.alturaGrande },
  datas: {
    // Três por linha: 30% mais a sobra, e nunca um quarto botão.
    flexBasis: '30%',
    flexGrow: 1,
    minHeight: atalho.alturaGrande,
    paddingHorizontal: atalho.recuoComApoio,
    alignItems: 'flex-start',
    gap: medidas.espaco[1],
  },
  dataGrande: { flexBasis: '45%', paddingVertical: 8 },
});
