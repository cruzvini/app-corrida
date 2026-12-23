// Barra de abas do Live Run: Plano, Hoje e Perfil (ADRs 0238 e 0244). O Hoje é um círculo com o
// dia do mês, no mesmo nível dos outros ícones.
import type { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { medidas, tipografia, useTheme } from '../tema';
import { Icone, type NomeDoIcone } from './Icone';
import { Texto } from './Texto';

type PropsDaBarra = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0] & {
  /** Dia do mês no círculo do Hoje. Vem de quem sabe que dia é e se refaz quando o dia vira. */
  diaDoMes: number;
};

type Aba = {
  readonly rotulo: string;
  readonly testID: string;
  /** Ícones parado e atual. O Hoje não tem: ele é o círculo com o número do dia. */
  readonly icones: { readonly parado: NomeDoIcone; readonly atual: NomeDoIcone } | null;
};

/** Rota do Hoje, a aba central. */
export const ROTA_DO_HOJE = 'index';

/** Abas por nome de rota. A ordem na barra é a ordem das telas no layout das abas. */
const abas: Readonly<Record<string, Aba>> = {
  plano: {
    rotulo: 'Plano',
    testID: 'aba-plano',
    icones: { parado: 'plano', atual: 'planoAtual' },
  },
  [ROTA_DO_HOJE]: { rotulo: 'Hoje', testID: 'aba-hoje', icones: null },
  perfil: {
    rotulo: 'Perfil',
    testID: 'aba-perfil',
    icones: { parado: 'perfil', atual: 'perfilAtual' },
  },
};

export function BarraDeAbas({ state, emitter, navigateToTab, diaDoMes }: PropsDaBarra) {
  const { cores } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const alturaTotal =
    medidas.barraDeAbas.altura + Math.max(bottom, medidas.barraDeAbas.respiroMinimo);

  // O rótulo entra um pouco no respiro de baixo; com letra grande, a barra cresce em vez de cortar.
  const respiroInferior = alturaTotal - ALTURA_DO_CONTEUDO;

  const tocarNaAba = (indice: number) => {
    const rota = state.routes[indice];
    if (!rota) return;
    // Mesmo protocolo da barra padrão do Expo Router: avisa o tabPress e só navega se
    // ninguém cancelou e a aba ainda não está aberta.
    const evento = emitter.emit({ type: 'tabPress', target: rota.key, canPreventDefault: true });
    if (state.index !== indice && !evento.defaultPrevented) {
      navigateToTab(rota.key);
    }
  };

  return (
    <View
      accessibilityRole="tablist"
      style={[
        estilos.barra,
        { backgroundColor: cores.fundo, borderTopColor: cores.linha, minHeight: alturaTotal },
      ]}
    >
      {state.routes.map((rota, indice) => {
        const aba = abas[rota.name];
        if (!aba) return null;
        const atual = state.index === indice;
        const cor = atual ? 'traco' : 'textoSecundario';

        return (
          <Pressable
            key={rota.key}
            testID={aba.testID}
            accessibilityRole="tab"
            accessibilityLabel={aba.icones ? aba.rotulo : `${aba.rotulo}, dia ${diaDoMes}`}
            aria-selected={atual}
            onPress={() => tocarNaAba(indice)}
            style={[estilos.aba, { paddingBottom: respiroInferior }]}
          >
            {aba.icones ? (
              <View style={estilos.figura}>
                <Icone
                  nome={atual ? aba.icones.atual : aba.icones.parado}
                  tamanho={medidas.barraDeAbas.icone}
                  cor={cor}
                  fixo
                />
              </View>
            ) : (
              <View
                style={[
                  estilos.figura,
                  estilos.circulo,
                  { borderColor: cores[atual ? 'cor' : 'textoSecundario'] },
                  atual && { backgroundColor: cores.cor },
                ]}
              >
                <Texto estilo="abaDia" cor={atual ? 'sobreCor' : 'textoSecundario'}>
                  {diaDoMes}
                </Texto>
              </View>
            )}
            <Texto estilo="aba" cor={cor}>
              {aba.rotulo}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

const { barraDeAbas } = medidas;

const ALTURA_DO_CONTEUDO =
  barraDeAbas.topo + barraDeAbas.circulo + barraDeAbas.vao + tipografia.aba.lineHeight;

const estilos = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: barraDeAbas.recuo,
  },
  // A aba vai até o fim da barra, com a área segura: alvo maior sem mudar o desenho.
  aba: { flex: 1, alignItems: 'center', gap: barraDeAbas.vao, paddingTop: barraDeAbas.topo },
  figura: {
    width: barraDeAbas.circulo,
    height: barraDeAbas.circulo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circulo: {
    borderRadius: barraDeAbas.circulo / 2,
    borderWidth: barraDeAbas.bordaDoCirculo,
  },
});
