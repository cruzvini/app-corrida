// Casca das telas: topo fixo, conteúdo que rola e rodapé fixo com as ações, com a área segura do
// aparelho e o teclado resolvidos num lugar só.
import type { ComponentRef, ReactNode, Ref } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { espaco, margemDaTela, medidas, useTheme } from '../tema';
import { Link } from './Botao';
import { Divisoria } from './ListaComDivisorias';
import { ContextoDaSuperficie } from './superficie';
import { Texto } from './Texto';
import type { Acao } from './tipos';

type PropsDaTela = {
  children: ReactNode;
  /** Fica parado em cima: navegação e progresso. */
  topo?: ReactNode;
  /** Fica parado embaixo, acima do teclado. */
  rodape?: ReactNode;
  /** O topo cuida da própria área segura, como o campo azul do primeiro passo do setup. */
  topoAteABorda?: boolean;
  /** Para rolar até um campo com erro. */
  refDaRolagem?: Ref<ComponentRef<typeof ScrollView>>;
  testID?: string;
};

export function Tela({
  children,
  topo,
  rodape,
  topoAteABorda = false,
  refDaRolagem,
  testID,
}: PropsDaTela) {
  const { cores } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      testID={testID}
      behavior="padding"
      // O respiro da área segura do rodapé fica atrás do teclado, e não acima dele.
      keyboardVerticalOffset={-bottom}
      style={[estilos.tela, { backgroundColor: cores.fundo, paddingTop: topoAteABorda ? 0 : top }]}
    >
      {topo}
      <ScrollView
        {...(refDaRolagem ? { ref: refDaRolagem } : null)}
        style={estilos.tela}
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {rodape}
    </KeyboardAvoidingView>
  );
}

/** Conteúdo com a margem da tela. O que vai de borda a borda fica fora dela. */
export function Margem({ style, ...props }: ViewProps) {
  return <View {...props} style={[estilos.margem, style]} />;
}

type PropsDaNavegacao = {
  /** "Voltar" no setup; nas outras telas, o nome de onde a pessoa veio. */
  voltar?: Acao;
  /** Texto à direita: "2 de 5". */
  direita?: string;
};

export function NavegacaoDoTopo({ voltar, direita }: PropsDaNavegacao) {
  return (
    <View style={estilos.navegacao}>
      <View>{voltar && <Voltar {...voltar} />}</View>
      {direita && (
        <Texto estilo="apoio" cor="textoSecundario">
          {direita}
        </Texto>
      )}
    </View>
  );
}

/** Seta e nome da origem. O leitor de tela diz "Voltar para Hoje". */
export function Voltar({ rotulo, aoTocar, rotuloDeAcessibilidade }: Acao) {
  return (
    <Link
      icone="voltar"
      rotulo={rotulo}
      aoTocar={aoTocar}
      rotuloDeAcessibilidade={
        rotuloDeAcessibilidade ?? (rotulo === 'Voltar' ? rotulo : `Voltar para ${rotulo}`)
      }
      testID="voltar"
    />
  );
}

/** Rodapé fixo com as ações da tela. O fio em cima diz que o conteúdo continua embaixo dele. */
export function Rodape({ children }: { children: ReactNode }) {
  const { cores } = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: cores.fundo }}>
      <Divisoria deBorda testID="fio-do-rodape" />
      <View style={[estilos.rodape, { paddingBottom: Math.max(bottom + espaco[1], espaco[3]) }]}>
        {children}
      </View>
    </View>
  );
}

/** Fundo na cor do app, com o que está dentro nas cores que valem sobre ele. */
export function CampoDaMarca({ children }: { children: ReactNode }) {
  const { cores } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: cores.cor, paddingTop: top }}>
      <ContextoDaSuperficie value="cor">{children}</ContextoDaSuperficie>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { flexGrow: 1, paddingBottom: espaco[6] },
  margem: { paddingHorizontal: margemDaTela },
  navegacao: {
    minHeight: medidas.navegacao.altura,
    paddingHorizontal: margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco[3],
  },
  rodape: { paddingHorizontal: margemDaTela, paddingTop: espaco[3], gap: espaco[2] },
});
