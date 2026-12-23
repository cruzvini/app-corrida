// Um bloco do treino em texto. No Hoje, uma linha: o que é e, à direita, o que segurar. No detalhe,
// duas: o pace em cima, e o esforço e a zona embaixo (ADRs 0250 e 0253).
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { medidas, useEscalaDaLetra } from '../tema';
import { Texto } from './Texto';

type PropsDoHoje = {
  /** "Aquecimento 1 km", "3 × 800 m". */
  nome: string;
  /** O que segurar, à direita. */
  valor?: string | undefined;
  /**
   * - `pace`: "6:45 a 7:35/km", o que se procura na rua.
   * - `palavra`: "Dá para conversar", quando não há pace.
   * - `apagado`: "Bem leve", onde não há ritmo a segurar.
   */
  tipoDoValor?: 'pace' | 'palavra' | 'apagado';
  /** "zona 2", depois do valor e mais clara que ele. A vírgula é daqui. */
  zona?: string | undefined;
  /** Segunda linha das repetições: "Forte, com trote de 250 m entre elas". */
  apoio?: string | undefined;
  rotuloDeAcessibilidade?: string;
};

const ESPACO_INSEPARAVEL = '\u00A0';

const LETRA_DO_VALOR = {
  pace: { estilo: 'valor', cor: 'texto' },
  palavra: { estilo: 'texto', cor: 'texto' },
  apagado: { estilo: 'texto', cor: 'textoSecundario' },
} as const;

export function LinhaDeBloco({
  nome,
  valor,
  tipoDoValor = 'pace',
  zona,
  apoio,
  rotuloDeAcessibilidade,
}: PropsDoHoje) {
  const { grande } = useEscalaDaLetra();
  const { estilo, cor } = LETRA_DO_VALOR[tipoDoValor];
  return (
    <View
      accessible
      accessibilityLabel={
        rotuloDeAcessibilidade ?? [nome, apoio, valor, zona].filter(Boolean).join(', ')
      }
      style={estilos.noHoje}
    >
      <PrimeiraLinha nome={<Texto>{nome}</Texto>} grande={grande}>
        {valor && (
          <Texto estilo={estilo} cor={cor}>
            {valor}
            {zona && (
              <Texto estilo="apoio" cor="textoSecundario">
                {`, ${zona.replace(' ', ESPACO_INSEPARAVEL)}`}
              </Texto>
            )}
          </Texto>
        )}
      </PrimeiraLinha>
      {apoio && (
        <Texto estilo="apoio" cor="textoSecundario">
          {apoio}
        </Texto>
      )}
    </View>
  );
}

type PropsDoDetalhe = {
  nome: string;
  pace?: string | undefined;
  /** O esforço e a zona: "Dá para conversar, zona 2". */
  apoio?: string | undefined;
  rotuloDeAcessibilidade?: string;
};

export function BlocoNoDetalhe({ nome, pace, apoio, rotuloDeAcessibilidade }: PropsDoDetalhe) {
  const { grande } = useEscalaDaLetra();
  return (
    <View
      accessible
      accessibilityLabel={rotuloDeAcessibilidade ?? [nome, apoio, pace].filter(Boolean).join(', ')}
      style={estilos.noDetalhe}
    >
      <PrimeiraLinha nome={<Texto estilo="textoForte">{nome}</Texto>} grande={grande}>
        {pace && <Texto estilo="valor">{pace}</Texto>}
      </PrimeiraLinha>
      {apoio && (
        <Texto estilo="apoio" cor="textoSecundario">
          {apoio}
        </Texto>
      )}
    </View>
  );
}

/** O nome e, à direita, o valor. Com a letra a partir de 130%, um sobre o outro. */
function PrimeiraLinha({
  nome,
  grande,
  children,
}: {
  nome: ReactNode;
  grande: boolean;
  children: ReactNode;
}) {
  if (grande) {
    return (
      <>
        {nome}
        {children}
      </>
    );
  }
  return (
    <View style={estilos.linha}>
      <View style={estilos.nome}>{nome}</View>
      {children}
    </View>
  );
}

const estilos = StyleSheet.create({
  noHoje: { paddingVertical: medidas.bloco.respiroNoHoje },
  noDetalhe: { paddingVertical: medidas.bloco.respiroNoDetalhe },
  linha: { flexDirection: 'row', gap: medidas.bloco.vao },
  nome: { flex: 1 },
});
