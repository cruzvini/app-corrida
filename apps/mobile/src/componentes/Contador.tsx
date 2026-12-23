// Quantas vezes por semana, com − e +.
import { Pressable, StyleSheet, View } from 'react-native';

import { alvoDeToque, medidas, raio, useTheme } from '../tema';
import { vibrar } from './acessibilidade';
import { Icone } from './Icone';
import { useCorDoControle } from './superficie';
import { Texto } from './Texto';

type Props = {
  rotulo: string;
  valor: number;
  aoMudar: (valor: number) => void;
  minimo?: number;
  maximo: number;
  testID?: string;
};

const falar = (valor: number) => (valor === 1 ? '1 vez por semana' : `${valor} vezes por semana`);

export function Contador({ rotulo, valor, aoMudar, minimo = 0, maximo, testID }: Props) {
  const mudar = (passo: -1 | 1) => {
    const novo = valor + passo;
    if (novo < minimo || novo > maximo) return;
    vibrar.selecao();
    aoMudar(novo);
  };

  return (
    <View style={estilos.linha}>
      {/* No leitor de tela, o nome é o controle: deslizar para cima ou para baixo muda o valor. */}
      <View
        testID={testID}
        style={estilos.nome}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={rotulo}
        aria-valuemin={minimo}
        aria-valuemax={maximo}
        aria-valuenow={valor}
        aria-valuetext={falar(valor)}
        accessibilityActions={[
          { name: 'increment', label: 'Aumentar' },
          { name: 'decrement', label: 'Diminuir' },
        ]}
        onAccessibilityAction={({ nativeEvent }) =>
          mudar(nativeEvent.actionName === 'increment' ? 1 : -1)
        }
      >
        <Texto>{rotulo}</Texto>
      </View>
      <View style={estilos.controles}>
        <Passo
          icone="menos"
          rotulo="Diminuir"
          de={rotulo}
          noLimite={valor <= minimo}
          aoTocar={() => mudar(-1)}
          testID={testID && `${testID}-diminuir`}
        />
        <View style={estilos.numero}>
          <Texto estilo="contador" style={estilos.textoDoNumero}>
            {valor}
          </Texto>
        </View>
        <Passo
          icone="mais"
          rotulo="Aumentar"
          de={rotulo}
          noLimite={valor >= maximo}
          aoTocar={() => mudar(1)}
          testID={testID && `${testID}-aumentar`}
        />
      </View>
    </View>
  );
}

type PropsDoPasso = {
  icone: 'mais' | 'menos';
  rotulo: string;
  de: string;
  noLimite: boolean;
  aoTocar: () => void;
  testID?: string | undefined;
};

function Passo({ icone, rotulo, de, noLimite, aoTocar, testID }: PropsDoPasso) {
  const { cores } = useTheme();
  const cor = cores[useCorDoControle()];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityHint={de}
      disabled={noLimite}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.passo,
        { backgroundColor: cor },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icone
        nome={icone}
        tamanho={medidas.contador.icone}
        cor={noLimite ? 'contorno' : 'texto'}
        fixo
      />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.espaco[3],
    minHeight: medidas.contador.altura,
  },
  nome: { flex: 1, minHeight: alvoDeToque, justifyContent: 'center' },
  controles: { flexDirection: 'row', alignItems: 'center', gap: medidas.espaco[1] },
  numero: { minWidth: medidas.contador.numero, alignItems: 'center' },
  textoDoNumero: { textAlign: 'center' },
  passo: {
    width: alvoDeToque,
    height: alvoDeToque,
    borderRadius: raio.controle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
