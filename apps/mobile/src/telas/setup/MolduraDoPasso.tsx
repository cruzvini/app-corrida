// O que todo passo do setup tem: navegação, progresso, título e o botão que segue.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import {
  Botao,
  CampoDaMarca,
  LinhaDaMarca,
  Margem,
  NavegacaoDoTopo,
  Progresso,
  Rodape,
  Tela,
  Texto,
} from '../../componentes';
import { espaco, medidas } from '../../tema';
import { contagemDePassos, NOME_DO_APP } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import type { Campos } from './campos';
import type { Moldura } from './tipos';

type Props = {
  nome: string;
  moldura: Moldura;
  titulo: string;
  apoio?: string | undefined;
  campos: Campos;
  /** Chamado com tudo certo no passo. */
  aoSeguir: () => void;
  /** Outra saída do passo, como "Não tenho um tempo recente". */
  secundario?: ReactNode;
  /** O campo azul com a marca, só no primeiro passo do primeiro plano. */
  comMarca?: boolean;
  children: ReactNode;
};

export function MolduraDoPasso({
  nome,
  moldura,
  titulo,
  apoio,
  campos,
  aoSeguir,
  secundario,
  comMarca = false,
  children,
}: Props) {
  const { contagem, voltar, botao } = moldura;
  return (
    <Tela
      testID={`passo-${nome}`}
      refDaRolagem={(alvo) => campos.registrarRolagem(alvo)}
      topoAteABorda={comMarca}
      topo={
        <>
          {comMarca ? (
            <TopoDaMarca {...contagem!} />
          ) : (
            <>
              <NavegacaoDoTopo
                {...(voltar ? { voltar } : null)}
                {...(contagem
                  ? { direita: contagemDePassos(contagem.passo, contagem.total) }
                  : null)}
              />
              {contagem && <Progresso {...contagem} />}
            </>
          )}
          <AvisoDeErro />
        </>
      }
      rodape={
        <Rodape>
          <Botao
            rotulo={botao}
            testID="seguir"
            aoTocar={() => {
              if (campos.conferir()) aoSeguir();
            }}
          />
          {secundario}
        </Rodape>
      }
    >
      <View ref={(alvo) => campos.registrarConteudo(alvo)} collapsable={false}>
        <Margem style={estilos.titulo}>
          <Texto estilo="titulo" cabecalho>
            {titulo}
          </Texto>
          {apoio && (
            <Texto estilo="apoio" cor="textoSecundario">
              {apoio}
            </Texto>
          )}
        </Margem>
        {children}
      </View>
    </Tela>
  );
}

function TopoDaMarca({ passo, total }: { passo: number; total: number }) {
  return (
    <CampoDaMarca>
      {/* Sobre o azul, a barra de status é branca nos dois temas. */}
      <StatusBar style="light" />
      <View style={estilos.marca}>
        <Texto estilo="titulo" cor="sobreCor">
          {NOME_DO_APP}
        </Texto>
        <Texto estilo="apoio" cor="sobreCorSecundario">
          {contagemDePassos(passo, total)}
        </Texto>
      </View>
      <LinhaDaMarca />
      <Progresso passo={passo} total={total} />
    </CampoDaMarca>
  );
}

const estilos = StyleSheet.create({
  titulo: { paddingTop: 24, paddingBottom: 18, gap: 6 },
  marca: {
    height: medidas.navegacao.alturaDaMarca,
    paddingHorizontal: medidas.margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco[3],
  },
});
