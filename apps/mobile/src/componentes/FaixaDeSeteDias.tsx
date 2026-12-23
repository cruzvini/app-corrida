// Três dias antes, hoje e três depois, só com texto (ADR 0252): a distância, o nome curto e a marca
// da situação. Hoje é a coluna na cor do topo.
import { useRef, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { medidas, raio, useEscalaDaLetra, useTheme } from '../tema';
import { MarcaDaSituacao } from './Icone';
import { MedidaEmLinha } from './Medida';
import { ContextoDaSuperficie } from './superficie';
import { aumentoMaximoDo, Texto } from './Texto';
import type { DiaDaFaixa, MedidaCurta, NomeNaFaixa } from './tipos';

const { faixa } = medidas;

export function FaixaDeSeteDias({ dias }: { dias: readonly DiaDaFaixa[] }) {
  const { grande, escala } = useEscalaDaLetra();
  const doisNomes = dias.some(({ nomes }) => nomes.length > 1);
  const colunas = dias.map((dia) => <Dia key={dia.chave} {...dia} comSegundaLinha={doisNomes} />);
  if (!grande) {
    return (
      <View testID="faixa" style={estilos.faixa}>
        {colunas}
      </View>
    );
  }
  return (
    <FaixaQueRola
      indiceDeHoje={dias.findIndex((dia) => dia.hoje)}
      coluna={Math.max(faixa.colunaGrande, faixa.colunaPorEscala * escala)}
    >
      {colunas}
    </FaixaQueRola>
  );
}

/** Com a letra do sistema a partir de 130%, a faixa rola de lado e abre com hoje no centro. */
function FaixaQueRola({
  indiceDeHoje,
  coluna,
  children,
}: {
  indiceDeHoje: number;
  coluna: number;
  children: readonly ReactNode[];
}) {
  const { width } = useWindowDimensions();
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const centro = Math.max(0, faixa.margem + coluna * (Math.max(indiceDeHoje, 0) + 0.5) - width / 2);
  return (
    <ScrollView
      ref={rolagem}
      testID="faixa"
      horizontal
      showsHorizontalScrollIndicator={false}
      onContentSizeChange={() => rolagem.current?.scrollTo({ x: centro, animated: false })}
      contentContainerStyle={estilos.faixa}
    >
      {children.map((umaColuna, i) => (
        <View key={i} style={{ width: coluna }}>
          {umaColuna}
        </View>
      ))}
    </ScrollView>
  );
}

const COR_DO_NOME = {
  corrida: 'texto',
  puxada: 'texto',
  apoio: 'textoSecundario',
} as const satisfies Record<NomeNaFaixa['tom'], string>;

function Dia({
  chave,
  dia,
  numero,
  hoje = false,
  medida,
  nomes,
  marca,
  rotuloDeAcessibilidade,
  aoTocar,
  comSegundaLinha,
}: DiaDaFaixa & { comSegundaLinha: boolean }) {
  const { cores, esquema } = useTheme();
  const { grande, escala, doIcone } = useEscalaDaLetra();
  const alturaDaMedida =
    faixa.alturaDaMedida * Math.min(escala, aumentoMaximoDo('medidaDaFaixa') ?? escala);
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
        pressed && !hoje && { backgroundColor: cores.superficie },
        hoje && { backgroundColor: cores.topo },
        hoje && pressed && { opacity: 0.7 },
      ]}
    >
      {/* No escuro, o topo quase não se separa do chão: a borda é que mostra a coluna. */}
      {hoje && esquema === 'escuro' && (
        <View testID="borda-de-hoje" style={[estilos.borda, { borderColor: cores.contorno }]} />
      )}
      <ContextoDaSuperficie value={hoje ? 'topo' : 'fundo'}>
        <Texto estilo={hoje ? 'legendaForte' : 'legenda'} cor={hoje ? 'texto' : 'textoSecundario'}>
          {dia}
        </Texto>
        <View style={estilos.numero}>
          <Texto estilo="valor">{numero}</Texto>
        </View>
        <View style={[estilos.medida, { minHeight: alturaDaMedida }]}>
          {medida && (
            <MedidaEmLinha
              naFaixa
              riscada={marca === 'naoFeito'}
              numero={medida.numero}
              unidade={grande || cabeAUnidade(medida) ? medida.unidade : ''}
            />
          )}
        </View>
        <View style={estilos.primeiroNome}>
          <Nome nome={nomes[0]} />
        </View>
        {comSegundaLinha && <Nome nome={nomes[1]} />}
        <View style={[estilos.marca, { minHeight: faixa.marca * doIcone }]}>
          {marca && <MarcaDaSituacao situacao={marca} tamanho={faixa.marca} />}
        </View>
      </ContextoDaSuperficie>
    </Pressable>
  );
}

/** Dezena com decimal ("12,5") enche a coluna sozinha. "min" aparece sempre. */
function cabeAUnidade({ numero, unidade }: MedidaCurta): boolean {
  return unidade !== 'km' || !/^\d{2,},/.test(numero);
}

/** Segura a altura da linha, para as marcas dos sete dias ficarem alinhadas. */
const LINHA_VAZIA = '\u00A0';

function Nome({ nome }: { nome: NomeNaFaixa | undefined }) {
  const estilo =
    nome?.tom === 'puxada' ? 'legendaForte' : nome?.estreito ? 'legendaEstreita' : 'legenda';
  return (
    <View style={estilos.nome}>
      <Texto estilo={estilo} cor={COR_DO_NOME[nome?.tom ?? 'apoio']} numberOfLines={1}>
        {nome?.texto ?? LINHA_VAZIA}
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  faixa: { flexDirection: 'row', paddingHorizontal: faixa.margem },
  dia: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: faixa.respiro,
    borderRadius: raio.controle,
  },
  borda: {
    ...StyleSheet.absoluteFill,
    borderRadius: raio.controle,
    borderWidth: faixa.bordaDeHoje,
  },
  // O algarismo não tem perna: o último ponto da linha é vazio.
  numero: { marginBottom: faixa.vao - 1 },
  medida: { justifyContent: 'flex-end' },
  // Passa um pouco da coluna: numa letra mais larga, o nome encosta no vizinho em vez de virar "…".
  nome: { marginHorizontal: -6 },
  primeiroNome: { marginTop: faixa.acimaDoNome },
  marca: { marginTop: faixa.acimaDaMarca },
});
