// "Feito" no fim do topo (ADRs 0242 e 0264) e a sequência de marcar: a linha enche, o campo abre, o
// sinal entra, e o que está no chão embaixo dele troca.
import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { curva, duracao, margemDaTela, medidas, useTheme } from '../tema';
import {
  DRIVER_NATIVO,
  FORA_DO_LEITOR,
  useMovimentoReduzido,
  useValorAnimado,
} from './acessibilidade';
import { MarcaDaSituacao } from './Icone';
import { temRaias } from './linha/geometriaDasRaias';
import { LinhaDoTreino } from './linha/LinhaDoTreino';
import { Raias, type RotulosDasRaias } from './linha/Raias';
import { Texto } from './Texto';
import { Topo } from './Topo';
import type { Atividade, Situacao, Trecho } from './tipos';

/**
 * O fim do topo com o treino feito: o sinal verde e "Feito", no próprio grafite. O verde não encosta
 * no vermelho da linha, que vibraria com ele (ADR 0264).
 */
export function CampoDeFeito({ animar = false }: { animar?: boolean }) {
  const reduzido = useMovimentoReduzido();
  // O sinal entra só depois de um toque: ao abrir a tela, fica parado. Com menos movimento, só aparece.
  const entrada = useValorAnimado(animar ? 0 : 1);

  useEffect(() => {
    if (!animar) return;
    const animacao = Animated.timing(entrada, {
      toValue: 1,
      duration: duracao.abrir,
      easing: curva.descer,
      useNativeDriver: DRIVER_NATIVO,
    });
    animacao.start();
    return () => animacao.stop();
  }, [animar, entrada]);

  const escala = entrada.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  return (
    <View testID="campo-de-feito" style={estilos.campo}>
      <Animated.View
        style={{ opacity: entrada, transform: reduzido || !animar ? [] : [{ scale: escala }] }}
      >
        <MarcaDaSituacao situacao="feito" tamanho={medidas.campoDeFeito.icone} />
      </Animated.View>
      <Animated.View style={[estilos.titulo, { opacity: entrada }]}>
        <Texto estilo="secao">Feito</Texto>
      </Animated.View>
    </View>
  );
}

/** O resumo do plano concluído: a área cheia da linha do plano, sem sinal. */
export function CampoDoPlano({ texto }: { texto: string }) {
  const { cores } = useTheme();
  return (
    <View testID="campo-do-plano" style={[estilos.campoDoPlano, { backgroundColor: cores.cor }]}>
      <Texto cor="sobreCor">{texto}</Texto>
    </View>
  );
}

type PropsDoTreino = {
  /** No topo, em cima da linha: a data, o tipo e a medida. */
  cabeca: ReactNode;
  trechos: readonly Trecho[];
  situacao: Situacao;
  /** O que a linha desenha no treino que não é corrida (ADR 0265). */
  atividade?: Atividade | undefined;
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
  atividade,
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
  const daAtividade = trechos.length === 0 && atividade !== undefined;
  return (
    <View>
      <Topo>
        {cabeca}
        <Pressable {...FORA_DO_LEITOR} focusable={false} disabled={!aoTocar} onPress={aoTocar}>
          {nasRaias ? (
            <Raias trechos={trechos} situacao={situacao} rotulos={raias} aoEncher={aoEncher} />
          ) : (
            <View
              style={daAtividade ? estilos.linhaDaAtividade : trechos.length > 0 && estilos.linha}
            >
              <LinhaDoTreino
                trechos={trechos}
                situacao={situacao}
                atividade={atividade}
                aoEncher={aoEncher}
                {...(raias ? { altura: medidas.linhaDoTreino.alturaNoDetalhe } : null)}
              />
            </View>
          )}
        </Pressable>
        {cheia ? (
          <CampoDeFeito animar={!abriuFeito} />
        ) : (
          daAtividade && <View style={estilos.fimDaAtividade} />
        )}
      </Topo>
      {cheia ? feito : children}
    </View>
  );
}

const estilos = StyleSheet.create({
  campo: {
    minHeight: medidas.campoDeFeito.altura,
    paddingHorizontal: margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.campoDeFeito.vao,
  },
  titulo: { flexShrink: 1 },
  // Um ponto por cima da linha, para não sobrar um fio entre as duas áreas.
  campoDoPlano: {
    marginTop: -1,
    paddingHorizontal: margemDaTela,
    paddingTop: 15,
    paddingBottom: 22,
  },
  linha: { marginTop: medidas.linhaDoTreino.acimaDaLinha },
  linhaDaAtividade: { marginTop: medidas.linhaDoTreino.acimaDaAtividade },
  fimDaAtividade: { height: medidas.linhaDoTreino.abaixoDaAtividade },
});
