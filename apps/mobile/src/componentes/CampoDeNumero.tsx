// Campos digitados do setup: o valor grande sobre um fio, sem caixa (ADR 0244).
import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { espaco, medidas, tipografia, useEscalaDaLetra, useTheme } from '../tema';
import { FORA_DO_LEITOR } from './acessibilidade';
import { limparNumero, limparTempo, mostrarTempo } from './entradaDeNumero';
import { Icone } from './Icone';
import { sobraAbaixoDaBase } from './Medida';
import { aumentoMaximoDo, letraDo, Texto } from './Texto';

/** O campo aceita `focus()`, para o erro de validação levar a pessoa até ele. */
export type RefDoCampo = Ref<ComponentRef<typeof TextInput>>;

type PropsComuns = {
  rotulo: string;
  ajuda?: ReactNode;
  /** Mensagem do erro. O fio fica em vermelho, e o leitor de tela lê o erro junto do rótulo. */
  erro?: string | null;
  ref?: RefDoCampo;
  testID?: string;
};

type PropsDoNumero = PropsComuns & {
  valor: string;
  aoMudar: (texto: string) => void;
  /** "km" ou "anos", ao lado do valor. */
  unidade: string;
  /** Como o leitor de tela diz a unidade: "quilômetros". */
  unidadeFalada?: string;
  /** Casas decimais. Com 0, o teclado não tem separador. */
  casas?: number;
};

export function CampoDeNumero({ valor, aoMudar, casas = 2, ...props }: PropsDoNumero) {
  return (
    <CampoComFio
      {...props}
      value={valor}
      onChangeText={(texto) => aoMudar(limparNumero(texto, casas))}
      keyboardType={casas === 0 ? 'number-pad' : 'decimal-pad'}
      largura={medidas.campo.largura}
    />
  );
}

type PropsDoTempo = PropsComuns & {
  /** Só os algarismos: "2800" aparece como 28:00. `lerTempo` dá os segundos. */
  algarismos: string;
  aoMudar: (algarismos: string) => void;
};

/** Tempo com teclado numérico, que preenche da direita para a esquerda, como um cronômetro. */
export function CampoDeTempo({ algarismos, aoMudar, ...props }: PropsDoTempo) {
  return (
    <CampoComFio
      {...props}
      value={mostrarTempo(algarismos)}
      onChangeText={(texto) => aoMudar(limparTempo(texto))}
      keyboardType="number-pad"
      placeholder="0:00"
      largura={medidas.campo.larguraDoTempo}
    />
  );
}

type PropsDoFio = PropsComuns &
  Pick<TextInputProps, 'value' | 'onChangeText' | 'keyboardType' | 'placeholder'> & {
    unidade?: string;
    unidadeFalada?: string;
    largura: number;
  };

function CampoComFio({
  rotulo,
  ajuda,
  erro,
  ref,
  testID,
  unidade,
  unidadeFalada = unidade,
  largura,
  ...entrada
}: PropsDoFio) {
  const { cores, esquema } = useTheme();
  const { escala } = useEscalaDaLetra();
  const [focado, setFocado] = useState(false);
  const aumento = Math.min(escala, aumentoMaximoDo('campo') ?? escala);
  const altura = tipografia.campo.lineHeight * aumento + 2 + medidas.campo.fio;
  // O TextInput alinha mal a letra quando a linha é menor que ela: usa a altura natural.
  const { lineHeight: _, ...letra } = letraDo('campo');
  const corDoFio = erro ? cores.risco : focado ? cores.traco : cores.texto;
  const nome = unidadeFalada ? `${rotulo}, em ${unidadeFalada}` : rotulo;

  return (
    <View>
      <Texto estilo="apoioForte" {...FORA_DO_LEITOR}>
        {rotulo}
      </Texto>
      <View
        style={[
          estilos.fio,
          { borderBottomColor: corDoFio, minWidth: largura * aumento, height: altura },
        ]}
      >
        {/* Cópia invisível do valor: dá a largura, para a unidade ficar logo depois do número. */}
        <View style={estilos.copia} {...FORA_DO_LEITOR}>
          <Texto estilo="campo">{entrada.value || entrada.placeholder || ' '}</Texto>
        </View>
        {unidade && (
          <View style={{ marginBottom: diferencaDeBase * aumento }} {...FORA_DO_LEITOR}>
            <Texto estilo="tipo" cor="textoSecundario">
              {unidade}
            </Texto>
          </View>
        )}
        {/* Cobre a linha toda: tocar em qualquer ponto dela, inclusive na unidade, abre o teclado. */}
        <TextInput
          {...entrada}
          {...(ref ? { ref } : null)}
          testID={testID}
          accessibilityLabel={erro ? `${nome}. ${erro}` : nome}
          {...(typeof ajuda === 'string' ? { accessibilityHint: ajuda } : null)}
          onFocus={() => setFocado(true)}
          onBlur={() => setFocado(false)}
          maxFontSizeMultiplier={aumentoMaximoDo('campo')}
          placeholderTextColor={cores.contorno}
          selectionColor={cores.traco}
          keyboardAppearance={esquema === 'escuro' ? 'dark' : 'light'}
          autoCorrect={false}
          autoComplete="off"
          style={[letra, estilos.entrada, semContornoNaWeb, { color: cores.texto }]}
        />
      </View>
      {erro && (
        <View style={estilos.erro} testID={testID && `${testID}-erro`}>
          <Icone nome="aviso" tamanho={medidas.campo.iconeDoErro} cor="risco" />
          <Texto estilo="apoio" cor="risco" style={estilos.textoDoErro}>
            {erro}
          </Texto>
        </View>
      )}
      {typeof ajuda === 'string' ? (
        <View style={estilos.ajuda} {...FORA_DO_LEITOR}>
          <Texto estilo="legenda" cor="textoSecundario">
            {ajuda}
          </Texto>
        </View>
      ) : (
        ajuda
      )}
    </View>
  );
}

// A unidade é menor que o número: sobe a diferença para os dois ficarem na mesma base.
const diferencaDeBase = sobraAbaixoDaBase('campo', 1) - sobraAbaixoDaBase('tipo', 1);

// O fio já mostra o foco; o contorno do navegador em volta do campo seria um segundo sinal.
const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const estilos = StyleSheet.create({
  fio: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: medidas.campo.vao,
    borderBottomWidth: medidas.campo.fio,
    marginTop: espaco[1],
  },
  copia: { opacity: 0, minWidth: 18 },
  entrada: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    padding: 0,
    margin: 0,
    textAlignVertical: 'center',
  },
  erro: { flexDirection: 'row', gap: 6, marginTop: espaco[2], alignItems: 'flex-start' },
  textoDoErro: { flexShrink: 1 },
  ajuda: { marginTop: espaco[2] },
});
