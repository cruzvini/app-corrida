// O campo de cor embaixo da linha cheia, com "Feito" (ADR 0242), e a sequência de marcar: a linha
// enche e só então a cor desce, no lugar dos blocos e dos botões.
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { curva, duracao, espaco, margemDaTela, useTheme } from '../tema';
import {
  DRIVER_NATIVO,
  FORA_DO_LEITOR,
  useMovimentoReduzido,
  useValorAnimado,
} from './acessibilidade';
import { Botao } from './Botao';
import { Icone } from './Icone';
import { LinhaDoTreino } from './linha/LinhaDoTreino';
import { ContextoDaSuperficie } from './superficie';
import { Texto } from './Texto';
import type { Acao, Situacao, Trecho } from './tipos';

type ConteudoDoCampo = {
  /** Sem título, o campo é só o texto, como no plano concluído. */
  titulo?: string;
  texto?: string | undefined;
  apoio?: string | undefined;
  acao?: Acao | undefined;
};

type PropsDoCampo = ConteudoDoCampo & {
  /** Desce de cima para baixo ao aparecer. Só depois de um toque: ao abrir a tela, fica parado. */
  animar?: boolean;
};

export function CampoDeFeito({ titulo, texto, apoio, acao, animar = false }: PropsDoCampo) {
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
          titulo ? estilos.campo : estilos.campoSemTitulo,
          { backgroundColor: cores.cor },
          !movimento && { transform: [{ translateY: deDentro }] },
        ]}
      >
        <ContextoDaSuperficie value="cor">
          {titulo && (
            <View style={estilos.titulo}>
              <Icone nome="feito" tamanho={espaco[6]} cor="sobreCor" />
              <Texto estilo="secao" cor="sobreCor" style={estilos.textoDoTitulo}>
                {titulo}
              </Texto>
            </View>
          )}
          {texto && <Texto cor="sobreCor">{texto}</Texto>}
          {apoio && <Texto cor="sobreCorSecundario">{apoio}</Texto>}
          {acao && (
            <View style={estilos.acao}>
              <Botao {...acao} variante="secundario" tamanho="compacto" />
            </View>
          )}
        </ContextoDaSuperficie>
      </Animated.View>
    </Animated.View>
  );
}

type PropsDaLinha = {
  trechos: readonly Trecho[];
  situacao: Situacao;
  altura?: number;
  /** O campo de feito. */
  feito: ConteudoDoCampo;
  /** Tocar no desenho abre o treino. O leitor de tela usa o título, que faz o mesmo. */
  aoTocar?: () => void;
  /** O que fica embaixo da linha enquanto o treino não está feito: blocos e botões. */
  children?: ReactNode;
};

/**
 * A linha com o que vem embaixo dela. O estado muda no toque e é salvo na hora por quem usa; aqui
 * a troca dos blocos pelo campo espera a linha encher.
 */
export function LinhaComFeito({
  trechos,
  situacao,
  altura,
  feito,
  aoTocar,
  children,
}: PropsDaLinha) {
  const estaFeito = situacao === 'feito';
  const [cheia, setCheia] = useState(estaFeito);
  const [abriuFeito, setAbriuFeito] = useState(estaFeito);
  // Desmarcar troca na hora, sem percurso de volta.
  if (!estaFeito && (cheia || abriuFeito)) {
    setCheia(false);
    setAbriuFeito(false);
  }

  return (
    <View>
      <Pressable {...FORA_DO_LEITOR} focusable={false} disabled={!aoTocar} onPress={aoTocar}>
        <LinhaDoTreino
          trechos={trechos}
          situacao={situacao}
          aoEncher={() => setCheia(true)}
          {...(altura === undefined ? null : { altura })}
        />
      </Pressable>
      {cheia ? <CampoDeFeito titulo="Feito" {...feito} animar={!abriuFeito} /> : children}
    </View>
  );
}

const estilos = StyleSheet.create({
  // Um ponto por cima da linha, para não sobrar um fio claro entre as duas cores.
  recorte: { overflow: 'hidden', marginTop: -1 },
  campo: { paddingHorizontal: margemDaTela, paddingTop: 7, paddingBottom: 18 },
  campoSemTitulo: { paddingHorizontal: margemDaTela, paddingTop: 15, paddingBottom: 22 },
  titulo: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: espaco[2] },
  textoDoTitulo: { flexShrink: 1 },
  acao: { marginTop: 14 },
});
