// O que muda no plano, um dia por linha: o antes riscado e o depois embaixo, com seta
// (ADRs 0145, 0244 e 0252). É o mesmo componente na folha, no registro e em "Mudar o plano".
import { StyleSheet, View } from 'react-native';

import { espaco, margemDaTela, medidas, useEscalaDaLetra } from '../tema';
import { ColunaDoDia } from './ColunaDoDia';
import { Icone } from './Icone';
import { ListaComDivisorias } from './ListaComDivisorias';
import { Texto } from './Texto';
import type { Corrida } from './tipos';

export type LadoDaMudanca = {
  /** "Leve 5 km e inferiores", "Descanso". */
  readonly texto: string;
  /** Não é mais desenhada (ADR 0252). Sai quando o estado deixar de mandar. */
  readonly corrida?: Corrida | null;
};

export type DiaMudado = {
  readonly chave: string;
  readonly dia: string;
  readonly numero: number;
  readonly antes: LadoDaMudanca;
  /** Sem depois, o dia não muda: uma linha só. */
  readonly depois?: LadoDaMudanca | null;
  /** "Quarta, 6 de janeiro. Antes: limiar, 8 quilômetros. Depois: descanso". */
  readonly rotuloDeAcessibilidade: string;
};

export function AntesEDepois({ dias }: { dias: readonly DiaMudado[] }) {
  return (
    <ListaComDivisorias testID="antes-e-depois">
      {dias.map((dia) => (
        <LinhaDoDia key={dia.chave} {...dia} />
      ))}
    </ListaComDivisorias>
  );
}

/** A seta fica no meio da primeira linha do texto, mesmo quando ele quebra. */
const RESPIRO_DA_SETA = 4;

function LinhaDoDia({ dia, numero, antes, depois, rotuloDeAcessibilidade }: DiaMudado) {
  const { doIcone } = useEscalaDaLetra();
  return (
    <View style={estilos.linha} accessible accessibilityLabel={rotuloDeAcessibilidade}>
      <ColunaDoDia dia={{ nome: dia, numero }} apagado={!depois} />
      {depois ? (
        <View style={estilos.lados}>
          <Texto estilo="apoio" cor="textoSecundario" style={estilos.riscado}>
            {antes.texto}
          </Texto>
          <View style={estilos.depois}>
            <View style={{ paddingTop: RESPIRO_DA_SETA * doIcone }}>
              <Icone nome="depois" tamanho={medidas.lista.marca} cor="textoSecundario" />
            </View>
            <Texto estilo="textoForte" style={estilos.textoDoDepois}>
              {depois.texto}
            </Texto>
          </View>
        </View>
      ) : (
        <Texto cor="textoSecundario" style={estilos.semMudanca}>
          {antes.texto}
        </Texto>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    gap: medidas.lista.vao,
    paddingVertical: espaco[3],
    paddingHorizontal: margemDaTela,
  },
  lados: { flex: 1, gap: espaco[1] },
  riscado: { textDecorationLine: 'line-through' },
  depois: { flexDirection: 'row', gap: 6 },
  textoDoDepois: { flexShrink: 1 },
  semMudanca: { flex: 1, alignSelf: 'center' },
});
