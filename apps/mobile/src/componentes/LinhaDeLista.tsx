// Linhas de lista: dia do Plano, opção de folha, semana, dado do Perfil e resposta do resumo.
import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { alvoDeToque, espaco, margemDaTela, medidas, useEscalaDaLetra, useTheme } from '../tema';
import { Link } from './Botao';
import { ColunaDoDia } from './ColunaDoDia';
import { Icone, MarcaDaSituacao } from './Icone';
import { MedidaEmLinha } from './Medida';
import { useCorDoControle } from './superficie';
import { Texto } from './Texto';
import type { Acao, Atividade, Marca, MedidaCurta } from './tipos';

type PropsDaLinha = {
  nome: string;
  /** `leve` é linha só de informação; `secao`, um título que abre e fecha. */
  peso?: 'forte' | 'leve' | 'secao';
  apoio?: string | undefined;
  /** `texto` quando o apoio corrige o nome: "Desfeita hoje às 9:10". */
  corDoApoio?: 'texto' | 'textoSecundario';
  /** Marca de situação antes do apoio: "Feito", "Não feito", "Sem resposta". */
  marca?: Marca | undefined;
  /** Coluna do dia. `null` deixa a coluna vazia, no segundo treino do mesmo dia. */
  dia?: { readonly nome: string; readonly numero: number } | null;
  /** À direita, em número grande: o nome não repete a medida (ADR 0252). */
  medida?: MedidaCurta | null | undefined;
  /** Ícone da outra atividade, no lugar da medida. Com letra a partir de 160%, sai. */
  atividade?: Atividade | undefined;
  seta?: 'avancar' | 'abrir' | 'recolher';
  /** Faixa de fundo de borda a borda. */
  hoje?: boolean;
  /**
   * Apagada e sem toque. Com `aoTocar`, é uma opção que não vale agora, com o motivo no apoio, e o
   * leitor de tela diz que está indisponível; sem ele, é só informação, como "Descanso".
   */
  inativa?: boolean;
  aoTocar?: () => void;
  altura?: number;
  rotuloDeAcessibilidade?: string;
  testID?: string;
};

const estiloDoPeso = { forte: 'textoForte', leve: 'texto', secao: 'secao' } as const;

export function LinhaDeLista({
  nome,
  peso = 'forte',
  apoio,
  corDoApoio = 'textoSecundario',
  marca,
  dia,
  medida,
  atividade,
  seta,
  hoje = false,
  inativa = false,
  aoTocar,
  altura = medidas.lista.altura,
  rotuloDeAcessibilidade,
  testID,
}: PropsDaLinha) {
  const { cores } = useTheme();
  const { grande, muitoGrande } = useEscalaDaLetra();
  const corDaPressao = useCorDoControle();
  const corDoNome = inativa ? 'textoSecundario' : 'texto';

  const conteudo = (
    <>
      {dia !== undefined && <ColunaDoDia dia={dia} hoje={hoje} apagado={inativa} />}
      <View style={estilos.textos}>
        <Texto estilo={inativa ? 'texto' : estiloDoPeso[peso]} cor={corDoNome}>
          {nome}
        </Texto>
        {apoio && (
          <View style={estilos.apoio}>
            {marca && <MarcaDaSituacao situacao={marca} tamanho={medidas.lista.marca} />}
            <Texto estilo="apoio" cor={corDoApoio} style={estilos.textoDoApoio}>
              {apoio}
            </Texto>
          </View>
        )}
      </View>
      {medida && <MedidaEmLinha {...medida} />}
      {atividade && !muitoGrande && (
        <Icone nome={atividade} tamanho={medidas.lista.icone} cor="textoSecundario" />
      )}
      {seta && !inativa && (
        <Icone
          nome={seta}
          tamanho={seta === 'avancar' ? medidas.lista.seta : medidas.lista.setaDeAbrir}
          cor="textoSecundario"
        />
      )}
    </>
  );

  const rotulo =
    rotuloDeAcessibilidade ??
    [dia?.nome, dia?.numero, nome, medida && `${medida.numero} ${medida.unidade}`, apoio]
      .filter(Boolean)
      .join(', ');
  const estilo = [
    estilos.linha,
    { minHeight: altura },
    // Com o nome em várias linhas, o dia acompanha a primeira.
    grande && dia !== undefined && estilos.noAlto,
    hoje && { backgroundColor: cores.superficie },
  ];

  if (aoTocar === undefined) {
    return (
      <View testID={testID} style={estilo} accessible accessibilityLabel={rotulo}>
        {conteudo}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      aria-disabled={inativa}
      {...(seta === 'abrir' || seta === 'recolher'
        ? { 'aria-expanded': seta === 'recolher' }
        : null)}
      disabled={inativa}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilo,
        pressed && (hoje ? { opacity: 0.7 } : { backgroundColor: cores[corDaPressao] }),
      ]}
    >
      {conteudo}
    </Pressable>
  );
}

type PropsComAcoes = {
  nome: string;
  leve?: boolean;
  /** Ícone da outra atividade do dia. */
  atividade?: Atividade;
  /** Abre o detalhe. Os botões ficam fora desta área. */
  aoTocar?: () => void;
  rotuloDeAcessibilidade?: string;
  /** Já respondida: a marca e a palavra. */
  resposta?: { readonly situacao: Marca; readonly texto: string } | null | undefined;
  /** Nos pendentes, a resposta fica embaixo do nome: ao lado, ele não caberia com "Desmarcar". */
  respostaEmbaixo?: boolean;
  /** Botões ou links à direita; com letra grande, embaixo do nome. */
  children?: ReactNode;
  testID?: string;
};

/** Treino com ação na própria linha: "Marcar" da outra atividade, "Fiz" e "Não fiz". */
export function LinhaComAcoes({
  nome,
  leve = false,
  atividade,
  aoTocar,
  rotuloDeAcessibilidade,
  resposta,
  respostaEmbaixo = false,
  children,
  testID,
}: PropsComAcoes) {
  const { grande } = useEscalaDaLetra();
  const situacao = resposta && (
    <View style={estilos.apoio}>
      <MarcaDaSituacao
        situacao={resposta.situacao}
        tamanho={respostaEmbaixo ? medidas.lista.marca : medidas.lista.marcaComAcao}
      />
      <Texto estilo="apoio" cor={respostaEmbaixo ? 'textoSecundario' : 'texto'}>
        {resposta.texto}
      </Texto>
    </View>
  );
  return (
    <View style={[estilos.comAcoes, grande && estilos.comAcoesEmpilhado]} testID={testID}>
      <Pressable
        accessible
        {...(aoTocar ? ({ accessibilityRole: 'button' } as const) : null)}
        accessibilityLabel={
          rotuloDeAcessibilidade ?? (resposta ? `${nome}, ${resposta.texto}` : nome)
        }
        disabled={!aoTocar}
        onPress={aoTocar}
        style={({ pressed }) => [
          estilos.nomeComAcoes,
          !grande && { flex: 1 },
          pressed && { opacity: 0.6 },
        ]}
      >
        {atividade && (
          <Icone nome={atividade} tamanho={medidas.lista.icone} cor="textoSecundario" />
        )}
        <View style={estilos.nomeEResposta}>
          <Texto
            estilo={leve ? 'texto' : 'textoForte'}
            // A altura da linha é a de antes da resposta.
            {...(respostaEmbaixo && resposta && !grande ? { numberOfLines: 1 } : null)}
          >
            {nome}
          </Texto>
          {respostaEmbaixo && <View style={estilos.embaixo}>{situacao}</View>}
        </View>
      </Pressable>
      <View style={estilos.acoes}>
        {!respostaEmbaixo && situacao}
        {Children.map(children, (acao) => (
          <View>{acao}</View>
        ))}
      </View>
    </View>
  );
}

type PropsDoDado = {
  rotulo: string;
  valor: string;
  /** "Editar", à direita do valor. O leitor de tela a encontra depois do dado. */
  acao?: Acao | undefined;
  testID?: string;
};

/** Dado do Perfil: rótulo de um lado e valor do outro; com letra grande, um sobre o outro. */
export function LinhaDeDado({ rotulo, valor, acao, testID }: PropsDoDado) {
  const { grande } = useEscalaDaLetra();
  return (
    <View testID={testID} style={grande ? estilos.dadoEmpilhado : estilos.dado}>
      <View
        accessible
        accessibilityLabel={`${rotulo}: ${valor}`}
        style={!grande && estilos.textosDoDado}
      >
        <Texto cor="textoSecundario">{rotulo}</Texto>
        <Texto
          estilo="textoForte"
          style={grande ? { textAlign: 'left' } : { flex: 1, textAlign: 'right' }}
        >
          {valor}
        </Texto>
      </View>
      {acao && (
        <View style={!grande && estilos.acaoDoDado}>
          <Link {...acao} {...(testID ? { testID: `${testID}-acao` } : null)} />
        </View>
      )}
    </View>
  );
}

type PropsDaResposta = {
  rotulo: string;
  valor: string;
  /** O objetivo, que é a maior coisa do resumo. */
  destaque?: boolean;
  aoEditar?: Acao['aoTocar'];
  /** O que valia antes, riscado em cima do valor novo, em "Mudar o plano". */
  antes?: string;
  /** Observação embaixo do valor. */
  nota?: string;
  testID?: string;
};

/** Resposta do setup, com "Editar". */
export function LinhaDeResposta({
  rotulo,
  valor,
  destaque = false,
  aoEditar,
  antes,
  nota,
  testID,
}: PropsDaResposta) {
  return (
    <View style={estilos.resposta} testID={testID}>
      <View style={estilos.cabecaDaResposta}>
        <Texto estilo="apoio" cor="textoSecundario" style={estilos.rotuloDaResposta}>
          {rotulo}
        </Texto>
        {aoEditar && (
          <View style={estilos.editar}>
            <Link
              rotulo="Editar"
              aoTocar={aoEditar}
              rotuloDeAcessibilidade={`Editar ${rotulo.toLocaleLowerCase('pt-BR')}`}
              {...(testID ? { testID: `${testID}-editar` } : null)}
            />
          </View>
        )}
      </View>
      {antes && (
        <Texto
          estilo="apoio"
          cor="textoSecundario"
          style={estilos.riscado}
          accessibilityLabel={`Antes: ${antes}`}
        >
          {antes}
        </Texto>
      )}
      <View style={destaque ? estilos.destaque : estilos.valor}>
        <Texto
          estilo={destaque ? 'grandeCompacto' : antes ? 'textoForte' : 'texto'}
          {...(antes ? { accessibilityLabel: `Depois: ${valor}` } : null)}
        >
          {valor}
        </Texto>
      </View>
      {nota && (
        <Texto estilo="apoio" cor="textoSecundario">
          {nota}
        </Texto>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.lista.vao,
    paddingHorizontal: margemDaTela,
    paddingVertical: espaco[1],
  },
  noAlto: { alignItems: 'flex-start' },
  textos: { flex: 1 },
  apoio: { flexDirection: 'row', alignItems: 'center', gap: espaco[1] },
  textoDoApoio: { flexShrink: 1 },
  comAcoes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.lista.vao,
    minHeight: medidas.lista.alturaComAcoes,
    paddingHorizontal: margemDaTela,
  },
  comAcoesEmpilhado: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingVertical: espaco[2],
  },
  nomeComAcoes: {
    minHeight: alvoDeToque,
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.lista.vao,
  },
  nomeEResposta: { flexShrink: 1 },
  embaixo: { marginTop: -2 },
  acoes: { flexDirection: 'row', alignItems: 'center', gap: medidas.lista.vao },
  dado: {
    flexDirection: 'row',
    gap: medidas.lista.vao,
    paddingVertical: 14,
    paddingHorizontal: margemDaTela,
  },
  textosDoDado: { flex: 1, flexDirection: 'row', gap: medidas.lista.vao },
  // O toque tem 44; a linha continua com a altura do texto.
  acaoDoDado: { marginVertical: -10 },
  dadoEmpilhado: { paddingVertical: 14, paddingHorizontal: margemDaTela },
  resposta: { paddingVertical: 14, paddingHorizontal: margemDaTela },
  cabecaDaResposta: { flexDirection: 'row', alignItems: 'center' },
  rotuloDaResposta: { flex: 1 },
  // O toque tem 44; a linha continua com a altura do rótulo.
  editar: { marginVertical: -12 },
  valor: { paddingRight: 56 },
  destaque: { marginTop: espaco[2], marginBottom: espaco[1] },
  riscado: { textDecorationLine: 'line-through' },
});
