// As setas e o nome da semana, em cima da faixa. A altura é a mesma em toda parada: as setas não
// saem de baixo do dedo (UX-59 e DS-49).
import { useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { alvoDeToque, medidas, useEscalaDaLetra } from '../../tema';
import { useIndisponivelNaWeb, type AlvoDeFoco } from '../acessibilidade';
import { Icone } from '../Icone';
import { aumentoMaximoDo, Texto } from '../Texto';

type Props = {
  titulo: string;
  /** Sem função, a seta fica apagada, no lugar. */
  paraTras: (() => void) | null;
  paraFrente: (() => void) | null;
  /** Hoje não está à vista: o meio inteiro volta para ele. */
  aoVoltar: (() => void) | null;
};

export function CabecalhoDaFaixa({ titulo, paraTras, paraFrente, aoVoltar }: Props) {
  const { escala } = useEscalaDaLetra();
  const aumento = Math.min(escala, aumentoMaximoDo('nomeDaSemana') ?? escala);
  const altura = Math.max(alvoDeToque, medidas.faixa.linhasDoCabecalho * aumento);
  const nome = (
    <Texto estilo="nomeDaSemana" numberOfLines={1} style={estilos.centrado}>
      {titulo}
    </Texto>
  );
  return (
    <View testID="cabecalho-da-faixa" style={[estilos.cabecalho, { height: altura }]}>
      <Seta sentido="voltar" rotulo="Semana anterior" aoTocar={paraTras} />
      {aoVoltar ? (
        <Pressable
          testID="voltar-a-hoje"
          accessibilityRole="button"
          accessibilityLabel={`${titulo}. Voltar a hoje`}
          onPress={aoVoltar}
          style={({ pressed }) => [estilos.meio, pressed && estilos.pressionado]}
        >
          {nome}
          <Texto estilo="voltarAHoje" cor="traco" numberOfLines={1} style={estilos.centrado}>
            Voltar a hoje
          </Texto>
        </Pressable>
      ) : (
        <View style={estilos.meio}>{nome}</View>
      )}
      <Seta sentido="avancar" rotulo="Próxima semana" aoTocar={paraFrente} />
    </View>
  );
}

function Seta({
  sentido,
  rotulo,
  aoTocar,
}: {
  sentido: 'voltar' | 'avancar';
  rotulo: string;
  aoTocar: (() => void) | null;
}) {
  const botao = useRef<AlvoDeFoco>(null);
  useIndisponivelNaWeb(botao, !aoTocar);
  return (
    <Pressable
      ref={botao}
      testID={sentido === 'voltar' ? 'semana-anterior' : 'proxima-semana'}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      // Sem `disabled`: ao chegar no limite, a seta continua com o foco do leitor de tela.
      aria-disabled={!aoTocar}
      onPress={() => aoTocar?.()}
      style={({ pressed }) => [
        estilos.seta,
        !aoTocar && estilos.noLimite,
        pressed && aoTocar && estilos.pressionado,
      ]}
    >
      <Icone nome={sentido} tamanho={medidas.faixa.seta} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: medidas.faixa.margemDasSetas,
  },
  meio: { flex: 1, alignSelf: 'stretch', justifyContent: 'center' },
  centrado: { textAlign: 'center' },
  seta: {
    width: alvoDeToque,
    height: alvoDeToque,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noLimite: { opacity: 0.35 },
  pressionado: { opacity: 0.6 },
});
