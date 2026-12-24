// Um dia da faixa (ADR 0269), em quatro linhas: a data, o destaque, o nome e o segundo treino. As
// quatro existem em todo dia, com ou sem conteúdo, e por isso ficam alinhadas em qualquer semana.
// Hoje é a coluna na cor do topo.
import { memo, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LetraFixa, medidas, raio, useEscalaDaLetra, useTheme } from '../../tema';
import { FORA_DO_LEITOR } from '../acessibilidade';
import { Icone, MarcaDaSituacao } from '../Icone';
import { MedidaEmLinha } from '../Medida';
import { ContextoDaSuperficie } from '../superficie';
import { aumentoMaximoDo, Texto } from '../Texto';
import type { DestaqueDoDia, DiaDaFaixa, NomeNaFaixa, SegundoTreino } from '../tipos';

const { faixa } = medidas;

const LETRA_DO_NOME = {
  corrida: { estilo: 'legenda', cor: 'texto' },
  puxada: { estilo: 'legendaForte', cor: 'texto' },
  apoio: { estilo: 'legendaEstreita', cor: 'textoSecundario' },
} as const satisfies Record<NomeNaFaixa['tom'], object>;

type Props = DiaDaFaixa & {
  largura: number;
  /** De uma semana sem os dias: só a data, apagada e sem toque. */
  semDetalhe?: boolean;
  /** Fora da parada atual, ou dito de outro jeito: o leitor de tela pula. */
  foraDoLeitor?: boolean;
};

export const ColunaDaFaixa = memo(function ColunaDaFaixa({
  chave,
  hoje = false,
  rotuloDeAcessibilidade,
  aoTocar,
  largura,
  semDetalhe = false,
  foraDoLeitor = false,
  ...dia
}: Props) {
  const { cores, esquema } = useTheme();
  const { grande } = useEscalaDaLetra();
  const tocavel = aoTocar !== undefined && !semDetalhe;
  return (
    <Pressable
      testID={`dia-${chave}`}
      accessible={!foraDoLeitor}
      accessibilityLabel={rotuloDeAcessibilidade}
      {...(tocavel ? ({ accessibilityRole: 'button' } as const) : null)}
      {...(foraDoLeitor ? { ...FORA_DO_LEITOR, focusable: false } : null)}
      disabled={!tocavel}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.dia,
        { width: largura },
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
        {/* Sete colunas na largura da tela não têm para onde crescer: só crescem quando a semana
            rola por dentro (DS-57). */}
        <LetraFixa value={!grande}>
          <Linhas {...dia} hoje={hoje} semDetalhe={semDetalhe} />
        </LetraFixa>
      </ContextoDaSuperficie>
    </Pressable>
  );
});

type PropsDasLinhas = Pick<DiaDaFaixa, 'dia' | 'numero' | 'destaque' | 'nome' | 'segundo'> & {
  hoje: boolean;
  semDetalhe: boolean;
};

function Linhas({ dia, numero, destaque, nome, segundo, hoje, semDetalhe }: PropsDasLinhas) {
  const { escala, doIcone } = useEscalaDaLetra();
  const daDistancia = Math.min(escala, aumentoMaximoDo('medidaDaFaixa') ?? escala);
  const doTexto = faixa.alturaDaLinha * escala;
  return (
    <>
      <View testID="linha-data" style={[estilos.data, { height: doTexto }]}>
        {hoje ? (
          <Texto estilo="legendaForte" numberOfLines={1}>
            {dia}
          </Texto>
        ) : (
          <Texto estilo="legenda" cor="textoSecundario" numberOfLines={1}>
            {`${dia} `}
            <Texto estilo="legendaForte" cor={semDetalhe ? 'textoSecundario' : 'texto'}>
              {numero}
            </Texto>
          </Texto>
        )}
      </View>
      {!semDetalhe && (
        <>
          <View
            testID="linha-destaque"
            style={[estilos.destaque, { height: faixa.alturaDoDestaque * daDistancia }]}
          >
            {destaque && <Destaque destaque={destaque} />}
          </View>
          <View testID="linha-nome" style={[estilos.nome, { height: doTexto }]}>
            {nome && <Nome tom={nome.tom}>{nome.texto}</Nome>}
          </View>
          <View
            testID="linha-segundo"
            // A maior das duas alturas: com ícone, com texto ou vazia, a coluna é a mesma.
            style={[
              estilos.segundo,
              { height: Math.max(faixa.iconeDoSegundo * doIcone, doTexto) },
              nome?.continuacao !== undefined && estilos.continuacao,
            ]}
          >
            {nome?.continuacao !== undefined ? (
              <Nome tom={nome.tom}>{nome.continuacao}</Nome>
            ) : (
              segundo && <Segundo {...segundo} />
            )}
          </View>
        </>
      )}
    </>
  );
}

/** Como foi, ou o que vem: nunca os dois (RN-94). */
function Destaque({ destaque }: { destaque: DestaqueDoDia }) {
  if ('medida' in destaque) {
    const { numero, unidade } = destaque.medida;
    // "min" é a exceção, e por isso fica. "km" não aparece com letra nenhuma.
    return <MedidaEmLinha naFaixa numero={numero} unidade={unidade === 'km' ? '' : unidade} />;
  }
  return (
    <View testID="desenho-do-destaque" style={estilos.desenho}>
      {'marca' in destaque ? (
        <MarcaDaSituacao forte situacao={destaque.marca} tamanho={faixa.sinal} />
      ) : (
        <Icone nome={destaque.atividade} tamanho={faixa.icone} peso="bold" cor="textoSecundario" />
      )}
    </View>
  );
}

/** O desenho vem sempre junto: um sinal pequeno sozinho pareceria do treino principal (UX-73). */
function Segundo({ desenho, marca }: SegundoTreino) {
  return (
    <>
      <Icone nome={desenho} tamanho={faixa.iconeDoSegundo} peso="bold" cor="textoSecundario" />
      {marca && <MarcaDaSituacao forte situacao={marca} tamanho={faixa.marca} />}
    </>
  );
}

function Nome({ tom, children }: { tom: NomeNaFaixa['tom']; children: ReactNode }) {
  return (
    <Texto {...LETRA_DO_NOME[tom]} numberOfLines={1}>
      {children}
    </Texto>
  );
}

/** Numa letra mais larga, o texto encosta no vizinho em vez de virar "…". */
const PASSA_DA_COLUNA = { marginHorizontal: -6 } as const;

const estilos = StyleSheet.create({
  dia: {
    alignItems: 'center',
    paddingVertical: faixa.respiro,
    borderRadius: raio.controle,
  },
  borda: {
    ...StyleSheet.absoluteFill,
    borderRadius: raio.controle,
    borderWidth: faixa.bordaDeHoje,
  },
  data: { ...PASSA_DA_COLUNA, marginBottom: faixa.abaixoDaData },
  // O ícone cresce um pouco mais que a distância, e passa da altura sem empurrar o nome.
  destaque: { justifyContent: 'center' },
  desenho: { top: faixa.descidaDoDesenho },
  nome: { ...PASSA_DA_COLUNA, marginTop: faixa.acimaDoNome },
  segundo: {
    ...PASSA_DA_COLUNA,
    marginTop: faixa.acimaDoSegundo,
    flexDirection: 'row',
    alignItems: 'center',
    gap: faixa.entreIconeEMarca,
  },
  // Sobe o vão: as duas palavras ficam a uma linha uma da outra, como um texto só (DS-52).
  continuacao: { alignItems: 'flex-start', top: -faixa.acimaDoSegundo },
});
