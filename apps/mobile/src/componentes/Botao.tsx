// Botão, link e par de ações (ADRs 0244 e 0251). A hierarquia vem da posição e da cor, e não da moldura.
import type { ReactNode, Ref } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  alvoDeToque,
  espaco,
  medidas,
  raio,
  useEscalaDaLetra,
  useTheme,
  type NomeDaCor,
} from '../tema';
import type { AlvoDeFoco } from './acessibilidade';
import { Icone, type NomeDoIcone } from './Icone';
import { useCorDoControle, useSuperficie } from './superficie';
import { Texto } from './Texto';
import type { Acao } from './tipos';

type PropsDoBotao = Acao & {
  variante?: 'principal' | 'secundario';
  /** Compacto ocupa só o próprio texto; normal, a largura de quem o contém. */
  tamanho?: 'normal' | 'compacto';
  icone?: NomeDoIcone;
  /** Já está fazendo: o texto diz o que é, e outro toque não conta. */
  ocupado?: boolean;
  /** "Apagar tudo": texto na cor de link, sem o fundo da ação principal. */
  destrutivo?: boolean;
  /** Ocupa a altura de quem o contém: no diálogo, os dois têm a do que quebrar em duas linhas. */
  esticado?: boolean;
  /** Para devolver o foco do leitor de tela a ele (`focarNoLeitor`). */
  ref?: Ref<AlvoDeFoco>;
  testID?: string;
};

export function Botao({
  rotulo,
  aoTocar,
  rotuloDeAcessibilidade,
  variante = 'principal',
  tamanho = 'normal',
  icone,
  ocupado = false,
  destrutivo = false,
  esticado = false,
  ref,
  testID,
}: PropsDoBotao) {
  const { cores } = useTheme();
  const corDoControle = useCorDoControle();
  const superficie = useSuperficie();
  const noAviso = superficie === 'aviso' || superficie === 'avisoNoTopo';
  const principal = variante === 'principal';
  const compacto = tamanho === 'compacto';
  const corDoTexto: NomeDaCor = destrutivo ? 'traco' : principal ? 'sobreCor' : 'texto';

  return (
    <Pressable
      {...(ref ? { ref } : null)}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={rotuloDeAcessibilidade ?? rotulo}
      aria-busy={ocupado}
      onPress={ocupado ? undefined : aoTocar}
      style={({ pressed }) => [
        estilos.botao,
        icone && !compacto && estilos.comIcone,
        compacto && estilos.compacto,
        esticado && estilos.esticado,
        compacto && (icone || noAviso) && estilos.justo,
        principal
          ? { backgroundColor: pressed && !ocupado ? cores.corPressionada : cores.cor }
          : { backgroundColor: cores[corDoControle], opacity: pressed && !ocupado ? 0.7 : 1 },
      ]}
    >
      {icone && (
        <Icone
          nome={icone}
          tamanho={compacto ? medidas.botao.iconeCompacto : medidas.botao.icone}
          cor={compacto ? 'traco' : corDoTexto}
        />
      )}
      <Texto
        estilo={noAviso ? 'apoioForte' : compacto ? 'botaoCompacto' : 'botao'}
        cor={corDoTexto}
        style={estilos.texto}
      >
        {rotulo}
      </Texto>
    </Pressable>
  );
}

type PropsDoLink = Acao & {
  icone?: NomeDoIcone;
  ref?: Ref<AlvoDeFoco>;
  testID?: string;
};

export function Link({ rotulo, aoTocar, rotuloDeAcessibilidade, icone, ref, testID }: PropsDoLink) {
  // Sobre o topo o link é branco como o texto: dentro do aviso, só o sublinhado o distingue.
  const sublinhado = useSuperficie() === 'avisoNoTopo';
  return (
    <Pressable
      {...(ref ? { ref } : null)}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={rotuloDeAcessibilidade ?? rotulo}
      onPress={aoTocar}
      style={({ pressed }) => [
        estilos.link,
        icone ? estilos.linkComIcone : null,
        pressed && { opacity: 0.6 },
      ]}
    >
      {icone && <Icone nome={icone} tamanho={medidas.navegacao.icone} cor="traco" />}
      <Texto
        estilo="textoForte"
        cor="traco"
        style={[estilos.textoDoLink, sublinhado && estilos.sublinhado]}
      >
        {rotulo}
      </Texto>
    </Pressable>
  );
}

/**
 * Links embaixo de um texto, lado a lado ou em linhas. O link tem 44 de altura para o toque; com a
 * letra do sistema a partir de 130% o texto ocupa essa folga, e o respiro passa a ser do grupo.
 */
export function GrupoDeLinks({
  children,
  noAviso = false,
}: {
  children: ReactNode;
  /** No fim do bloco de aviso, onde a folga do link entra no respiro do bloco. */
  noAviso?: boolean;
}) {
  const { grande } = useEscalaDaLetra();
  return (
    <View
      style={[
        estilos.links,
        grande ? estilos.linksComLetraGrande : noAviso && estilos.linksNoAviso,
      ]}
    >
      {children}
    </View>
  );
}

/**
 * Dois botões na mesma linha: o principal ocupa a sobra, e o secundário, o próprio texto. No
 * diálogo, os dois têm a mesma largura. Com a letra do sistema a partir de 130%, empilham.
 */
export function ParDeAcoes({
  principal,
  secundaria,
  iguais = false,
  secundariaAntes = false,
}: {
  principal: ReactNode;
  secundaria?: ReactNode;
  iguais?: boolean;
  /** "Cancelar" à esquerda, no diálogo. */
  secundariaAntes?: boolean;
}) {
  const { grande } = useEscalaDaLetra();
  const doPrincipal = (
    <View key="principal" style={!grande && estilos.sobra}>
      {principal}
    </View>
  );
  const daSecundaria = secundaria ? (
    <View key="secundaria" style={!grande && iguais && estilos.sobra}>
      {secundaria}
    </View>
  ) : null;
  return (
    <View style={[estilos.par, grande ? estilos.empilhado : estilos.emLinha]}>
      {secundariaAntes && !grande ? [daSecundaria, doPrincipal] : [doPrincipal, daSecundaria]}
    </View>
  );
}

const estilos = StyleSheet.create({
  botao: {
    minHeight: medidas.botao.altura,
    borderRadius: raio.botao,
    paddingHorizontal: medidas.botao.recuo,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: medidas.botao.vao,
  },
  esticado: { flexGrow: 1 },
  comIcone: { gap: medidas.botao.vaoLargo },
  compacto: {
    minHeight: medidas.botao.alturaCompacta,
    borderRadius: raio.controle,
    paddingHorizontal: medidas.botao.recuoCompacto,
    paddingVertical: 8,
    alignSelf: 'flex-start',
    // O texto quebra em linhas antes de a ação passar da largura do grupo (P-131).
    maxWidth: '100%',
  },
  justo: { paddingHorizontal: medidas.botao.recuoJusto },
  texto: { textAlign: 'center', flexShrink: 1 },
  link: {
    minHeight: alvoDeToque,
    minWidth: alvoDeToque,
    maxWidth: '100%',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: medidas.botao.vao,
  },
  textoDoLink: { flexShrink: 1 },
  sublinhado: { textDecorationLine: 'underline' },
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: espaco[5], rowGap: espaco[2] },
  linksComLetraGrande: { marginTop: espaco[2] },
  linksNoAviso: { marginBottom: -10 },
  // A seta do voltar encosta na margem: o desenho dela já tem folga por dentro.
  // Com margem, a caixa perderia os 4, e um nome de duas palavras quebraria sem precisar.
  linkComIcone: { left: -4 },
  par: { gap: medidas.botao.entre },
  emLinha: { flexDirection: 'row' },
  empilhado: { flexDirection: 'column' },
  sobra: { flex: 1 },
});
