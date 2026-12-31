// O número que domina a tela, a medida curta das listas e o título com seta (ADRs 0242 e 0252).
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { espaco, medidas, useEscalaDaLetra, type NomeDoEstilo } from '../tema';
import { FORA_DO_LEITOR } from './acessibilidade';
import { Icone } from './Icone';
import { LinhaComVaga, useRefDoNome } from './situacao/ComSituacao';
import { sobraAbaixoDaBase, Texto } from './Texto';
import type { MedidaCurta } from './tipos';

type Props = {
  numero: string;
  unidade: string;
  /** Duração estimada, na base do número. Se não couber, desce para baixo dele. */
  apoio?: string | undefined;
  /** Depois da resposta, a estimativa some, e o espaço dela fica: a linha do treino não sobe. */
  soOEspacoDoApoio?: boolean;
};

export function Medida({ numero, unidade, apoio, soOEspacoDoApoio = false }: Props) {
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
      <LinhaComVaga vaga="medida" ateABase={0} style={estilos.numero}>
        <NaBase estilo="heroi">
          <Texto estilo="heroi">{numero}</Texto>
        </NaBase>
        <NaBase estilo="heroiUnidade">
          <Texto estilo="heroiUnidade">{unidade}</Texto>
        </NaBase>
      </LinhaComVaga>
      {apoio && (
        <LinhaComVaga
          vaga="duracao"
          ateABase={sobraAbaixoDaBase('apoio', escala)}
          style={{ marginBottom: -sobraAbaixoDaBase('apoio', escala) }}
        >
          <View {...(soOEspacoDoApoio ? { ...FORA_DO_LEITOR, style: estilos.soOEspaco } : null)}>
            <Texto estilo="apoio" cor="textoSecundario">
              {apoio}
            </Texto>
          </View>
        </LinhaComVaga>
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

/** Tipo do treino com a seta de quem abre o detalhe. */
export function TituloComSeta({ titulo, seta = true }: { titulo: string; seta?: boolean }) {
  const { escala } = useEscalaDaLetra();
  const refDoNome = useRefDoNome();
  return (
    <LinhaComVaga
      ref={refDoNome}
      vaga="nome"
      ateABase={sobraAbaixoDaBase('tipo', escala)}
      comSeta={seta}
      style={estilos.titulo}
    >
      <Texto estilo="tipo" style={estilos.textoDoTitulo}>
        {titulo}
      </Texto>
      {seta && <Icone nome="avancar" tamanho={medidas.lista.seta} cor="textoSecundario" />}
    </LinhaComVaga>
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
  const { escala } = useEscalaDaLetra();
  const refDoNome = useRefDoNome();
  const palavras = nome.split(' ');
  const ultima = palavras.pop();
  return (
    <View style={estilos.daAtividade}>
      <View ref={refDoNome} style={estilos.palavras}>
        {palavras.map((palavra, i) => (
          <Texto key={i} estilo="grandeCompacto">
            {palavra}
          </Texto>
        ))}
        {/* A seta não vai sozinha para a linha de baixo. */}
        <LinhaComVaga
          vaga="nome"
          ateABase={sobraAbaixoDaBase('grandeCompacto', escala)}
          comSeta={seta}
          style={estilos.comSeta}
        >
          <Texto estilo="grandeCompacto" style={estilos.textoDoTitulo}>
            {ultima}
          </Texto>
          {seta && (
            <Icone nome="avancar" tamanho={medidas.nomeDaAtividade.seta} cor="textoSecundario" />
          )}
        </LinhaComVaga>
      </View>
      {apoio && (
        <LinhaComVaga
          vaga="medida"
          ateABase={sobraAbaixoDaBase('texto', escala)}
          style={estilos.soOTexto}
        >
          <Texto cor="textoSecundario">{apoio}</Texto>
        </LinhaComVaga>
      )}
    </View>
  );
}

type PropsDaCurta = MedidaCurta & {
  /** `naFaixa` tem a letra e o vão da faixa de sete dias; sem ele, os da linha do Plano. */
  naFaixa?: boolean;
};

/** Número grande com a unidade pequena na mesma base: "7 km". */
export function MedidaEmLinha({ numero, unidade, naFaixa = false }: PropsDaCurta) {
  const { escala } = useEscalaDaLetra();
  const letra = naFaixa ? 'medidaDaFaixa' : 'secao';
  const letraDaUnidade = naFaixa ? 'legendaEstreita' : 'legenda';
  return (
    <View
      style={[
        estilos.curta,
        { gap: naFaixa ? 2 : espaco[1], paddingBottom: sobraAbaixoDaBase(letra, escala) },
      ]}
    >
      <NaBase estilo={letra}>
        <Texto estilo={letra} numberOfLines={1}>
          {numero}
        </Texto>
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
  soOTexto: { alignSelf: 'flex-start', maxWidth: '100%' },
  titulo: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    gap: 6,
  },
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
  soOEspaco: { opacity: 0 },
  curta: { flexDirection: 'row', alignItems: 'flex-end' },
});
