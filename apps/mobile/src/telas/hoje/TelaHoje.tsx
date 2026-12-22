// O Hoje: o que fazer agora, o que mudou, o que ficou sem resposta e os dias em volta.
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View, type ScrollView } from 'react-native';

import {
  BlocoDeAviso,
  FaixaDeSeteDias,
  LinhaComAcoes,
  Link,
  Margem,
  Tela,
  Texto,
  vibrar,
} from '../../componentes';
import {
  montarHoje,
  montarNaoVouFazer,
  useAcoes,
  useRetrato,
  type TelaHoje as Conteudo,
} from '../../estado';
import { espaco } from '../../tema';
import { HOJE, NOME_DA_SITUACAO, PLANO_PRONTO, type AcaoDoAviso } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { AvisoNoTopo, useConfirmacao } from '../comum/AvisoNoTopo';
import { useDesfazer } from '../comum/useDesfazer';
import { useMarcar } from '../comum/useMarcar';
import { FolhaDeMudanca, useFolhaDeMudanca } from '../folhas/FolhaDeMudanca';
import { useNavegar } from '../navegacao';
import { AvisoDaSemana } from './AvisoDaSemana';
import { FolhaDoDia } from './FolhaDoDia';
import { DiaDeDescanso, PlanoConcluido, PlanoPorComecar, TreinoDeHoje } from './partes';
import { TreinosSemResposta } from './Pendentes';

export function TelaHoje() {
  const { estado, contexto, respondidos } = useRetrato();
  const tela = useMemo(
    () => montarHoje(estado, contexto, respondidos),
    [estado, contexto, respondidos],
  );
  return tela && <Hoje tela={tela} />;
}

function Hoje({ tela }: { tela: Conteudo }) {
  const { estado, contexto } = useRetrato();
  const acoes = useAcoes();
  const navegar = useNavegar();
  const confirmacao = useConfirmacao();
  const { recado, dizer, marcar, desmarcar, marcarNaoFeito, voltarParaOPlano } = useMarcar();
  const { pedir: pedirParaDesfazer, dialogo } = useDesfazer(dizer);
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const irParaOAlto = () => rolagem.current?.scrollTo({ y: 0, animated: true });
  const folha = useFolhaDeMudanca({ aoConcluir: irParaOAlto });
  const [dia, setDia] = useState<{ data: string | null; aberta: boolean }>({
    data: null,
    aberta: false,
  });

  // Ao sair, somem a confirmação, o recado e os pendentes já respondidos.
  const { sairDaTela } = acoes;
  useFocusEffect(
    useCallback(
      () => () => {
        sairDaTela();
        dizer(null);
      },
      [sairDaTela, dizer],
    ),
  );

  const abrirTreino = (id: string) => navegar.abrirTreino(id, 'hoje');
  const naoFazer = (id: string) => {
    // Puxado que ainda cabe na semana: antes de responder, a chance de passar para outro dia.
    if (montarNaoVouFazer(estado, contexto, id)?.encaixar) folha.abrir({ tipo: 'naoVouFazer', id });
    else {
      vibrar.leve();
      marcarNaoFeito(id);
    }
  };
  const doAviso = (aviso: NonNullable<Conteudo['volta']>): Record<AcaoDoAviso, () => void> => ({
    recomecar: () => {
      acoes.comecarEdicao({ recomecar: true });
      navegar.abrirMudarOPlano('hoje');
    },
    corriENaoMarquei: () => navegar.abrirPlano({ anteriores: true }),
    verAntesEDepois: () => navegar.abrirMudancas('hoje', aviso.mudancaId),
    entendi: () => acoes.dispensarAviso(aviso.chave),
    mudarData: () => folha.abrir({ tipo: 'mudarData' }),
  });

  const { principal, volta, mudou, pendentes, outras, faixa, planoPronto } = tela;
  const temAvisoNoTopo = confirmacao !== null || recado !== null || volta !== null;
  const semRotulo = principal.tipo === 'concluido';
  const semResposta = pendentes && (
    <TreinosSemResposta
      pendentes={pendentes}
      aoAbrir={abrirTreino}
      aoFazer={marcar}
      aoNaoFazer={naoFazer}
    />
  );

  return (
    <>
      <Tela testID="tela-hoje" refDaRolagem={rolagem} topo={<AvisoDeErro />}>
        {!semRotulo && (
          <Margem style={estilos.cabecalho}>
            <Texto estilo="textoForte" cabecalho>
              {tela.data}
            </Texto>
            {tela.rotulo && (
              <Texto estilo="apoio" cor="textoSecundario">
                {tela.rotulo}
              </Texto>
            )}
          </Margem>
        )}
        {temAvisoNoTopo && (
          <Margem style={estilos.avisoNoTopo}>
            {confirmacao || recado ? (
              <AvisoNoTopo
                confirmacao={confirmacao}
                recado={recado}
                aoDesfazer={pedirParaDesfazer}
              />
            ) : (
              volta && <AvisoDaSemana aviso={volta} acoes={doAviso(volta)} />
            )}
          </Margem>
        )}
        {/* No plano concluído, o objetivo sem resposta vem antes do resumo. */}
        {semRotulo && semResposta}
        <View style={temAvisoNoTopo ? estilos.principalComAviso : estilos.principal}>
          {principal.tipo === 'treino' && (
            <TreinoDeHoje
              card={principal}
              aoAbrir={() => abrirTreino(principal.id)}
              aoMarcar={() => marcar(principal.id)}
              aoDesmarcar={() => desmarcar(principal.id)}
              aoMudar={() => folha.abrir({ tipo: 'mudarTreino', id: principal.id })}
              aoVoltarParaOPlano={() => voltarParaOPlano(principal.id)}
            />
          )}
          {principal.tipo === 'descanso' && (
            <DiaDeDescanso dia={principal} comAviso={temAvisoNoTopo} aoAbrir={abrirTreino} />
          )}
          {principal.tipo === 'antesDoInicio' && (
            <PlanoPorComecar
              dia={principal}
              comAviso={temAvisoNoTopo}
              aoAbrir={abrirTreino}
              aoMudarOPlano={() => {
                acoes.comecarEdicao();
                navegar.abrirMudarOPlano('hoje');
              }}
            />
          )}
          {principal.tipo === 'concluido' && (
            <PlanoConcluido
              dia={principal}
              aoMontarNovo={() => acoes.comecarPlanoNovo('objetivo')}
              aoVerOPlano={() => navegar.abrirPlano()}
            />
          )}
        </View>
        {outras.map(({ id, nome, figura, situacao, rotuloDeMarcar }) => (
          <View key={id} style={estilos.outra}>
            <LinhaComAcoes
              nome={nome}
              testID={`outra-${id}`}
              {...(figura.tipo === 'atividade' ? { atividade: figura.atividade } : null)}
              aoTocar={() => abrirTreino(id)}
            >
              {situacao === 'previsto' ? (
                <Link
                  rotulo={HOJE.marcarNaLinha}
                  rotuloDeAcessibilidade={rotuloDeMarcar}
                  aoTocar={() => marcar(id)}
                  testID={`outra-${id}-marcar`}
                />
              ) : (
                <Texto estilo="apoioForte">{NOME_DA_SITUACAO[situacao]}</Texto>
              )}
            </LinhaComAcoes>
          </View>
        ))}
        {mudou && (
          <Margem style={estilos.bloco}>
            <AvisoDaSemana aviso={mudou} acoes={doAviso(mudou)} />
          </Margem>
        )}
        {!semRotulo && semResposta}
        {faixa && (
          <View style={estilos.faixa}>
            <FaixaDeSeteDias
              dias={faixa.map(({ treinos, ...umDia }) => ({
                ...umDia,
                aoTocar:
                  treinos.length === 0
                    ? undefined
                    : treinos.length === 1
                      ? () => abrirTreino(treinos[0]!)
                      : () => setDia({ data: umDia.chave, aberta: true }),
              }))}
            />
          </View>
        )}
        {planoPronto && (
          <Margem style={estilos.bloco}>
            <BlocoDeAviso
              testID="plano-pronto"
              titulo={planoPronto.titulo}
              texto={planoPronto.texto}
              acoes={[{ rotulo: PLANO_PRONTO.acao, aoTocar: () => navegar.abrirPlano() }]}
            />
          </Margem>
        )}
      </Tela>
      <FolhaDoDia
        {...dia}
        aoFechar={() => setDia((antes) => ({ ...antes, aberta: false }))}
        aoAbrir={abrirTreino}
      />
      <FolhaDeMudanca {...folha.props} origem="hoje" />
      {dialogo}
    </>
  );
}

const estilos = StyleSheet.create({
  cabecalho: { paddingTop: 6 },
  avisoNoTopo: { marginTop: espaco[3] },
  principal: { marginTop: 14 },
  principalComAviso: { marginTop: 18 },
  outra: { marginTop: 10 },
  bloco: { marginTop: espaco[4] },
  faixa: { marginTop: 14 },
});
