// Um treino inteiro: a medida, os blocos, como fazer, o que mudou nele e o que dá para fazer agora.
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type ScrollView } from 'react-native';

import {
  Botao,
  GrupoDeLinks,
  LinhaDeBloco,
  Link,
  MarcaDaSituacao,
  Margem,
  Medida,
  NavegacaoDoTopo,
  ParDeAcoes,
  Rodape,
  Tela,
  Texto,
  TreinoNoTopo,
  vibrar,
  type Trecho,
} from '../../componentes';
import {
  avisoDaSemana,
  montarDetalhe,
  montarNaoVouFazer,
  TEXTO_DO_BOTAO,
  useAcoes,
  useRetrato,
  type AcaoDoDetalhe,
  type TelaDetalhe as Conteudo,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import { DETALHE, lerOrigem, nomeDaOrigem, type Origem } from '../../textos';
import { ROTULOS_DAS_RAIAS } from '../../textos/nomesCurtos';
import { AvisoDaSemana } from '../comum/AvisoDaSemana';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { AvisoNoTopo, useConfirmacao } from '../comum/AvisoNoTopo';
import { useAcoesDoAviso } from '../comum/useAcoesDoAviso';
import { useDesfazer } from '../comum/useDesfazer';
import { useMarcar } from '../comum/useMarcar';
import { FolhaDeMudanca, useFolhaDeMudanca } from '../folhas/FolhaDeMudanca';
import { useNavegar } from '../navegacao';

const SEM_TRECHOS: readonly Trecho[] = [];

export function TelaDetalhe() {
  const { id, origem } = useLocalSearchParams<{ id: string; origem?: string }>();
  const { estado, contexto } = useRetrato();
  const { voltar } = useNavegar();
  const treino = useMemo(() => montarDetalhe(estado, contexto, id), [estado, contexto, id]);
  const sumiu = treino === null;
  // Outra mudança tirou o treino do plano enquanto ele estava aberto.
  useEffect(() => {
    if (sumiu) voltar();
  }, [sumiu, voltar]);
  if (!treino) return null;
  return <Detalhe treino={treino} origem={lerOrigem(origem)} />;
}

function Detalhe({ treino, origem }: { treino: Conteudo; origem: Origem | undefined }) {
  const { id } = treino;
  const { estado, contexto } = useRetrato();
  const { sairDaTela } = useAcoes();
  const navegar = useNavegar();
  const confirmacao = useConfirmacao();
  const { recado, dizer, marcar, desmarcar, marcarNaoFeito, voltarParaOPlano } = useMarcar();
  const { pedir: pedirParaDesfazer, dialogo } = useDesfazer(dizer);
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const irParaOAlto = () => rolagem.current?.scrollTo({ y: 0, animated: true });
  const folha = useFolhaDeMudanca({ aoConcluir: irParaOAlto });
  const doAviso = useAcoesDoAviso(undefined, folha.abrir);

  // Marcar aqui pode refazer a conta da semana: o aviso do Hoje aparece também aqui, mas só o que
  // nasceu nesta visita.
  const aviso = useMemo(() => avisoDaSemana(estado, contexto.hoje, false), [estado, contexto.hoje]);
  const [avisoAoAbrir] = useState(aviso?.chave);
  const avisoNovo = aviso && aviso.chave !== avisoAoAbrir ? aviso : null;

  useFocusEffect(
    useCallback(
      () => () => {
        sairDaTela();
        dizer(null);
      },
      [sairDaTela, dizer],
    ),
  );

  const fazer: Readonly<Record<AcaoDoDetalhe, () => void>> = {
    marcar: () => marcar(id),
    fiz: () => marcar(id),
    desmarcar: () => desmarcar(id),
    mudar: () => folha.abrir({ tipo: 'mudarTreino', id }),
    outroDia: () => folha.abrir({ tipo: 'dias', id }),
    voltarParaOPlano: () => voltarParaOPlano(id),
    naoFiz: () => {
      if (montarNaoVouFazer(estado, contexto, id)?.encaixar) {
        folha.abrir({ tipo: 'naoVouFazer', id });
      } else {
        vibrar.leve();
        marcarNaoFeito(id);
      }
    },
  };

  const { situacao, corrida, blocos, nota } = treino;
  const temAviso = confirmacao !== null || recado !== null || avisoNovo !== null;
  return (
    <>
      <Tela
        testID="tela-detalhe"
        comTopo
        refDaRolagem={rolagem}
        topo={
          <>
            <NavegacaoDoTopo voltar={{ rotulo: nomeDaOrigem(origem), aoTocar: navegar.voltar }} />
            <AvisoDeErro />
          </>
        }
        rodape={
          treino.acoes.length > 0 && (
            <Rodape>
              <Acoes acoes={treino.acoes} fazer={fazer} rotuloDeMudar={treino.rotuloDeMudar} />
            </Rodape>
          )
        }
      >
        <TreinoNoTopo
          key={id}
          trechos={corrida?.trechos ?? SEM_TRECHOS}
          situacao={situacao}
          raias={ROTULOS_DAS_RAIAS}
          feito={
            treino.apoioDaSituacao && (
              <Margem style={estilos.apoioDoFeito}>
                <Texto>{treino.apoioDaSituacao}</Texto>
              </Margem>
            )
          }
          cabeca={
            <>
              {temAviso && (
                <Margem style={estilos.aviso}>
                  {confirmacao || recado ? (
                    <AvisoNoTopo
                      confirmacao={confirmacao}
                      recado={recado}
                      aoDesfazer={pedirParaDesfazer}
                    />
                  ) : (
                    avisoNovo && <AvisoDaSemana aviso={avisoNovo} acoes={doAviso(avisoNovo)} />
                  )}
                </Margem>
              )}
              <Margem style={estilos.cabeca}>
                <Texto estilo="titulo" cabecalho>
                  {treino.titulo}
                </Texto>
                <Texto estilo="apoio" cor="textoSecundario">
                  {treino.subtitulo}
                </Texto>
                {/* Feito, quem diz a situação é o campo de cor embaixo da linha. */}
                {situacao !== 'feito' && (
                  <View style={estilos.situacao} testID={`situacao-${situacao}`}>
                    {treino.marca && (
                      <MarcaDaSituacao situacao={treino.marca} tamanho={medidas.faixa.marca} />
                    )}
                    <Texto estilo="apoioForte">{treino.nomeDaSituacao}</Texto>
                  </View>
                )}
                {situacao !== 'feito' && treino.apoioDaSituacao && (
                  <Texto estilo="apoio" cor="textoSecundario">
                    {treino.apoioDaSituacao}
                  </Texto>
                )}
                {treino.medida && (
                  <View style={estilos.medida}>
                    <Medida {...treino.medida} apoio={treino.apoio ?? undefined} />
                  </View>
                )}
              </Margem>
              {/* Outra atividade não tem número: o chão fica longe do texto, como no Hoje (P-111). */}
              <View
                testID="acima-da-linha"
                style={{ height: treino.medida ? 0 : medidas.linhaDoTreino.acimaDoChao }}
              />
            </>
          }
        />
        <Margem>
          {blocos.length > 0 && (
            <View style={estilos.secao}>
              <Texto estilo="secao" cabecalho>
                {DETALHE.blocos}
              </Texto>
              {blocos.map((bloco, i) => (
                <LinhaDeBloco key={i} {...bloco} />
              ))}
            </View>
          )}
          <View style={estilos.secao}>
            <Texto estilo="secao" cabecalho>
              {DETALHE.comoFazer}
            </Texto>
            <Texto>{treino.comoFazer}</Texto>
          </View>
          {nota && (
            <View style={estilos.secao}>
              <Texto estilo="apoio" cor="textoSecundario">
                {nota.texto}
              </Texto>
              {nota.mudancaId && (
                <GrupoDeLinks>
                  <Link
                    rotulo={DETALHE.verMudanca}
                    testID="ver-mudanca"
                    aoTocar={() => navegar.abrirMudancas(undefined, nota.mudancaId)}
                  />
                </GrupoDeLinks>
              )}
            </View>
          )}
        </Margem>
      </Tela>
      <FolhaDeMudanca {...folha.props} origem={origem} />
      {dialogo}
    </>
  );
}

type PropsDasAcoes = {
  acoes: readonly AcaoDoDetalhe[];
  fazer: Readonly<Record<AcaoDoDetalhe, () => void>>;
  rotuloDeMudar: string;
};

/** "Fiz" e "Não fiz" têm o mesmo peso, lado a lado; nas outras situações, a primeira é a principal. */
function Acoes({ acoes, fazer, rotuloDeMudar }: PropsDasAcoes) {
  const botao = (acao: AcaoDoDetalhe, variante: 'principal' | 'secundario') => (
    <Botao
      key={acao}
      testID={`acao-${acao}`}
      rotulo={TEXTO_DO_BOTAO[acao]}
      {...(acao === 'mudar' ? { rotuloDeAcessibilidade: rotuloDeMudar } : null)}
      variante={variante}
      aoTocar={fazer[acao]}
    />
  );
  const [primeira, segunda, ...outras] = acoes;
  if (primeira === 'fiz' && segunda) {
    return (
      <>
        <ParDeAcoes
          iguais
          principal={botao(primeira, 'secundario')}
          secundaria={botao(segunda, 'secundario')}
        />
        {outras.map((acao) => botao(acao, 'secundario'))}
      </>
    );
  }
  if (!primeira) return null;
  const variante = primeira === 'marcar' ? 'principal' : 'secundario';
  return segunda ? (
    <ParDeAcoes principal={botao(primeira, variante)} secundaria={botao(segunda, 'secundario')} />
  ) : (
    botao(primeira, variante)
  );
}

const estilos = StyleSheet.create({
  aviso: { marginTop: espaco[2], marginBottom: espaco[2] },
  cabeca: { marginTop: 6, gap: 2 },
  situacao: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  medida: { marginTop: espaco[3] },
  apoioDoFeito: { marginTop: 14 },
  secao: { marginTop: espaco[5], gap: espaco[1] },
});
