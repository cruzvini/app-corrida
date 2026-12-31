// Casca das telas: topo fixo, conteúdo que rola e rodapé fixo com as ações, com a área segura do
// aparelho e o teclado resolvidos num lugar só.
import type { ComponentRef, ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { espaco, margemDaTela, medidas, useTheme } from '../tema';
import type { AlvoDeFoco } from './acessibilidade';
import { Link } from './Botao';
import { Divisoria } from './ListaComDivisorias';
import { ContextoDaSuperficie } from './superficie';
import { Texto } from './Texto';
import { BarraDeStatusClara, TopoAcimaDaTela } from './Topo';
import type { Acao } from './tipos';

type PropsDaTela = {
  children: ReactNode;
  /** Fica parado em cima: navegação e progresso. */
  topo?: ReactNode;
  /** Fica parado embaixo, acima do teclado. */
  rodape?: ReactNode;
  /**
   * A tela começa com um `Topo`: a área segura e o que fica parado em cima ganham a cor dele, a
   * barra de status fica clara, e puxar a tela para baixo mostra o topo, e não o chão.
   */
  comTopo?: boolean;
  /** Respiro no fim do que rola. */
  respiroNoFim?: number;
  /** Para rolar até um campo com erro. */
  refDaRolagem?: Ref<ComponentRef<typeof ScrollView>>;
  /** A pessoa começou a rolar. */
  aoRolarComODedo?: () => void;
  testID?: string;
};

export function Tela({
  children,
  topo,
  rodape,
  comTopo = false,
  respiroNoFim = espaco[6],
  refDaRolagem,
  aoRolarComODedo,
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
      style={[estilos.tela, { backgroundColor: cores.fundo }]}
    >
      {comTopo && <BarraDeStatusClara />}
      <View
        testID="area-segura"
        style={{ paddingTop: top, backgroundColor: comTopo ? cores.topo : cores.fundo }}
      >
        <ContextoDaSuperficie value={comTopo ? 'topo' : 'fundo'}>{topo}</ContextoDaSuperficie>
      </View>
      <ScrollView
        {...(refDaRolagem ? { ref: refDaRolagem } : null)}
        {...(aoRolarComODedo ? rolarComODedo(aoRolarComODedo) : null)}
        style={estilos.tela}
        contentContainerStyle={[estilos.conteudo, { paddingBottom: respiroNoFim }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {comTopo && <TopoAcimaDaTela />}
        {children}
      </ScrollView>
      {rodape}
    </KeyboardAvoidingView>
  );
}

/** A web não avisa que a rolagem começou: valem o dedo e a roda do mouse. */
const rolarComODedo = (avisar: () => void) =>
  Platform.OS === 'web' ? { onTouchMove: avisar, onWheel: avisar } : { onScrollBeginDrag: avisar };

/** Conteúdo com a margem da tela. O que vai de borda a borda fica fora dela. */
export function Margem({ style, ...props }: ViewProps & { ref?: Ref<AlvoDeFoco> }) {
  return <View {...props} style={[estilos.margem, style]} />;
}

type PropsDaNavegacao = {
  /** "Voltar" no setup; nas outras telas, o nome de onde a pessoa veio. */
  voltar?: Acao;
  /** Texto à direita: "2 de 5". */
  direita?: string;
  /** No detalhe, a situação do treino. Com letra grande, desce para uma segunda linha. */
  situacao?: ReactNode;
};

export function NavegacaoDoTopo({ voltar, direita, situacao }: PropsDaNavegacao) {
  return (
    <View style={[estilos.navegacao, situacao != null && estilos.comSituacao]}>
      <View>{voltar && <Voltar {...voltar} />}</View>
      {direita && (
        <Texto estilo="apoio" cor="textoSecundario">
          {direita}
        </Texto>
      )}
      {situacao}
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

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  conteudo: { flexGrow: 1 },
  margem: { paddingHorizontal: margemDaTela },
  navegacao: {
    minHeight: medidas.navegacao.altura,
    paddingHorizontal: margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco[3],
  },
  comSituacao: { flexWrap: 'wrap', alignContent: 'center', rowGap: 0 },
  rodape: { paddingHorizontal: margemDaTela, paddingTop: espaco[3], gap: espaco[2] },
});
