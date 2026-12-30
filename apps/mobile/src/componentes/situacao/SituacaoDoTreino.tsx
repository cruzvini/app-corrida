// "Feito", "Não feito", "Sem resposta" e "Previsto": o sinal e a palavra, iguais no Hoje e no detalhe
// (ADR 0274).
import { useEffect } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { curva, duracao, medidas, useEscalaDaLetra } from '../../tema';
import { LetraFixa } from '../../tema/escalaDaLetra';
import {
  DRIVER_NATIVO,
  FORA_DO_LEITOR,
  useMovimentoReduzido,
  useValorAnimado,
} from '../acessibilidade';
import { MarcaDaSituacao } from '../Icone';
import { aumentoMaximoDo, sobraAbaixoDaBase, Texto } from '../Texto';
import type { Situacao } from '../tipos';

export type NomesDasSituacoes = Readonly<Record<Situacao, string>>;

type Props = {
  situacao: Situacao;
  nomes: NomesDasSituacoes;
  /** Entra com movimento: a linha acabou de encher. Ao abrir a tela, fica parada. */
  animar?: boolean;
};

const { sinal, centroDoSinal, vao } = medidas.situacaoDoTreino;

/** Fica fora do leitor de tela: quem diz a situação é o rótulo do treino. */
export function SituacaoDoTreino({ situacao, nomes, animar = false }: Props) {
  const { escala } = useEscalaDaLetra();
  const reduzido = useMovimentoReduzido();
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

  // O sinal cresce junto com a palavra, até o mesmo limite dela.
  const aumento = Math.min(escala, aumentoMaximoDo('tipo') ?? Infinity);
  const crescer = entrada.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });
  return (
    <Animated.View
      {...FORA_DO_LEITOR}
      style={[estilos.situacao, { gap: vao * aumento, opacity: entrada }]}
    >
      {situacao !== 'previsto' && (
        <Animated.View
          testID="sinal-da-situacao"
          style={{
            // O disco tem a altura da letra maiúscula, apoiado na linha de base dela.
            marginBottom: sobraAbaixoDaBase('tipo', escala) - (sinal / 2 - centroDoSinal) * aumento,
            transform: animar && !reduzido ? [{ scale: crescer }] : [],
          }}
        >
          <LetraFixa.Provider value={true}>
            <MarcaDaSituacao forte situacao={situacao} tamanho={sinal * aumento} />
          </LetraFixa.Provider>
        </Animated.View>
      )}
      <Texto
        estilo="tipo"
        cor={situacao === 'previsto' ? 'textoSecundario' : 'texto'}
        numberOfLines={1}
      >
        {nomes[situacao]}
      </Texto>
    </Animated.View>
  );
}

/** Na barra do detalhe, à direita do voltar. */
export function SituacaoNaBarra(props: Props) {
  const { escala } = useEscalaDaLetra();
  const aumento = Math.min(escala, aumentoMaximoDo('tipo') ?? Infinity);
  return (
    // Reserva sempre a largura da mais larga: se a barra precisar de duas linhas, tem duas em
    // qualquer situação, e marcar não muda a altura dela.
    <View
      testID={`situacao-${props.situacao}`}
      style={[estilos.naBarra, { minWidth: medidas.situacaoDoTreino.maisLarga * aumento }]}
    >
      <SituacaoDoTreino key={props.situacao} {...props} />
    </View>
  );
}

const estilos = StyleSheet.create({
  situacao: { flexDirection: 'row', alignItems: 'flex-end' },
  naBarra: { marginLeft: 'auto', alignItems: 'flex-end' },
});
