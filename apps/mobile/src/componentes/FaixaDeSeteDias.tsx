// Três dias antes, hoje e três depois (ADR 0242). Hoje é a coluna com fundo.
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { espaco, medidas, raio, useEscalaDaLetra, useTheme } from '../tema';
import { MarcaDaSituacao } from './Icone';
import { escalaDasFiguras, Figura, type Escala } from './linha/Silhueta';
import { Texto } from './Texto';
import type { FiguraDoDia, SituacaoComMarca } from './tipos';

export type DiaDaFaixa = {
  /** Data em AAAA-MM-DD, ou outro valor único. */
  readonly chave: string;
  /** "Qua". */
  readonly dia: string;
  readonly numero: number;
  readonly hoje?: boolean;
  /** Descanso não tem figura. */
  readonly figura?: FiguraDoDia | null;
  /** "8 km", "34 min" ou "–" no descanso. Vazio para outra atividade e dia sem plano. */
  readonly medida?: string;
  readonly marca?: SituacaoComMarca | undefined;
  /** "Sexta, 25 de dezembro, leve, 5 quilômetros, sem resposta". */
  readonly rotuloDeAcessibilidade: string;
  /** Sem função, o dia não é tocável (descanso). */
  readonly aoTocar?: (() => void) | undefined;
};

export function FaixaDeSeteDias({ dias }: { dias: readonly DiaDaFaixa[] }) {
  const { grande } = useEscalaDaLetra();
  const escala = escalaDasFiguras(
    dias.map((dia) => dia.figura),
    medidas.silhueta.naFaixa,
  );
  const colunas = dias.map((dia) => <Dia key={dia.chave} {...dia} escala={escala} />);
  return grande ? (
    <FaixaQueRola indiceDeHoje={dias.findIndex((dia) => dia.hoje)}>{colunas}</FaixaQueRola>
  ) : (
    <View testID="faixa" style={estilos.faixa}>
      {colunas}
    </View>
  );
}

/** Com a letra do sistema a partir de 130%, a faixa rola de lado e abre com hoje no centro. */
function FaixaQueRola({
  indiceDeHoje,
  children,
}: {
  indiceDeHoje: number;
  children: readonly ReactNode[];
}) {
  const { width } = useWindowDimensions();
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const { colunaGrande, margem } = medidas.faixa;
  const centro = Math.max(0, margem + colunaGrande * (Math.max(indiceDeHoje, 0) + 0.5) - width / 2);
  return (
    <ScrollView
      ref={rolagem}
      testID="faixa"
      horizontal
      showsHorizontalScrollIndicator={false}
      onContentSizeChange={() => rolagem.current?.scrollTo({ x: centro, animated: false })}
      contentContainerStyle={estilos.faixa}
    >
      {children.map((coluna, i) => (
        <View key={i} style={{ width: colunaGrande }}>
          {coluna}
        </View>
      ))}
    </ScrollView>
  );
}

function Dia({
  chave,
  dia,
  numero,
  hoje = false,
  figura,
  medida = '',
  marca,
  rotuloDeAcessibilidade,
  aoTocar,
  escala,
}: DiaDaFaixa & { escala: Escala }) {
  const { cores } = useTheme();
  const { doIcone } = useEscalaDaLetra();
  // O ícone cresce com a letra; a mesma altura em todos os dias mantém as marcas alinhadas.
  const alturaDaFigura = Math.max(medidas.faixa.alturaDaFigura, medidas.faixa.icone * doIcone);
  const corDeApoio = hoje ? 'texto' : 'textoSecundario';
  return (
    <Pressable
      testID={`dia-${chave}`}
      accessible
      accessibilityLabel={rotuloDeAcessibilidade}
      {...(aoTocar ? ({ accessibilityRole: 'button' } as const) : null)}
      disabled={!aoTocar}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.dia,
        (hoje || pressed) && { backgroundColor: cores.superficie },
        hoje && pressed && { opacity: 0.7 },
      ]}
    >
      <Texto estilo={hoje ? 'legendaForte' : 'legenda'} cor={corDeApoio}>
        {dia}
      </Texto>
      <Texto estilo="valor">{numero}</Texto>
      <View style={[estilos.figura, { minHeight: alturaDaFigura }]}>
        {figura && <Figura figura={figura} escala={escala} />}
      </View>
      <Texto estilo="legenda" cor={corDeApoio}>
        {medida || ' '}
      </Texto>
      <View style={estilos.marca}>
        {marca && <MarcaDaSituacao situacao={marca} tamanho={medidas.faixa.marca} />}
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  faixa: { flexDirection: 'row', paddingHorizontal: medidas.faixa.margem },
  dia: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: espaco[2],
    borderRadius: raio.controle,
    minHeight: medidas.faixa.alturaDoDia,
  },
  figura: {
    justifyContent: 'flex-end',
    marginVertical: espaco[1],
  },
  marca: { minHeight: medidas.faixa.marca, marginTop: 2 },
});
