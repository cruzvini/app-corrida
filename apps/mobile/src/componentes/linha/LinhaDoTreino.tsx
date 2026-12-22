// A linha do treino, de borda a borda (ADR 0242). Contorno é o que falta correr; cor cheia é o que
// já foi feito. Marcar como feito enche a linha da esquerda para a direita.
//
// Sem trechos, sobra o chão: é o descanso e o dia só com outra atividade.
import { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { curva, duracao, medidas, useTheme } from '../../tema';
import {
  DRIVER_NATIVO,
  FORA_DO_LEITOR,
  useMovimentoReduzido,
  useValorAnimado,
  vibrar,
} from '../acessibilidade';
import type { Situacao, Trecho } from '../tipos';
import { desenharLinha, type DesenhoDaLinha } from './geometria';

type Props = {
  trechos: readonly Trecho[];
  situacao: Situacao;
  /** Altura do esforço forte: 98 no Hoje, 132 no detalhe. */
  altura?: number;
  /** Largura do desenho. Sem ela, a da tela. */
  largura?: number;
  /** A cor acabou de chegar à borda direita. Só é chamado depois de um toque, nunca ao abrir. */
  aoEncher?: () => void;
};

const TRACEJADO = '14 10';

export function LinhaDoTreino({
  trechos,
  situacao,
  altura = medidas.linhaDoTreino.alturaNoHoje,
  largura: larguraPedida,
  aoEncher,
}: Props) {
  const { cores } = useTheme();
  const larguraDaTela = useWindowDimensions().width;
  const largura = larguraPedida ?? larguraDaTela;
  const desenho = useMemo(
    () => desenharLinha(trechos, largura, altura),
    [trechos, largura, altura],
  );
  const soChao = trechos.length === 0;
  const alturaDoDesenho = soChao ? medidas.linhaDoTreino.chaoDoDescanso : desenho.altura;

  const feito = situacao === 'feito';
  const { percurso, opacidade } = useEnchimento(feito, aoEncher);
  const deFora = percurso.interpolate({ inputRange: [0, 1], outputRange: [-largura, 0] });
  const deDentro = percurso.interpolate({ inputRange: [0, 1], outputRange: [largura, 0] });

  const corDoContorno = situacao === 'naoFeito' ? cores.contorno : cores.traco;

  return (
    <View
      {...FORA_DO_LEITOR}
      testID={`linha-do-treino-${situacao}`}
      style={{ width: largura, height: alturaDoDesenho }}
    >
      {soChao ? (
        <Chao cor={cores.linha} largura={largura} />
      ) : (
        <Contorno
          desenho={desenho}
          cor={corDoContorno}
          tracejado={situacao === 'naoFeito' ? TRACEJADO : undefined}
        />
      )}
      {/* A de fora entra pela esquerda, e a de dentro anda o contrário: o desenho fica parado e a
          borda da cor corre por ele, só com transform, no driver nativo. */}
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          estilos.recorte,
          { opacity: opacidade, transform: [{ translateX: deFora }] },
        ]}
      >
        <Animated.View style={{ transform: [{ translateX: deDentro }] }}>
          {soChao ? (
            <Chao cor={cores.cor} largura={largura} />
          ) : (
            <Contorno desenho={desenho} cor={cores.cor} cheio />
          )}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** Conduz a cor: enche ao marcar, some ao desmarcar e fica parada quando a tela abre. */
function useEnchimento(feito: boolean, aoEncher: (() => void) | undefined) {
  const reduzido = useMovimentoReduzido();
  const percurso = useValorAnimado(feito ? 1 : 0);
  const opacidade = useValorAnimado(feito ? 1 : 0);
  const anterior = useRef(feito);
  // A animação chama a versão mais nova, sem recomeçar quando a tela passa outra função.
  const aoTerminar = useRef(aoEncher);
  useEffect(() => {
    aoTerminar.current = aoEncher;
  }, [aoEncher]);

  useEffect(() => {
    if (anterior.current === feito) return;
    anterior.current = feito;

    const animacao = feito
      ? animarEntrada(percurso, opacidade, reduzido)
      : Animated.timing(opacidade, {
          toValue: 0,
          duration: duracao.trocar,
          useNativeDriver: DRIVER_NATIVO,
        });
    animacao.start(({ finished }) => {
      if (!finished) return;
      if (feito) {
        vibrar.sucesso();
        aoTerminar.current?.();
      } else {
        percurso.setValue(0);
      }
    });
    return () => animacao.stop();
    // `reduzido` só vale no começo da animação: mudar a opção no meio dela não a refaz.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feito, percurso, opacidade]);

  return { percurso, opacidade };
}

function animarEntrada(percurso: Animated.Value, opacidade: Animated.Value, reduzido: boolean) {
  if (reduzido) {
    percurso.setValue(1);
    opacidade.setValue(0);
    return Animated.timing(opacidade, {
      toValue: 1,
      duration: duracao.trocar,
      useNativeDriver: DRIVER_NATIVO,
    });
  }
  percurso.setValue(0);
  opacidade.setValue(1);
  return Animated.timing(percurso, {
    toValue: 1,
    duration: duracao.encher,
    easing: curva.encher,
    useNativeDriver: DRIVER_NATIVO,
  });
}

function Contorno({
  desenho,
  cor,
  cheio = false,
  tracejado,
}: {
  desenho: DesenhoDaLinha;
  cor: string;
  cheio?: boolean;
  tracejado?: string | undefined;
}) {
  return (
    <Svg width={desenho.largura} height={desenho.altura}>
      {cheio && <Path d={desenho.area} fill={cor} />}
      <Path
        d={desenho.contorno}
        fill="none"
        stroke={cor}
        strokeWidth={desenho.traco}
        strokeLinejoin="round"
        {...(tracejado ? { strokeDasharray: tracejado } : null)}
      />
    </Svg>
  );
}

function Chao({ cor, largura }: { cor: string; largura: number }) {
  const altura = medidas.linhaDoTreino.chaoDoDescanso;
  return (
    <Svg width={largura} height={altura}>
      <Rect width={largura} height={altura} fill={cor} />
    </Svg>
  );
}

const estilos = StyleSheet.create({
  recorte: { overflow: 'hidden' },
});
