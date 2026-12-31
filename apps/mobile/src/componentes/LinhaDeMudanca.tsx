// As linhas de "Mudar o plano" (ADR 0261): o que se toca para mudar, o antes e o depois da prévia, e
// o que pertence ao objetivo, com "Trocar" ou "Informar" ao lado.
import { Pressable, StyleSheet, View } from 'react-native';

import { espaco, margemDaTela, medidas, useEscalaDaLetra, useTheme } from '../tema';
import { Botao, Link } from './Botao';
import { Icone } from './Icone';
import { Texto } from './Texto';
import type { Acao } from './tipos';

type PropsDaMudanca = {
  /** "Objetivo". Sem ele, o valor é o nome da linha: "Deixar a semana mais leve". */
  rotulo?: string;
  valor: string;
  /** O que valia antes, riscado, só no que mudou. */
  antes?: string | null | undefined;
  nota?: string | null | undefined;
  /** O objetivo, que é a maior linha da tela. */
  destaque?: boolean;
  /** Abre a resposta. Sem função, a linha só informa, como na prévia. */
  aoTocar?: () => void;
  /** Não vale agora, com o motivo na nota: apagada, sem seta e sem toque. */
  inativa?: boolean;
  /** Com as unidades por extenso. Sem ele, a frase é montada com o que está escrito. */
  rotuloDeAcessibilidade?: string | undefined;
  testID?: string;
};

export function LinhaDeMudanca({
  rotulo,
  valor,
  antes,
  nota,
  destaque = false,
  aoTocar,
  inativa = false,
  rotuloDeAcessibilidade,
  testID,
}: PropsDaMudanca) {
  const { cores } = useTheme();
  const conteudo = (
    <>
      <View style={estilos.textos}>
        {rotulo && (
          <Texto estilo="apoio" cor="textoSecundario">
            {rotulo}
          </Texto>
        )}
        {antes && (
          <Texto estilo={aoTocar ? 'apoio' : 'texto'} cor="textoSecundario" style={estilos.riscado}>
            {antes}
          </Texto>
        )}
        <Texto
          estilo={destaque ? 'secao' : 'textoForte'}
          cor={inativa ? 'textoSecundario' : 'texto'}
        >
          {valor}
        </Texto>
        {nota && (
          <Texto estilo="apoio" cor="textoSecundario">
            {nota}
          </Texto>
        )}
      </View>
      {aoTocar && !inativa && (
        <Icone nome="avancar" tamanho={medidas.lista.seta} cor="textoSecundario" />
      )}
    </>
  );
  const falado = rotuloDeAcessibilidade ?? fraseDaLinha({ rotulo, valor, antes, nota });

  if (!aoTocar) {
    return (
      <View testID={testID} accessible accessibilityLabel={falado} style={estilos.linha}>
        {conteudo}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={falado}
      aria-disabled={inativa}
      disabled={inativa}
      onPress={aoTocar}
      style={({ pressed }) => [estilos.linha, pressed && { backgroundColor: cores.superficie }]}
    >
      {conteudo}
    </Pressable>
  );
}

/** "Objetivo, vai mudar. Depois: 10 km em menos tempo. Antes: Completar 10 km." */
function fraseDaLinha({
  rotulo,
  valor,
  antes,
  nota,
}: Pick<PropsDaMudanca, 'rotulo' | 'valor' | 'antes' | 'nota'>): string {
  const linha = antes
    ? `${rotulo ? `${rotulo}, vai mudar. ` : ''}Depois: ${valor}. Antes: ${antes}`
    : [rotulo, valor].filter(Boolean).join(', ');
  return nota ? `${linha}. ${nota}` : linha;
}

type PropsDoAssunto = {
  /** "Data do objetivo". Sem ele, o valor é o título: "Tempo recente, opcional". */
  rotulo?: string;
  valor: string;
  /** "É a data que o seu plano já tem." */
  nota?: string | null | undefined;
  /** "Trocar" ou "Informar", com o que troca no rótulo falado. */
  acao?: Acao | null | undefined;
  /** "Voltar para 11 abr", embaixo da nota. */
  link?: Acao | null | undefined;
  testID?: string;
};

/** Um assunto da decisão do objetivo: a data, o tempo recente. */
export function LinhaDeAssunto({ rotulo, valor, nota, acao, link, testID }: PropsDoAssunto) {
  const { grande } = useEscalaDaLetra();
  return (
    <View testID={testID} style={[estilos.assunto, grande && estilos.assuntoEmpilhado]}>
      <View style={!grande && estilos.textos}>
        <View accessible accessibilityLabel={fraseDaLinha({ rotulo: rotulo ?? '', valor, nota })}>
          {rotulo && (
            <Texto estilo="apoio" cor="textoSecundario">
              {rotulo}
            </Texto>
          )}
          <Texto estilo="textoForte">{valor}</Texto>
          {nota && (
            <Texto estilo="apoio" cor="textoSecundario">
              {nota}
            </Texto>
          )}
        </View>
        {link && <Link {...link} />}
      </View>
      {acao && (
        // A oferta tem o texto longo: o botão acompanha o título, e não o meio dele.
        <View style={!rotulo && !grande && estilos.noAlto}>
          <Botao
            {...acao}
            variante="secundario"
            tamanho="compacto"
            {...(testID ? { testID: `${testID}-acao` } : null)}
          />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.lista.vao,
    paddingVertical: medidas.mudanca.respiro,
    paddingHorizontal: margemDaTela,
  },
  textos: { flex: 1 },
  riscado: { textDecorationLine: 'line-through' },
  assunto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.lista.vao,
    paddingVertical: medidas.mudanca.respiroDoAssunto,
    paddingHorizontal: margemDaTela,
  },
  noAlto: { alignSelf: 'flex-start' },
  assuntoEmpilhado: { flexDirection: 'column', alignItems: 'flex-start', gap: espaco[2] },
});
