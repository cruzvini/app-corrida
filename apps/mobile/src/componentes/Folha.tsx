// Folha que sobe por cima da tela. Arrastar, tocar no véu, "Fechar" e o voltar do Android fecham
// sem mudar nada (2-ux.md, Telas e navegação).
//
// É um Modal do React Native: o leitor de tela fica preso nela. No iOS, um Modal só abre por cima
// de outro se estiver dentro dele, então um diálogo sobre a folha precisa ser filho dela (`porCima`).
//
// Com o teclado aberto, a folha inteira sobe para cima dele: o título e os botões não saem da tela, e
// o miolo rola (P-311).
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { curva, duracao, espaco, margemDaTela, medidas, raio, useTheme } from '../tema';
import { TOQUE_DUPLO_MS } from '../toqueDuplo';
import {
  DRIVER_NATIVO,
  focarNoLeitor,
  useMovimentoReduzido,
  useValorAnimado,
  type AlvoDeFoco,
} from './acessibilidade';
import { Divisoria } from './ListaComDivisorias';
import { ContextoDaSuperficie } from './superficie';
import { useTopoDoTeclado } from './teclado';
import { Voltar } from './Tela';
import { Texto } from './Texto';
import { TituloComFoco } from './TituloComFoco';
import type { Acao } from './tipos';

type Props = {
  aberta: boolean;
  /** Fecha sem mudar nada. O conteúdo precisa continuar igual enquanto a folha desce. */
  aoFechar: () => void;
  titulo: string;
  apoio?: string | undefined;
  /** O apoio na linha do título, à direita. Se não couber, desce. */
  apoioAoLado?: boolean;
  /** Volta um passo dentro da folha, como do antes e depois para a lista de dias. */
  voltar?: Acao | undefined;
  /** Botões, sempre visíveis embaixo do que rola. */
  rodape?: ReactNode;
  children?: ReactNode;
  /** Para rolar até o que acabou de aparecer. */
  refDaRolagem?: Ref<ComponentRef<typeof ScrollView>> | undefined;
  /** Campo que já abre com o teclado. Com leitor de tela, o foco vai ao título, como nas outras. */
  focoAoAbrir?: RefObject<{ focus: () => void } | null>;
  /** O trecho do conteúdo que não pode ficar escondido: o campo com o teclado aberto. */
  manterAVista?: { readonly de: number; readonly ate: number } | null;
  /** Diálogos por cima da folha. */
  porCima?: ReactNode;
  testID?: string;
};

/** Quanto arrastar para baixo, ou com que velocidade, para fechar. */
const DISTANCIA_PARA_FECHAR = 90;
const VELOCIDADE_PARA_FECHAR = 0.8;

export function Folha({
  aberta,
  aoFechar,
  titulo,
  apoio,
  apoioAoLado = false,
  voltar,
  rodape,
  children,
  refDaRolagem,
  focoAoAbrir,
  manterAVista = null,
  porCima,
  testID,
}: Props) {
  const { cores } = useTheme();
  const { top, bottom } = useSafeAreaInsets();
  const { height: alturaDaTela } = useWindowDimensions();
  const teclado = useTopoDoTeclado();
  const [doModal, setDoModal] = useState(alturaDaTela);
  // O Android pode já ter encolhido o Modal: sobe só o que falta.
  const acimaDoTeclado = teclado === null ? 0 : Math.max(0, doModal - teclado);
  const alturaMaxima =
    teclado === null
      ? alturaDaTela * medidas.folha.alturaMaxima
      : teclado - top - medidas.folha.acimaComTeclado;
  const [altura, setAltura] = useState(alturaMaxima);
  const [visivel, setVisivel] = useState(0);
  const [doConteudo, setDoConteudo] = useState(0);
  const rola = visivel > 0 && doConteudo > visivel + 1;
  // Arrastar o conteúdo com o teclado aberto fecha o teclado, e não a folha.
  const soOTopoArrasta = rola || teclado !== null;

  const { montada, abertura } = useAbertura(aberta);
  const { arrasto, gestos } = useArrasto(aoFechar);
  const reduzido = useMovimentoReduzido();
  const aceitaToque = useDepoisDoToqueDuplo(aberta, titulo);

  const refDoTitulo = useRef<AlvoDeFoco>(null);
  // O título muda quando a folha passa de um passo a outro: o leitor de tela recomeça por ele.
  useEffect(() => {
    if (!aberta) return;
    let vale = true;
    const espera = setTimeout(() => {
      void podeAbrirOTeclado(focoAoAbrir !== undefined).then((pode) => {
        if (!vale) return;
        if (pode) focoAoAbrir?.current?.focus();
        else focarNoLeitor(refDoTitulo);
      });
    }, duracao.abrir);
    return () => {
      vale = false;
      clearTimeout(espera);
    };
  }, [aberta, titulo, focoAoAbrir]);

  const daRolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const de = manterAVista?.de;
  const ate = manterAVista?.ate;
  useEffect(() => {
    if (de === undefined || ate === undefined || !rola) return;
    daRolagem.current?.scrollTo({ y: Math.max(de, ate - visivel), animated: true });
  }, [de, ate, visivel, rola]);

  if (!montada) return null;

  const subida = abertura.interpolate({ inputRange: [0, 1], outputRange: [altura, 0] });
  const posicao = Animated.add(subida, arrasto);

  return (
    <Modal
      visible
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={aoFechar}
    >
      <View
        style={estilos.tudo}
        testID={testID}
        onLayout={(evento) => setDoModal(evento.nativeEvent.layout.height)}
      >
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: cores.veu, opacity: abertura }]}
        >
          <Pressable
            testID="veu"
            style={estilos.tudo}
            onPress={() => {
              if (aceitaToque) aoFechar();
            }}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          pointerEvents={aceitaToque ? 'auto' : 'none'}
          onLayout={(evento) => setAltura(evento.nativeEvent.layout.height)}
          style={[
            estilos.folha,
            { backgroundColor: cores.folha, maxHeight: alturaMaxima, bottom: acimaDoTeclado },
            reduzido
              ? { opacity: abertura, transform: [{ translateY: arrasto }] }
              : { transform: [{ translateY: posicao }] },
          ]}
          // Conteúdo que rola usa o dedo para rolar; aí só a parte de cima arrasta a folha.
          {...(soOTopoArrasta ? null : gestos)}
        >
          <View {...(soOTopoArrasta ? gestos : null)} style={estilos.topo}>
            <View style={[estilos.alca, { backgroundColor: cores.alca }]} />
            {voltar && (
              <View style={estilos.voltar}>
                <Voltar {...voltar} />
              </View>
            )}
            <View style={apoioAoLado && estilos.naMesmaLinha}>
              <TituloComFoco ref={refDoTitulo}>{titulo}</TituloComFoco>
              {apoio && (
                <Texto estilo="apoio" cor="textoSecundario">
                  {apoio}
                </Texto>
              )}
            </View>
          </View>
          <ContextoDaSuperficie value="folha">
            <ScrollView
              testID="rolagem-da-folha"
              // Outro passo da folha começa do alto.
              key={titulo}
              ref={refDaRolagem ?? daRolagem}
              style={estilos.rolagem}
              scrollEnabled={soOTopoArrasta}
              keyboardShouldPersistTaps="handled"
              // Na web, qualquer rolagem fecharia, inclusive a que leva o campo para a vista.
              keyboardDismissMode={Platform.OS === 'web' ? 'none' : 'on-drag'}
              showsVerticalScrollIndicator={false}
              onLayout={(evento) => setVisivel(evento.nativeEvent.layout.height)}
              onContentSizeChange={(_, altura) => setDoConteudo(altura)}
            >
              {children}
            </ScrollView>
            {/* O que rola passa por baixo dos botões: o fio diz que há mais (P-114). */}
            {rodape && rola && <Divisoria deBorda testID="fio-do-rodape" />}
            <View
              style={[
                estilos.rodape,
                {
                  paddingBottom:
                    teclado === null
                      ? Math.max(bottom + espaco[2], medidas.folha.respiroInferior)
                      : medidas.folha.acimaDoTeclado,
                },
                !rodape && estilos.semRodape,
              ]}
            >
              {rodape}
            </View>
          </ContextoDaSuperficie>
          {/* Dentro da folha: para o leitor de tela, o que está ao lado dela não existe. */}
          {porCima}
        </Animated.View>
      </View>
    </Modal>
  );
}

/** O teclado não abre sozinho para quem usa leitor de tela. A web não sabe dizer se há um. */
async function podeAbrirOTeclado(pedido: boolean): Promise<boolean> {
  if (!pedido) return false;
  return Platform.OS === 'web' || !(await AccessibilityInfo.isScreenReaderEnabled());
}

/**
 * O segundo toque de um toque duplo cai no que acabou de aparecer: no véu, que fecharia a folha, ou
 * num botão do passo novo (P-79). A folha só aceita toque depois dele.
 */
function useDepoisDoToqueDuplo(aberta: boolean, passo: string): boolean {
  const atual = aberta ? passo : null;
  const [pronto, setPronto] = useState<string | null>(null);
  useEffect(() => {
    const espera = setTimeout(() => setPronto(atual), TOQUE_DUPLO_MS);
    return () => clearTimeout(espera);
  }, [atual]);
  return atual !== null && pronto === atual;
}

/** Mantém montada até acabar de descer, e só então some. Serve à folha e ao diálogo. */
export function useAbertura(aberta: boolean, tempo: number = duracao.descer) {
  const reduzido = useMovimentoReduzido();
  const [montada, setMontada] = useState(aberta);
  if (aberta && !montada) setMontada(true);
  const abertura = useValorAnimado(0);

  useEffect(() => {
    if (!montada) return;
    const animacao = Animated.timing(abertura, {
      toValue: aberta ? 1 : 0,
      duration: reduzido ? duracao.trocar : tempo,
      easing: curva.descer,
      useNativeDriver: DRIVER_NATIVO,
    });
    animacao.start(({ finished }) => {
      if (finished && !aberta) setMontada(false);
    });
    return () => animacao.stop();
  }, [aberta, montada, abertura, reduzido, tempo]);

  return { montada, abertura };
}

function useArrasto(aoFechar: () => void) {
  const arrasto = useValorAnimado(0);
  // A tela costuma passar uma função nova a cada desenho; o gesto em andamento não pode recomeçar.
  const fechar = useRef(aoFechar);
  useEffect(() => {
    fechar.current = aoFechar;
  }, [aoFechar]);
  const soltar = useCallback(() => {
    Animated.timing(arrasto, {
      toValue: 0,
      duration: duracao.descer,
      easing: curva.descer,
      useNativeDriver: DRIVER_NATIVO,
    }).start();
  }, [arrasto]);

  const { panHandlers } = useMemo(
    () =>
      // eslint-disable-next-line react-hooks/refs -- a ref só é lida quando o dedo solta, fora do desenho
      PanResponder.create({
        // Só um movimento claro para baixo; o toque nos botões continua com eles.
        onMoveShouldSetPanResponder: (_, { dx, dy }) => dy > 8 && dy > Math.abs(dx),
        onPanResponderMove: (_, { dy }) => arrasto.setValue(Math.max(0, dy)),
        onPanResponderRelease: (_, { dy, vy }) => {
          if (dy > DISTANCIA_PARA_FECHAR || vy > VELOCIDADE_PARA_FECHAR) fechar.current();
          soltar();
        },
        onPanResponderTerminate: soltar,
      }),
    [arrasto, soltar],
  );
  return { arrasto, gestos: panHandlers };
}

const estilos = StyleSheet.create({
  tudo: { flex: 1 },
  folha: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: raio.folha,
    borderTopRightRadius: raio.folha,
  },
  topo: { paddingTop: medidas.folha.topo, paddingHorizontal: margemDaTela },
  alca: {
    width: medidas.folha.alcaLargura,
    height: medidas.folha.alcaAltura,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 14,
  },
  voltar: { marginTop: -14 },
  naMesmaLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: espaco[3],
  },
  rolagem: { flexGrow: 0, flexShrink: 1 },
  rodape: { paddingHorizontal: margemDaTela, paddingTop: espaco[3], gap: espaco[2] },
  semRodape: { paddingTop: 0 },
});
