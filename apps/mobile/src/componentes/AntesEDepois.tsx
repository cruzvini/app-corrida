// O que muda no plano, um dia por linha: o antes riscado e o depois embaixo, com seta e silhueta
// (ADRs 0145 e 0244). É o mesmo componente na folha, no registro e em "Mudar o plano".
import { StyleSheet, View } from 'react-native';

import { espaco, margemDaTela, medidas, useEscalaDaLetra } from '../tema';
import { ColunaDoDia } from './ColunaDoDia';
import { Icone } from './Icone';
import { escalaDasFiguras, Silhueta, type Escala } from './linha/Silhueta';
import { ListaComDivisorias } from './ListaComDivisorias';
import { Texto } from './Texto';
import type { Corrida } from './tipos';

export type LadoDaMudanca = {
  /** "Leve 5 km e inferiores", "Descanso". */
  readonly texto: string;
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
  const figuras = dias.flatMap(({ antes, depois }) =>
    [antes.corrida, depois?.corrida].map((corrida) =>
      corrida ? ({ tipo: 'corrida', corrida, situacao: 'previsto' } as const) : null,
    ),
  );
  const escala = escalaDasFiguras(figuras, medidas.silhueta.noAntesEDepois);
  return (
    <ListaComDivisorias testID="antes-e-depois">
      {dias.map((dia) => (
        <LinhaDoDia key={dia.chave} {...dia} escala={escala} />
      ))}
    </ListaComDivisorias>
  );
}

/** A seta fica no meio da primeira linha do texto, mesmo quando ele quebra. */
const RESPIRO_DA_SETA = 4;

function LinhaDoDia({
  dia,
  numero,
  antes,
  depois,
  rotuloDeAcessibilidade,
  escala,
}: DiaMudado & { escala: Escala }) {
  const { doIcone } = useEscalaDaLetra();
  return (
    <View style={estilos.linha} accessible accessibilityLabel={rotuloDeAcessibilidade}>
      <ColunaDoDia dia={{ nome: dia, numero }} apagado={!depois} />
      {depois ? (
        <View style={estilos.lados}>
          <View style={estilos.lado}>
            <Texto estilo="apoio" cor="textoSecundario" style={estilos.riscado}>
              {antes.texto}
            </Texto>
            <SilhuetaDoLado corrida={antes.corrida} situacao="naoFeito" escala={escala} />
          </View>
          <View style={estilos.lado}>
            <View style={estilos.depois}>
              <View style={{ paddingTop: RESPIRO_DA_SETA * doIcone }}>
                <Icone nome="depois" tamanho={medidas.lista.marca} cor="traco" />
              </View>
              <Texto estilo="textoForte" style={estilos.textoDoDepois}>
                {depois.texto}
              </Texto>
            </View>
            <SilhuetaDoLado corrida={depois.corrida} situacao="previsto" escala={escala} />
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

function SilhuetaDoLado({
  corrida,
  ...props
}: {
  corrida: Corrida | null | undefined;
  situacao: 'naoFeito' | 'previsto';
  escala: Escala;
}) {
  // Com a letra a partir de 160%, o nome usa a largura toda.
  const { muitoGrande } = useEscalaDaLetra();
  return corrida && !muitoGrande ? <Silhueta corrida={corrida} justa {...props} /> : null;
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    gap: medidas.lista.vao,
    paddingVertical: espaco[3],
    paddingHorizontal: margemDaTela,
  },
  lados: { flex: 1, gap: 6 },
  lado: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: medidas.lista.vao,
    minHeight: medidas.silhueta.noAntesEDepois.altura,
  },
  riscado: { textDecorationLine: 'line-through', flexShrink: 1 },
  depois: { flexDirection: 'row', gap: 6, flexShrink: 1 },
  textoDoDepois: { flexShrink: 1 },
  semMudanca: { flex: 1, alignSelf: 'center' },
});
