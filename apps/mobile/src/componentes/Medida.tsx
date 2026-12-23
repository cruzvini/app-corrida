// O número que domina a tela, a medida curta das listas e o título com seta (ADRs 0242 e 0252).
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
import { useCor } from './superficie';
import { aumentoMaximoDo, Texto } from './Texto';
import type { MedidaCurta } from './tipos';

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

/**
 * O nome da outra atividade no lugar da medida, com a seta depois da última palavra, e "Hoje não tem
 * corrida." embaixo (ADR 0265).
 */
export function NomeDaAtividade({
  nome,
  seta = true,
  apoio,
}: {
  nome: string;
  seta?: boolean;
  apoio?: string | undefined;
}) {
  const palavras = nome.split(' ');
  const ultima = palavras.pop();
  return (
    <View style={estilos.daAtividade}>
      <View style={estilos.palavras}>
        {palavras.map((palavra, i) => (
          <Texto key={i} estilo="grandeCompacto">
            {palavra}
          </Texto>
        ))}
        {/* A seta não vai sozinha para a linha de baixo. */}
        <View style={estilos.comSeta}>
          <Texto estilo="grandeCompacto" style={estilos.textoDoTitulo}>
            {ultima}
          </Texto>
          {seta && (
            <Icone nome="avancar" tamanho={medidas.nomeDaAtividade.seta} cor="textoSecundario" />
          )}
        </View>
      </View>
      {apoio && <Texto cor="textoSecundario">{apoio}</Texto>}
    </View>
  );
}

type PropsDaCurta = MedidaCurta & {
  /** `naFaixa` tem a letra e o vão da faixa de sete dias; sem ele, os da linha do Plano. */
  naFaixa?: boolean;
  /** Treino não feito, na faixa: o número riscado e apagado. */
  riscada?: boolean;
};

/** Número grande com a unidade pequena na mesma base: "7 km". */
export function MedidaEmLinha({ numero, unidade, naFaixa = false, riscada = false }: PropsDaCurta) {
  const { escala } = useEscalaDaLetra();
  const letra = naFaixa ? 'medidaDaFaixa' : 'secao';
  const letraDaUnidade = naFaixa ? 'unidadeDaFaixa' : 'legenda';
  const doNumero = (
    <Texto estilo={letra} cor={riscada ? 'textoSecundario' : 'texto'} numberOfLines={1}>
      {numero}
    </Texto>
  );
  return (
    <View
      style={[
        estilos.curta,
        { gap: naFaixa ? 2 : espaco[1], paddingBottom: sobraAbaixoDaBase(letra, escala) },
      ]}
    >
      <NaBase estilo={letra}>
        {riscada ? <Riscado testID="risco-na-medida">{doNumero}</Riscado> : doNumero}
      </NaBase>
      {unidade !== '' && (
        <NaBase estilo={letraDaUnidade}>
          <Texto estilo={letraDaUnidade} cor="textoSecundario" numberOfLines={1}>
            {unidade}
          </Texto>
        </NaBase>
      )}
    </View>
  );
}

/** Um traço de 2 no meio da letra: o `line-through` do iPhone não deixa escolher a grossura. */
export function Riscado({ children, testID }: { children: ReactNode; testID?: string }) {
  const cor = useCor('textoSecundario');
  return (
    <View>
      {children}
      <View testID={testID} style={[estilos.risco, { backgroundColor: cor }]} />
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
  daAtividade: { marginTop: medidas.nomeDaAtividade.acima, gap: espaco[1] },
  palavras: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: medidas.nomeDaAtividade.entrePalavras,
  },
  comSeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.nomeDaAtividade.vaoDaSeta,
    maxWidth: '100%',
  },
  curta: { flexDirection: 'row', alignItems: 'flex-end' },
  risco: { position: 'absolute', left: -1, right: -1, top: '50%', height: 2 },
});
