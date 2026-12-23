// O que todo passo do setup tem: navegação, progresso, título e o botão que segue.
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Botao,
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
  /** Fora do setup, o apoio tem o tamanho do texto. */
  apoioMaior?: boolean;
  nota?: string | undefined;
  campos: Campos;
  /** Chamado com tudo certo no passo. */
  aoSeguir: () => void;
  /** Outra saída do passo, como "Não tenho um tempo recente". */
  secundario?: ReactNode;
  /** O topo com a marca, só no primeiro passo do primeiro plano. */
  comMarca?: boolean;
  children: ReactNode;
};

export function MolduraDoPasso({
  nome,
  moldura,
  titulo,
  apoio,
  apoioMaior = false,
  nota,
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
      comTopo={comMarca}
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
          {moldura.aviso}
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
        {moldura.acimaDoTitulo}
        <Margem style={estilos.titulo}>
          <Texto estilo="titulo" cabecalho>
            {titulo}
          </Texto>
          {apoio && (
            <Texto estilo={apoioMaior ? 'texto' : 'apoio'} cor="textoSecundario">
              {apoio}
            </Texto>
          )}
          {nota && (
            <Texto estilo="apoio" cor="textoSecundario">
              {nota}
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
    <>
      <View style={estilos.marca}>
        <Texto estilo="titulo">{NOME_DO_APP}</Texto>
        <Texto estilo="apoio" cor="textoSecundario">
          {contagemDePassos(passo, total)}
        </Texto>
      </View>
      <LinhaDaMarca />
      <Progresso passo={passo} total={total} />
    </>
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
