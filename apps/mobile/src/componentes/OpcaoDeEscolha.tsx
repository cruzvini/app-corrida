// Opções do setup: linhas de borda a borda, com o círculo à esquerda. A marcada ganha fundo e abre
// os próprios campos dentro dela (ADR 0244).
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { espaco, margemDaTela, medidas, tipografia, useEscalaDaLetra, useTheme } from '../tema';
import { vibrar } from './acessibilidade';
import { Aparecer } from './Aparecer';
import { Icone } from './Icone';
import { ListaComDivisorias } from './ListaComDivisorias';
import { ContextoDaSuperficie } from './superficie';
import { Texto } from './Texto';

export function GrupoDeOpcoes({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <ListaComDivisorias deBorda accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
      {children}
    </ListaComDivisorias>
  );
}

type Props = {
  titulo: string;
  apoio: string;
  marcada: boolean;
  aoEscolher: () => void;
  /** Campos que aparecem dentro da opção quando ela está marcada. */
  children?: ReactNode;
  /** Alinha os campos com o texto da opção, e não com a margem da tela. */
  camposNoTexto?: boolean;
  /** Em "Mudar o plano", a data e o tempo precisam caber embaixo das três opções. */
  compacta?: boolean;
  testID?: string;
};

export function OpcaoDeEscolha({
  titulo,
  apoio,
  marcada,
  aoEscolher,
  children,
  camposNoTexto = false,
  compacta = false,
  testID,
}: Props) {
  const { cores } = useTheme();
  const { escala } = useEscalaDaLetra();
  // O círculo fica no meio da primeira linha do título.
  const respiro = (tipografia.textoForte.lineHeight * escala - medidas.opcao.circulo) / 2;
  return (
    <View style={marcada && { backgroundColor: cores.superficie }}>
      <Pressable
        testID={testID}
        accessibilityRole="radio"
        aria-checked={marcada}
        accessibilityLabel={`${titulo}. ${apoio}`}
        onPress={() => {
          if (marcada) return;
          vibrar.selecao();
          aoEscolher();
        }}
        style={({ pressed }) => [
          estilos.opcao,
          compacta && estilos.opcaoCompacta,
          pressed && !marcada && { backgroundColor: cores.superficie },
        ]}
      >
        <View
          style={[
            estilos.circulo,
            { marginTop: Math.max(1, respiro) },
            marcada
              ? { backgroundColor: cores.atual, borderColor: cores.atual }
              : { borderColor: cores.contorno },
          ]}
        >
          {marcada && <Icone nome="marcado" tamanho={medidas.opcao.icone} cor="sobreAtual" fixo />}
        </View>
        <View style={estilos.textos}>
          <Texto estilo="textoForte">{titulo}</Texto>
          <Texto estilo="apoio" cor="textoSecundario">
            {apoio}
          </Texto>
        </View>
      </Pressable>
      {marcada && children && (
        <ContextoDaSuperficie value="marcada">
          <Aparecer
            style={[
              estilos.campos,
              compacta && estilos.camposCompactos,
              camposNoTexto && estilos.camposNoTexto,
            ]}
          >
            {children}
          </Aparecer>
        </ContextoDaSuperficie>
      )}
    </View>
  );
}

const vaoDoCirculo = espaco[4];

const estilos = StyleSheet.create({
  opcao: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: vaoDoCirculo,
    paddingVertical: medidas.opcao.respiro,
    paddingHorizontal: margemDaTela,
  },
  circulo: {
    width: medidas.opcao.circulo,
    height: medidas.opcao.circulo,
    borderRadius: medidas.opcao.circulo / 2,
    borderWidth: medidas.opcao.bordaDoCirculo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: { flex: 1 },
  opcaoCompacta: { paddingVertical: medidas.opcao.respiroCompacto },
  camposCompactos: { paddingBottom: medidas.opcao.respiroCompacto },
  campos: { paddingHorizontal: margemDaTela, paddingBottom: medidas.opcao.respiro + espaco[1] },
  camposNoTexto: { paddingLeft: margemDaTela + medidas.opcao.circulo + vaoDoCirculo },
});
