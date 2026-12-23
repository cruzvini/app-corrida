// O campo de cor embaixo da linha cheia, com "Feito" (ADR 0242), e a sequência de marcar: a linha
// enche, o campo desce no fim do topo, e o que está no chão embaixo dele troca.
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { curva, duracao, margemDaTela, medidas, useTheme } from '../tema';
import {
  DRIVER_NATIVO,
  FORA_DO_LEITOR,
  useMovimentoReduzido,
  useValorAnimado,
} from './acessibilidade';
import { Icone } from './Icone';
import { temRaias } from './linha/geometriaDasRaias';
import { LinhaDoTreino } from './linha/LinhaDoTreino';
import { Raias, type RotulosDasRaias } from './linha/Raias';
import { Texto } from './Texto';
import { Topo } from './Topo';
import type { Situacao, Trecho } from './tipos';

type PropsDoCampo = {
  /** "Feito", com a marca. Sem ele, o campo é só o texto, como no plano concluído. */
  titulo?: string;
  texto?: string;
  /** Desce de cima para baixo ao aparecer. Só depois de um toque: ao abrir a tela, fica parado. */
  animar?: boolean;
};

export function CampoDeFeito({ titulo, texto, animar = false }: PropsDoCampo) {
  const { cores } = useTheme();
  const reduzido = useMovimentoReduzido();
  const [altura, setAltura] = useState<number | null>(null);
  const percurso = useValorAnimado(animar ? 0 : 1);
  const medido = altura !== null;

  useEffect(() => {
    if (!animar || !medido) return;
    const descida = Animated.timing(percurso, {
      toValue: 1,
      duration: reduzido ? duracao.trocar : duracao.descer,
      easing: curva.descer,
      useNativeDriver: DRIVER_NATIVO,
    });
    descida.start();
    return () => descida.stop();
    // Começa uma vez, quando a altura é conhecida.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animar, medido, percurso]);

  const distancia = altura ?? 0;
  const deFora = percurso.interpolate({ inputRange: [0, 1], outputRange: [-distancia, 0] });
  const deDentro = percurso.interpolate({ inputRange: [0, 1], outputRange: [distancia, 0] });
  // Sem percurso no movimento reduzido: a cor aparece no lugar.
  const movimento = reduzido || !animar;

  return (
    <Animated.View
      testID="campo-de-feito"
      onLayout={(evento) => setAltura(evento.nativeEvent.layout.height)}
      style={[
        estilos.recorte,
        movimento
          ? { opacity: percurso }
          : { opacity: medido ? 1 : 0, transform: [{ translateY: deFora }] },
      ]}
    >
      <Animated.View
        style={[
          titulo ? estilos.comTitulo : estilos.soTexto,
          { backgroundColor: cores.cor },
          !movimento && { transform: [{ translateY: deDentro }] },
        ]}
      >
        {titulo && (
          <>
            <Icone nome="feito" tamanho={medidas.campoDeFeito.icone} cor="sobreCor" />
            <Texto estilo="secao" cor="sobreCor" style={estilos.titulo}>
              {titulo}
            </Texto>
          </>
        )}
        {texto && <Texto cor="sobreCor">{texto}</Texto>}
      </Animated.View>
    </Animated.View>
  );
}

type PropsDoTreino = {
  /** No topo, em cima da linha: a data, o tipo e a medida. */
  cabeca: ReactNode;
  trechos: readonly Trecho[];
  situacao: Situacao;
  /**
   * No detalhe, o que se lê nas raias. Treino sem zona, de antes da entrega 002, usa a linha solta
   * mesmo com ele (RN-69).
   */
  raias?: RotulosDasRaias;
  /** Tocar no desenho abre o treino. O leitor de tela usa o título, que faz o mesmo. */
  aoTocar?: () => void;
  /** No chão, com o treino feito. Entra quando a linha acaba de encher, no lugar de `children`. */
  feito?: ReactNode;
  /** No chão, enquanto o treino não está feito: blocos e botões. */
  children?: ReactNode;
};

/**
 * O topo com o treino e o que muda embaixo dele. O estado muda no toque e é salvo na hora por quem
 * usa; aqui a troca espera a linha encher.
 */
export function TreinoNoTopo({
  cabeca,
  trechos,
  situacao,
  raias,
  aoTocar,
  feito,
  children,
}: PropsDoTreino) {
  const estaFeito = situacao === 'feito';
  const [cheia, setCheia] = useState(estaFeito);
  const [abriuFeito, setAbriuFeito] = useState(estaFeito);
  // Desmarcar troca na hora, sem percurso de volta.
  if (!estaFeito && (cheia || abriuFeito)) {
    setCheia(false);
    setAbriuFeito(false);
  }

  const aoEncher = () => setCheia(true);
  const nasRaias = raias && temRaias(trechos);
  return (
    <View>
      <Topo>
        {cabeca}
        <Pressable {...FORA_DO_LEITOR} focusable={false} disabled={!aoTocar} onPress={aoTocar}>
          {nasRaias ? (
            <Raias trechos={trechos} situacao={situacao} rotulos={raias} aoEncher={aoEncher} />
          ) : (
            <View style={trechos.length > 0 && estilos.linha}>
              <LinhaDoTreino
                trechos={trechos}
                situacao={situacao}
                aoEncher={aoEncher}
                {...(raias ? { altura: medidas.linhaDoTreino.alturaNoDetalhe } : null)}
              />
            </View>
          )}
        </Pressable>
        {cheia && <CampoDeFeito titulo="Feito" animar={!abriuFeito} />}
      </Topo>
      {cheia ? feito : children}
    </View>
  );
}

const estilos = StyleSheet.create({
  // Um ponto por cima da linha, para não sobrar um fio entre as duas cores.
  recorte: { overflow: 'hidden', marginTop: -1 },
  comTitulo: {
    minHeight: medidas.campoDeFeito.altura,
    paddingHorizontal: margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.campoDeFeito.vao,
  },
  soTexto: { paddingHorizontal: margemDaTela, paddingTop: 15, paddingBottom: 22 },
  titulo: { flexShrink: 1 },
  linha: { marginTop: medidas.linhaDoTreino.acimaDaLinha },
});
