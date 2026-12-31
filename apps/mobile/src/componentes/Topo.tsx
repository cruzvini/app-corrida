// O topo das telas com treino: um bloco escuro de borda a borda, da barra de status ao fim da linha
// do treino, igual nos dois temas (ADR 0251). O que está dentro já sai nas cores que valem sobre ele.
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode, Ref } from 'react';
import { StyleSheet, View } from 'react-native';

import { espaco, useTheme } from '../tema';
import type { AlvoDeFoco } from './acessibilidade';
import { ContextoDaSuperficie } from './superficie';
import { Texto } from './Texto';

export function Topo({
  children,
  /** Respiro embaixo, quando o topo não termina na linha do treino: 18 no Plano. */
  respiro = 0,
  ref,
  testID,
}: {
  children: ReactNode;
  respiro?: number;
  ref?: Ref<AlvoDeFoco>;
  testID?: string;
}) {
  const { cores } = useTheme();
  return (
    <View ref={ref} testID={testID} style={{ backgroundColor: cores.topo, paddingBottom: respiro }}>
      <ContextoDaSuperficie value="topo">{children}</ContextoDaSuperficie>
    </View>
  );
}

/**
 * Barra de status clara, só com a tela em foco: as abas continuam montadas por baixo, e a última
 * barra montada é a que vale para o app inteiro.
 */
export function BarraDeStatusClara() {
  return useIsFocused() ? <StatusBar style="light" /> : null;
}

/** Quanto do topo existe acima da tela: é o que aparece ao puxar para baixo no iPhone. */
const ACIMA_DA_TELA = 1000;

export function TopoAcimaDaTela() {
  const { cores } = useTheme();
  return (
    <View
      testID="topo-acima-da-tela"
      style={[estilos.acimaDaTela, { backgroundColor: cores.topo }]}
    />
  );
}

/** A data e a semana do plano na mesma linha. Se não couberem, a semana desce. */
export function DataESemana({ data, semana }: { data: string; semana?: string | undefined }) {
  return (
    <View style={estilos.dataESemana}>
      <Texto estilo="textoForte" cabecalho>
        {data}
      </Texto>
      {semana && (
        <Texto estilo="apoio" cor="textoSecundario">
          {semana}
        </Texto>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  acimaDaTela: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: -ACIMA_DA_TELA,
    height: ACIMA_DA_TELA,
  },
  dataESemana: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: espaco[3],
  },
});
