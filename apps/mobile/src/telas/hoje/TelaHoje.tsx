// O Hoje: o que fazer agora, o que mudou, o que ficou sem resposta e os dias em volta.
import { useFocusEffect, useNavigation } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  BlocoDeAviso,
  DataESemana,
  FaixaDeSemanas,
  Margem,
  Tela,
  Topo,
  vibrar,
  type RefDaFaixa,
} from '../../componentes';
import {
  montarHoje,
  montarNaoVouFazer,
  useAcoes,
  useRetrato,
  type DiaDaTela,
  type FaixaDaTela,
  type TelaHoje as Conteudo,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import { PLANO_PRONTO } from '../../textos';
import { AvisoDaSemana } from '../comum/AvisoDaSemana';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { AvisoNoTopo, useConfirmacao } from '../comum/AvisoNoTopo';
import { useAcoesDoAviso } from '../comum/useAcoesDoAviso';
import { useComoFoi } from '../comum/useComoFoi';
import { useDesfazer } from '../comum/useDesfazer';
import { useMarcar } from '../comum/useMarcar';
import { FolhaDeMudanca, useFolhaDeMudanca } from '../folhas/FolhaDeMudanca';
import { useNavegar } from '../navegacao';
import { FolhaDoDia } from './FolhaDoDia';
import { DiaDeDescanso, OutraDoDia, PlanoConcluido, PlanoPorComecar, TreinoDeHoje } from './partes';
import { TreinosSemResposta } from './Pendentes';
import { useAteAResposta } from './useAteAResposta';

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
  const { refDaRolagem, refDoInicio, refDaConfirmacao, doTreino, irParaOAlto, esperar, desistir } =
    useAteAResposta();
  const { principal, volta, mudou, pendentes, outras, faixa, planoPronto } = tela;
  const folha = useFolhaDeMudanca({
    aoConcluir: () => {
      // `principal` é o de antes de confirmar.
      if (virouNaoFeito(principal, acoes.lerRetrato())) esperar('naoFeito');
      else irParaOAlto();
    },
  });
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
        desistir();
      },
      [sairDaTela, dizer, desistir],
    ),
  );

  const abrirTreino = useCallback((id: string) => navegar.abrirTreino(id, 'hoje'), [navegar]);
  const naoFazer = (id: string) => {
    // Puxado que ainda cabe na semana: antes de responder, a chance de passar para outro dia.
    if (montarNaoVouFazer(estado, contexto, id)?.encaixar) folha.abrir({ tipo: 'naoVouFazer', id });
    else {
      vibrar.leve();
      marcarNaoFeito(id);
    }
  };
  const doAviso = useAcoesDoAviso('hoje', folha.abrir);
  const comoFoi = useComoFoi();
  const tocarNoDia = useCallback(
    ({ treinos, chave }: DiaDaTela) => {
      const [unico, ...outros] = treinos;
      if (unico === undefined) return undefined;
      return outros.length === 0
        ? () => abrirTreino(unico)
        : () => setDia({ data: chave, aberta: true });
    },
    [abrirTreino],
  );
  const refDaFaixa = useRef<RefDaFaixa>(null);
  useAbaTocadaDeNovo(() => {
    refDaFaixa.current?.voltarAHoje();
    irParaOAlto();
  });

  const temAvisoNoTopo = confirmacao !== null || recado !== null || volta !== null;
  const semRotulo = principal.tipo === 'concluido';
  const semResposta = pendentes && (
    <TreinosSemResposta
      pendentes={pendentes}
      aoAbrir={abrirTreino}
      aoFazer={marcar}
      aoNaoFazer={naoFazer}
      aoDesmarcar={desmarcar}
    />
  );

  return (
    <>
      <Tela
        testID="tela-hoje"
        comTopo
        refDaRolagem={refDaRolagem}
        aoRolarComODedo={desistir}
        topo={<AvisoDeErro />}
        {...(faixa ? { respiroNoFim: medidas.faixa.acimaDaBarra } : null)}
      >
        <Topo ref={refDoInicio} testID="alto-do-hoje">
          {!semRotulo && (
            <Margem style={estilos.cabecalho}>
              <DataESemana data={tela.data} semana={tela.rotulo ?? undefined} />
            </Margem>
          )}
          {temAvisoNoTopo && (
            <Margem ref={refDaConfirmacao} testID="aviso-no-topo" style={estilos.avisoNoTopo}>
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
          {/* O nome da outra atividade já traz o respiro dele. */}
          {(temAvisoNoTopo || !(principal.tipo === 'treino' && principal.atividade)) && (
            <View style={temAvisoNoTopo ? estilos.principalComAviso : estilos.principal} />
          )}
        </Topo>
        <View>
          {principal.tipo === 'treino' && (
            <TreinoDeHoje
              card={principal}
              posicao={doTreino}
              aoAbrir={() => abrirTreino(principal.id)}
              aoMarcar={() => {
                esperar('feito');
                marcar(principal.id);
              }}
              aoDesmarcar={() => desmarcar(principal.id)}
              aoMudar={() => folha.abrir({ tipo: 'mudarTreino', id: principal.id })}
              aoVoltarParaOPlano={() => voltarParaOPlano(principal.id)}
              aoRegistrar={() => comoFoi.abrir(principal.id)}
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
        {outras.map((treino) => (
          <OutraDoDia
            key={treino.id}
            treino={treino}
            aoAbrir={() => abrirTreino(treino.id)}
            aoMarcar={() => marcar(treino.id)}
            aoDesmarcar={() => desmarcar(treino.id)}
            aoRegistrar={() => comoFoi.abrir(treino.id)}
          />
        ))}
        {mudou && (
          <Margem style={estilos.bloco}>
            <AvisoDaSemana aviso={mudou} acoes={doAviso(mudou)} />
          </Margem>
        )}
        {!semRotulo && semResposta}
        {/* Se sobra tela, a faixa encosta na barra de abas. */}
        <View style={estilos.sobra} />
        {faixa && (
          <View style={estilos.faixa}>
            <Faixa faixa={faixa} tocarNoDia={tocarNoDia} refDaFaixa={refDaFaixa} />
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
      <FolhaDeMudanca {...folha.props} />
      {comoFoi.folha}
      {dialogo}
    </>
  );
}

/** O treino do topo era o previsto e continua ali, agora como "Não feito". */
function virouNaoFeito(
  antes: Conteudo['principal'],
  { estado, contexto }: ReturnType<typeof useRetrato>,
): boolean {
  if (antes.tipo !== 'treino' || antes.situacao !== 'previsto') return false;
  const agora = montarHoje(estado, contexto)?.principal;
  return agora?.tipo === 'treino' && agora.id === antes.id && agora.situacao === 'naoFeito';
}

type PropsDaFaixa = {
  faixa: FaixaDaTela;
  tocarNoDia: (dia: DiaDaTela) => (() => void) | undefined;
  refDaFaixa: RefObject<RefDaFaixa | null>;
};

/** As semanas com o toque de cada dia. Só ela anda: o resto do Hoje não muda (RN-89). */
function Faixa({ faixa, tocarNoDia, refDaFaixa }: PropsDaFaixa) {
  const { aoAbrir, quantas, posicaoDeHoje, semanaEm } = faixa;
  const comToque = useCallback(
    (dias: readonly DiaDaTela[]) => dias.map((dia) => ({ ...dia, aoTocar: tocarNoDia(dia) })),
    [tocarNoDia],
  );
  const semanaComToque = useCallback(
    (posicao: number) => {
      const semana = semanaEm(posicao);
      return { ...semana, dias: comToque(semana.dias) };
    },
    [semanaEm, comToque],
  );
  return (
    <FaixaDeSemanas
      ref={refDaFaixa}
      aoAbrir={{ ...aoAbrir, dias: comToque(aoAbrir.dias) }}
      quantas={quantas}
      posicaoDeHoje={posicaoDeHoje}
      semanaEm={semanaComToque}
    />
  );
}

/** A aba Hoje, tocada quando já se está nela, volta a hoje e ao alto. */
function useAbaTocadaDeNovo(aoTocar: () => void) {
  const navegacao = useNavigation();
  const ultimo = useRef(aoTocar);
  useEffect(() => {
    ultimo.current = aoTocar;
  });
  useEffect(
    () =>
      navegacao.addListener('tabPress' as never, () => {
        if (navegacao.isFocused()) ultimo.current();
      }),
    [navegacao],
  );
}

const estilos = StyleSheet.create({
  cabecalho: { paddingTop: 6 },
  avisoNoTopo: { marginTop: espaco[3] },
  principal: { height: espaco[2] },
  principalComAviso: { height: espaco[3] },
  bloco: { marginTop: espaco[4] },
  sobra: { flex: 1 },
  faixa: { marginTop: 14 },
});
