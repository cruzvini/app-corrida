// O plano numa tela só: objetivo, esta semana, a que vem, o plano inteiro e o que mudou (ADR 0241).
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { StyleSheet, View, type ScrollView } from 'react-native';

import {
  Botao,
  GraficoDeVolume,
  LegendaDoVolume,
  LinhaDeLista,
  Margem,
  Medida,
  Tela,
  Texto,
  Topo,
} from '../../componentes';
import {
  chaveDoPlanoPronto,
  montarTelaDoPlano,
  useAcoes,
  useRetrato,
  useTela,
  type TelaPlano as Conteudo,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import { PLANO } from '../../textos';
import { AvisoDeErro } from '../comum/AvisoDeErro';
import { AvisoNoTopo, useConfirmacao } from '../comum/AvisoNoTopo';
import { LinhasDeDia } from '../comum/LinhasDeDia';
import { useDesfazer } from '../comum/useDesfazer';
import { FolhaDeMudanca, useFolhaDeMudanca } from '../folhas/FolhaDeMudanca';
import { useNavegar } from '../navegacao';
import { SemanasPorFase, SemanasQuePassaram } from './ListaDeSemanas';

export function TelaPlano() {
  const tela = useTela(montarTelaDoPlano);
  return tela && <Plano tela={tela} />;
}

function Plano({ tela }: { tela: Conteudo }) {
  const { estado } = useRetrato();
  const { comecarPlanoNovo, dispensarAviso, sairDaTela } = useAcoes();
  const navegar = useNavegar();
  const confirmacao = useConfirmacao();
  const [recado, setRecado] = useState<string | null>(null);
  const { pedir: pedirParaDesfazer, dialogo } = useDesfazer(setRecado);
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const folha = useFolhaDeMudanca({
    aoConcluir: () => rolagem.current?.scrollTo({ y: 0, animated: true }),
  });
  const [queVemAberta, setQueVemAberta] = useState(false);
  const { abertas, abrirOuFechar, aoMedir } = useAnteriores(rolagem);

  // Quem abre o Plano já viu que ele está pronto.
  const chave = chaveDoPlanoPronto(estado);
  useFocusEffect(
    useCallback(() => {
      if (chave) dispensarAviso(chave);
      return () => {
        sairDaTela();
        setRecado(null);
      };
    }, [chave, dispensarAviso, sairDaTela]),
  );

  const abrirTreino = (id: string) => navegar.abrirTreino(id, 'plano');
  const { objetivo, estaSemana, semanaQueVem, grafico, anteriores, grupos, notas, mudancas } = tela;
  return (
    <>
      <Tela testID="tela-plano" comTopo refDaRolagem={rolagem} topo={<AvisoDeErro />}>
        <Topo respiro={medidas.topo.respiroNoPlano} testID="alto-do-plano">
          {(confirmacao || recado) && (
            <Margem style={estilos.aviso}>
              <AvisoNoTopo
                confirmacao={confirmacao}
                recado={recado}
                aoDesfazer={pedirParaDesfazer}
              />
            </Margem>
          )}
          <Margem style={estilos.objetivo}>
            {objetivo.medida && <Medida {...objetivo.medida} />}
            {objetivo.titulo && (
              <Texto estilo="grandeCompacto" cabecalho>
                {objetivo.titulo}
              </Texto>
            )}
            <View style={estilos.dadosDoObjetivo}>
              <Texto>{objetivo.data}</Texto>
              {objetivo.meta && <Texto>{objetivo.meta}</Texto>}
              {objetivo.riscos && (
                <Texto estilo="apoio" cor="textoSecundario">
                  {objetivo.riscos}
                </Texto>
              )}
            </View>
            <Botao
              rotulo={tela.botao}
              testID="mudar-o-plano"
              variante="secundario"
              tamanho="compacto"
              aoTocar={() =>
                tela.concluido ? comecarPlanoNovo('objetivo') : folha.abrir({ tipo: 'mudarPlano' })
              }
            />
          </Margem>
        </Topo>
        {estaSemana && (
          <View style={estilos.secao} testID="esta-semana">
            <Margem style={estilos.tituloDaSemana}>
              <View style={estilos.titulos}>
                <Texto estilo="secao" cabecalho>
                  {PLANO.estaSemana}
                </Texto>
                <Texto estilo="textoForte">{estaSemana.progresso}</Texto>
              </View>
              <Texto estilo="apoio" cor="textoSecundario">
                {estaSemana.apoio}
              </Texto>
            </Margem>
            <LinhasDeDia linhas={estaSemana.dias} aoAbrir={abrirTreino} />
          </View>
        )}
        {semanaQueVem && (
          <View style={estilos.secao}>
            <LinhaDeLista
              testID="semana-que-vem"
              peso="secao"
              nome={PLANO.semanaQueVem}
              apoio={semanaQueVem.apoio}
              seta={queVemAberta ? 'recolher' : 'abrir'}
              aoTocar={() => setQueVemAberta(!queVemAberta)}
            />
            {queVemAberta && <LinhasDeDia linhas={semanaQueVem.dias} aoAbrir={abrirTreino} />}
          </View>
        )}
        <Margem style={estilos.secao}>
          <Texto estilo="secao" cabecalho>
            {PLANO.planoInteiro}
          </Texto>
          <LegendaDoVolume />
          <View style={estilos.grafico}>
            <GraficoDeVolume {...grafico} />
          </View>
        </Margem>
        {anteriores && (
          <View
            style={estilos.anteriores}
            onLayout={(evento) => aoMedir(evento.nativeEvent.layout.y)}
          >
            <LinhaDeLista
              testID="semanas-anteriores"
              peso="leve"
              nome={anteriores.titulo}
              apoio={anteriores.apoio}
              seta={abertas ? 'recolher' : 'abrir'}
              aoTocar={abrirOuFechar}
            />
            {abertas && <SemanasQuePassaram {...anteriores} aoAbrir={abrirTreino} />}
          </View>
        )}
        <SemanasPorFase grupos={grupos} aoAbrir={abrirTreino} />
        <Margem style={estilos.notas}>
          {notas.map((nota) => (
            <Texto key={nota} estilo="legenda" cor="textoSecundario">
              {nota}
            </Texto>
          ))}
        </Margem>
        <View style={estilos.secao}>
          <Margem>
            <Texto estilo="secao" cabecalho>
              {PLANO.mudancas}
            </Texto>
          </Margem>
          <LinhaDeLista
            testID="mudancas-no-plano"
            peso="leve"
            nome={mudancas.texto}
            apoio={mudancas.apoio ?? undefined}
            seta="avancar"
            aoTocar={() => navegar.abrirMudancas('plano')}
          />
        </View>
      </Tela>
      <FolhaDeMudanca {...folha.props} origem="plano" />
      {dialogo}
    </>
  );
}

type Rolagem = RefObject<ComponentRef<typeof ScrollView> | null>;

/** "Corri e não marquei" chega aqui com as semanas anteriores abertas e na altura da tela. */
function useAnteriores(rolagem: Rolagem) {
  const { anteriores } = useLocalSearchParams<{ anteriores?: string }>();
  const router = useRouter();
  const pedido = anteriores === 'abertas';
  const [pedidoAntes, setPedidoAntes] = useState(false);
  const [abertas, setAbertas] = useState(false);
  if (pedido !== pedidoAntes) {
    setPedidoAntes(pedido);
    if (pedido) setAbertas(true);
  }

  const altura = useRef<number | null>(null);
  const irAteLa = useRef(false);
  useEffect(() => {
    if (!pedido) return;
    if (altura.current === null) irAteLa.current = true;
    else rolagem.current?.scrollTo({ y: altura.current, animated: false });
    // O pedido vale uma vez: voltar ao Plano pela aba não rola de novo.
    router.setParams({ anteriores: '' });
  }, [pedido, router, rolagem]);

  return {
    abertas,
    abrirOuFechar: () => setAbertas(!abertas),
    aoMedir: (y: number) => {
      altura.current = y;
      if (irAteLa.current) rolagem.current?.scrollTo({ y, animated: false });
      irAteLa.current = false;
    },
  };
}

const estilos = StyleSheet.create({
  aviso: { marginTop: espaco[3] },
  objetivo: { paddingTop: 10 },
  dadosDoObjetivo: { marginTop: espaco[2], marginBottom: 14 },
  secao: { marginTop: espaco[6] },
  tituloDaSemana: { marginBottom: espaco[2] },
  titulos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: espaco[3],
  },
  grafico: { marginTop: 14 },
  anteriores: { marginTop: 14 },
  notas: { marginTop: espaco[4], gap: medidas.espaco[1] },
});
