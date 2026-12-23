// O número que domina a tela, os blocos do treino e o título com seta (ADR 0242).
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  ALTURA_NATURAL,
  espaco,
  medidas,
  tipografia,
  useEscalaDaLetra,
  type NomeDoEstilo,
} from '../tema';
import { Icone } from './Icone';
import { aumentoMaximoDo, Texto } from './Texto';

type Props = {
  numero: string;
  unidade: string;
  /** Duração estimada, na base do número. Se não couber, desce para baixo dele. */
  apoio?: string | undefined;
};

export function Medida({ numero, unidade, apoio }: Props) {
  const { escala, grande } = useEscalaDaLetra();
  return (
    // A unidade, o apoio e a vírgula passam da base do número; a linha do treino começa depois deles.
    <View
      style={[
        estilos.medida,
        grande && estilos.medidaEmpilhada,
        {
          paddingBottom:
            sobraAbaixoDaBase('apoio', escala) + (numero.includes(',') ? espaco[2] : 0),
        },
      ]}
    >
      <View style={estilos.numero}>
        <NaBase estilo="heroi">
          <Texto estilo="heroi">{numero}</Texto>
        </NaBase>
        <NaBase estilo="heroiUnidade">
          <Texto estilo="heroiUnidade">{unidade}</Texto>
        </NaBase>
      </View>
      {apoio && (
        <NaBase estilo="apoio">
          <Texto estilo="apoio" cor="textoSecundario">
            {apoio}
          </Texto>
        </NaBase>
      )}
    </View>
  );
}

/**
 * Apoia o texto pela linha de base, e não pelo fundo da caixa. O `alignItems: 'baseline'` do React
 * Native mede de jeito diferente no iOS quando a linha é menor que a letra.
 */
function NaBase({ estilo, children }: { estilo: NomeDoEstilo; children: ReactNode }) {
  const { escala } = useEscalaDaLetra();
  return <View style={{ marginBottom: -sobraAbaixoDaBase(estilo, escala) }}>{children}</View>;
}

export function sobraAbaixoDaBase(estilo: NomeDoEstilo, escala: number): number {
  const { fontSize, lineHeight } = tipografia[estilo];
  const abaixoDaBase = fontSize * (ALTURA_NATURAL - 1);
  const folga = (lineHeight - fontSize * ALTURA_NATURAL) / 2;
  return (abaixoDaBase + folga) * Math.min(escala, aumentoMaximoDo(estilo) ?? Infinity);
}

/** Tipo do treino com a seta de quem abre o detalhe. */
export function TituloComSeta({ titulo, seta = true }: { titulo: string; seta?: boolean }) {
  return (
    <View style={estilos.titulo}>
      <Texto estilo="tipo" style={estilos.textoDoTitulo}>
        {titulo}
      </Texto>
      {seta && <Icone nome="avancar" tamanho={medidas.lista.seta} cor="textoSecundario" />}
    </View>
  );
}

/** Um bloco do treino: o que fazer e, à direita, o pace ou a intensidade. */
export function LinhaDeBloco({
  nome,
  valor,
  rotuloDeAcessibilidade,
}: {
  nome: string;
  valor?: string | undefined;
  rotuloDeAcessibilidade?: string;
}) {
  const { grande } = useEscalaDaLetra();
  return (
    <View
      accessible
      accessibilityLabel={rotuloDeAcessibilidade ?? [nome, valor].filter(Boolean).join(', ')}
      style={grande ? estilos.blocoEmpilhado : estilos.bloco}
    >
      <Texto style={grande ? undefined : { flex: 1 }}>{nome}</Texto>
      {valor && <Texto estilo="valor">{valor}</Texto>}
    </View>
  );
}

const estilos = StyleSheet.create({
  medida: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: espaco[2],
    // Quando a duração desce, precisa passar da vírgula do número.
    rowGap: espaco[4],
  },
  medidaEmpilhada: { flexDirection: 'column', alignItems: 'flex-start' },
  numero: { flexDirection: 'row', alignItems: 'flex-end', gap: espaco[2] },
  titulo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  textoDoTitulo: { flexShrink: 1 },
  bloco: { flexDirection: 'row', gap: espaco[4], paddingVertical: 6 },
  blocoEmpilhado: { paddingVertical: 10 },
});
