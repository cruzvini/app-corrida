// O campo do comentário: três linhas, que crescem até seis e depois rolam por dentro. Aceita mais que
// o limite, e quem usa avisa (RN-84).
import { useState, type ComponentRef, type Ref } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { medidas, raio, tipografia, useEscalaDaLetra, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import { letraDo, Texto } from '../Texto';

type Props = {
  /** Para o leitor de tela: o rótulo escrito fica em cima, e é de quem usa. */
  rotulo: string;
  ajuda: string;
  valor: string;
  aoMudar: (texto: string) => void;
  /** O fio engrossa; a tarja com o motivo é de quem usa. */
  comErro?: boolean;
  /** Fica nas três linhas, e rola por dentro. */
  semCrescer?: boolean;
  aoFocar?: (comFoco: boolean) => void;
  ref?: Ref<ComponentRef<typeof TextInput>>;
  testID?: string;
};

const { campoDeTexto, campo } = medidas;

export function CampoDeTexto({
  rotulo,
  ajuda,
  valor,
  aoMudar,
  comErro = false,
  semCrescer = false,
  aoFocar,
  ref,
  testID,
}: Props) {
  const { cores, esquema } = useTheme();
  const { escala } = useEscalaDaLetra();
  const [focado, setFocado] = useState(false);
  const focar = (agora: boolean) => {
    setFocado(agora);
    aoFocar?.(agora);
  };
  const altura = (linhas: number) =>
    linhas * tipografia.texto.lineHeight * escala + 2 * campoDeTexto.respiro + campo.fio;
  const fio = focado || comErro ? campo.fioForte : campo.fio;
  return (
    <View
      style={[
        estilos.campo,
        {
          backgroundColor: cores.superficieNaFolha,
          borderBottomColor: focado || comErro ? cores.texto : cores.contorno,
          borderBottomWidth: fio,
          minHeight: altura(campoDeTexto.linhas),
          maxHeight: altura(semCrescer ? campoDeTexto.linhas : campoDeTexto.maximoDeLinhas),
        },
      ]}
    >
      {/* Cópia invisível do texto: é ela que faz o campo crescer, igual nas três plataformas. */}
      <View style={estilos.copia} {...FORA_DO_LEITOR}>
        <Texto>{`${valor}\u200B`}</Texto>
      </View>
      <TextInput
        {...(ref ? { ref } : null)}
        testID={testID}
        multiline
        value={valor}
        onChangeText={aoMudar}
        accessibilityLabel={rotulo}
        accessibilityHint={ajuda}
        onFocus={() => focar(true)}
        onBlur={() => focar(false)}
        autoCapitalize="sentences"
        textAlignVertical="top"
        selectionColor={cores.texto}
        keyboardAppearance={esquema === 'escuro' ? 'dark' : 'light'}
        style={[letraDo('texto'), estilos.entrada, semContornoNaWeb, { color: cores.texto }]}
      />
    </View>
  );
}

// O fio já mostra o foco.
const semContornoNaWeb =
  Platform.OS === 'web' ? ({ outlineStyle: 'none', resize: 'none' } as object) : null;

const respiros = {
  paddingVertical: campoDeTexto.respiro,
  paddingHorizontal: campoDeTexto.recuo,
} as const;

const estilos = StyleSheet.create({
  campo: {
    borderTopLeftRadius: raio.controle,
    borderTopRightRadius: raio.controle,
    overflow: 'hidden',
  },
  copia: { ...respiros, opacity: 0 },
  entrada: { ...StyleSheet.absoluteFill, ...respiros, margin: 0 },
});
