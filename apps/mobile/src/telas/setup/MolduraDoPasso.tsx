// O que todo passo do setup tem: navegação, progresso, título e o botão que segue.
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Botao,
  LinhaDaMarca,
  Margem,
  NavegacaoDoTopo,
  Progresso,
  Rodape,
  RodapeDoEfeito,
  Tela,
  Texto,
} from '../../componentes';
import { duracao, espaco, medidas } from '../../tema';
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
  campos: Campos;
  /** Chamado com tudo certo no passo. */
  aoSeguir: () => void;
  /** Outra saída do passo, como "Não tenho um tempo recente". */
  secundario?: ReactNode;
  /** O topo com a marca, só no primeiro passo do primeiro plano. */
  comMarca?: boolean;
  /** Em "Mudar o plano", a tela do objetivo tem mais o que mostrar: o título ocupa menos. */
  compacta?: boolean;
  children: ReactNode;
};

export function MolduraDoPasso({
  nome,
  moldura,
  titulo,
  apoio,
  apoioMaior = false,
  campos,
  aoSeguir,
  secundario,
  comMarca = false,
  compacta = false,
  children,
}: Props) {
  const { contagem, voltar, botao, efeito, comecarEm = null, ocupado = false } = moldura;
  useComecarEm(comecarEm, campos);
  const acoes = (
    <>
      {moldura.aviso}
      <Botao
        rotulo={botao}
        testID="seguir"
        ocupado={ocupado}
        aoTocar={() => {
          if (campos.conferir()) aoSeguir();
        }}
      />
      {secundario}
    </>
  );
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
        efeito ? (
          <RodapeDoEfeito tipo={efeito.tipo} efeito={efeito.linha}>
            {acoes}
          </RodapeDoEfeito>
        ) : (
          <Rodape>{acoes}</Rodape>
        )
      }
    >
      <View ref={(alvo) => campos.registrarConteudo(alvo)} collapsable={false}>
        {moldura.acimaDoTitulo}
        <Margem style={compacta ? estilos.tituloCompacto : estilos.titulo}>
          <Texto estilo="titulo" cabecalho>
            {titulo}
          </Texto>
          {apoio && (
            <Texto estilo={apoioMaior ? 'texto' : 'apoio'} cor="textoSecundario">
              {apoio}
            </Texto>
          )}
        </Margem>
        {children}
      </View>
    </Tela>
  );
}

/** Espera a tela chegar: rolar e focar junto com ela dá um tranco. */
function useComecarEm(comecarEm: Moldura['comecarEm'], campos: Campos) {
  const { irAte, conferir } = campos;
  useEffect(() => {
    if (!comecarEm) return;
    const espera = setTimeout(
      () => (comecarEm.cobrar ? conferir() : irAte(comecarEm.campo)),
      duracao.abrir,
    );
    return () => clearTimeout(espera);
    // Uma vez, ao abrir: depois, quem manda é a pessoa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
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
  tituloCompacto: { marginTop: espaco[1], marginBottom: espaco[3], gap: 2 },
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
