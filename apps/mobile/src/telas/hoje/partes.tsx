// O que ocupa o meio do Hoje: o treino, o descanso, o começo e o fim do plano.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  Botao,
  CampoDoPlano,
  ComSituacao,
  FORA_DO_LEITOR,
  Icone,
  LinhaComAcoes,
  LinhaDeBloco,
  LinhaDoTreino,
  Link,
  Margem,
  Medida,
  NomeDaAtividade,
  ParDeAcoes,
  Registro,
  SilhuetaDoPlano,
  Texto,
  TituloComSeta,
  Topo,
  TreinoNoTopo,
  useSituacaoMostrada,
  type PosicaoDaSituacao,
  type Trecho,
} from '../../componentes';
import type {
  AntesDoInicio,
  AtalhoDeTreino,
  CardDoTreino,
  Concluido,
  Descanso,
  OutraAtividade,
  RegistroDaTela,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import { BOTOES, falar, HOJE, NOME_DA_SITUACAO, NOMES_DAS_SITUACOES } from '../../textos';

const SEM_TRECHOS: readonly Trecho[] = [];

type PropsDoTreino = {
  card: CardDoTreino;
  /** Para a tela rolar até a resposta. */
  posicao: PosicaoDaSituacao;
  aoAbrir: () => void;
  aoMarcar: () => void;
  aoDesmarcar: () => void;
  aoMudar: () => void;
  aoVoltarParaOPlano: () => void;
  aoRegistrar: () => void;
};

type PropsDoRegistro = {
  registro: RegistroDaTela | null;
  aoRegistrar: () => void;
  testID: string;
  /** "Desmarcar" ou "Voltar para o plano", ao lado do botão de registrar. */
  children?: ReactNode;
};

/** O que a pessoa contou e os dois botões, com o mesmo peso: registrar nunca é obrigatório. */
function RegistroComBotoes({ registro, aoRegistrar, testID, children }: PropsDoRegistro) {
  return (
    <>
      {(registro?.grupos || registro?.comentario) && (
        <View style={estilos.registro}>
          <Registro
            grupos={registro.grupos}
            comentario={registro.comentario}
            testID={`${testID}-registro`}
          />
        </View>
      )}
      <View style={estilos.botoesDoRegistro}>
        {registro && (
          <Botao
            {...registro.acao}
            variante="secundario"
            tamanho="compacto"
            aoTocar={aoRegistrar}
            testID={`${testID}-registrar`}
          />
        )}
        {children}
      </View>
    </>
  );
}

export function TreinoDeHoje({
  card,
  posicao,
  aoAbrir,
  aoMarcar,
  aoDesmarcar,
  aoMudar,
  aoVoltarParaOPlano,
  aoRegistrar,
}: PropsDoTreino) {
  const { titulo, medida, atividade, apoio, trechos, blocos, nota, objetivo, situacao, registro } =
    card;
  const { mostrada, animar, aoEncher } = useSituacaoMostrada(card.id, situacao);
  return (
    <View testID={`treino-de-hoje-${situacao}`}>
      <TreinoNoTopo
        // O treino de outro dia não herda a animação do anterior.
        key={card.id}
        trechos={trechos}
        atividade={atividade ?? undefined}
        situacao={situacao}
        mostrada={mostrada}
        aoEncher={aoEncher}
        aoTocar={aoAbrir}
        feito={
          <Margem style={estilos.feito}>
            <View testID="depois-de-feito" style={estilos.textosDoFeito}>
              {card.texto && <Texto>{card.texto}</Texto>}
              {card.proximo && <Texto>{card.proximo}</Texto>}
            </View>
            <RegistroComBotoes registro={registro} aoRegistrar={aoRegistrar} testID="treino">
              <Botao
                rotulo={HOJE.desmarcar}
                rotuloDeAcessibilidade={card.rotuloDeDesmarcar}
                variante="secundario"
                tamanho="compacto"
                aoTocar={aoDesmarcar}
                testID="desmarcar"
              />
            </RegistroComBotoes>
          </Margem>
        }
        cabeca={
          <Pressable
            testID="abrir-treino"
            accessibilityRole="button"
            accessibilityLabel={card.rotuloDeAcessibilidade}
            onPress={aoAbrir}
            style={({ pressed }) => [estilos.cabeca, pressed && estilos.pressionado]}
          >
            <ComSituacao
              situacao={situacao}
              mostrada={mostrada}
              animar={animar}
              nomes={NOMES_DAS_SITUACOES}
              posicao={posicao}
            >
              {medida ? (
                <>
                  <TituloComSeta titulo={titulo} seta={card.comSeta} />
                  <Medida
                    {...medida}
                    apoio={apoio ?? undefined}
                    soOEspacoDoApoio={situacao !== 'previsto'}
                  />
                </>
              ) : (
                <NomeDaAtividade nome={titulo} apoio={apoio ?? undefined} />
              )}
            </ComSituacao>
          </Pressable>
        }
      >
        {situacao === 'naoFeito' ? (
          <Margem style={estilos.naoFeito}>
            {card.texto && <Texto>{card.texto}</Texto>}
            <RegistroComBotoes registro={registro} aoRegistrar={aoRegistrar} testID="treino">
              {card.podeVoltar && (
                <Botao
                  rotulo={HOJE.voltarParaOPlano}
                  variante="secundario"
                  tamanho="compacto"
                  aoTocar={aoVoltarParaOPlano}
                />
              )}
            </RegistroComBotoes>
          </Margem>
        ) : (
          <Margem style={estilos.corpo}>
            {/* O rótulo do treino já diz os blocos: para o leitor de tela, eles seriam repetidos. */}
            <Pressable {...FORA_DO_LEITOR} focusable={false} onPress={aoAbrir}>
              {blocos.map((bloco, i) => (
                <LinhaDeBloco key={i} {...bloco} />
              ))}
              {objetivo?.map((linha) => (
                <Texto key={linha}>{linha}</Texto>
              ))}
              {nota && (
                <Texto estilo="apoio" cor="textoSecundario">
                  {nota}
                </Texto>
              )}
            </Pressable>
            <View style={estilos.acoes}>
              <ParDeAcoes
                principal={<Botao rotulo={HOJE.marcar} aoTocar={aoMarcar} testID="marcar" />}
                secundaria={
                  <Botao
                    rotulo={HOJE.mudar}
                    rotuloDeAcessibilidade={card.rotuloDeMudar}
                    variante="secundario"
                    aoTocar={aoMudar}
                    testID="mudar"
                  />
                }
              />
            </View>
            {/* Embaixo de "Marcar como feito", que não pode sair da primeira tela (UX-20). */}
            {registro && (
              <RegistroComBotoes registro={registro} aoRegistrar={aoRegistrar} testID="treino" />
            )}
          </Margem>
        )}
      </TreinoNoTopo>
    </View>
  );
}

type PropsDaOutra = {
  treino: OutraAtividade;
  aoAbrir: () => void;
  aoMarcar: () => void;
  aoDesmarcar: () => void;
  aoRegistrar: () => void;
};

/** A outra atividade do dia: marcar e desmarcar no mesmo lugar, e o registro embaixo do nome. */
export function OutraDoDia({ treino, aoAbrir, aoMarcar, aoDesmarcar, aoRegistrar }: PropsDaOutra) {
  const { id, nome, atividade, situacao, registro } = treino;
  const testID = `outra-${id}`;
  const feito = situacao === 'feito';
  return (
    <View style={estilos.outra}>
      <LinhaComAcoes
        nome={nome}
        testID={testID}
        {...(atividade ? { atividade } : null)}
        resposta={situacao === 'previsto' ? null : { situacao, texto: NOME_DA_SITUACAO[situacao] }}
        aoTocar={aoAbrir}
      >
        {situacao !== 'naoFeito' && (
          <Botao
            rotulo={feito ? HOJE.desmarcar : HOJE.marcarNaLinha}
            rotuloDeAcessibilidade={feito ? treino.rotuloDeDesmarcar : treino.rotuloDeMarcar}
            variante="secundario"
            tamanho="compacto"
            aoTocar={feito ? aoDesmarcar : aoMarcar}
            testID={`${testID}-${feito ? 'desmarcar' : 'marcar'}`}
          />
        )}
      </LinhaComAcoes>
      {registro && (
        <Margem>
          <View style={[estilos.registroDaOutra, atividade && estilos.depoisDoIcone]}>
            <Registro
              grupos={registro.grupos}
              comentario={registro.comentario}
              testID={`${testID}-registro`}
            />
            <Link {...registro.acao} aoTocar={aoRegistrar} testID={`${testID}-registrar`} />
          </View>
        </Margem>
      )}
    </View>
  );
}

type PropsDoGrande = {
  /** Antes do título, menor: "Seu plano começa". */
  sobre?: string;
  titulo: string;
  proximo: AtalhoDeTreino | null;
  /** Há um aviso em cima: o título sobe. */
  comAviso: boolean;
  aoAbrir: (id: string) => void;
  children?: ReactNode;
};

/** Descanso e antes do início: o título grande, o chão e o treino que vem. */
function DiaSemTreino({ sobre, titulo, proximo, comAviso, aoAbrir, children }: PropsDoGrande) {
  return (
    <View>
      <Topo>
        <Margem style={[estilos.grande, comAviso && estilos.grandeComAviso]}>
          {sobre ? (
            // Um cabeçalho só para o leitor de tela: a frase inteira.
            <View
              accessible
              accessibilityRole="header"
              accessibilityLabel={falar(`${sobre} ${titulo}`)}
              style={estilos.tituloComSobre}
            >
              <Texto estilo="tipo">{sobre}</Texto>
              <Texto estilo="grande">{titulo}</Texto>
            </View>
          ) : (
            <Texto estilo="grande">{titulo}</Texto>
          )}
        </Margem>
        <LinhaDoTreino trechos={SEM_TRECHOS} situacao="previsto" />
      </Topo>
      {proximo && (
        <Pressable
          testID="proximo-treino"
          accessibilityRole="button"
          accessibilityLabel={proximo.rotuloDeAcessibilidade}
          onPress={() => aoAbrir(proximo.id)}
          style={({ pressed }) => [estilos.proximo, pressed && estilos.pressionado]}
        >
          <Texto style={estilos.textoDoProximo}>{proximo.texto}</Texto>
          <Icone nome="avancar" tamanho={medidas.lista.seta} cor="textoSecundario" />
        </Pressable>
      )}
      {children}
    </View>
  );
}

export function DiaDeDescanso({
  dia,
  ...props
}: { dia: Descanso } & Pick<PropsDoGrande, 'comAviso' | 'aoAbrir'>) {
  return <DiaSemTreino titulo={dia.titulo} proximo={dia.proximo} {...props} />;
}

export function PlanoPorComecar({
  dia,
  aoMudarOPlano,
  ...props
}: {
  dia: AntesDoInicio;
  aoMudarOPlano: () => void;
} & Pick<PropsDoGrande, 'comAviso' | 'aoAbrir'>) {
  return (
    <DiaSemTreino sobre={dia.sobre} titulo={dia.titulo} proximo={dia.primeiro} {...props}>
      <Margem style={estilos.mudarOPlano}>
        <Botao
          rotulo={BOTOES.mudarOPlano}
          variante="secundario"
          tamanho="compacto"
          aoTocar={aoMudarOPlano}
        />
      </Margem>
    </DiaSemTreino>
  );
}

export function PlanoConcluido({
  dia,
  aoMontarNovo,
  aoVerOPlano,
}: {
  dia: Concluido;
  aoMontarNovo: () => void;
  aoVerOPlano: () => void;
}) {
  return (
    <View testID="plano-concluido">
      <Topo>
        <Margem style={estilos.concluido}>
          <Texto estilo="grande" cabecalho>
            {dia.titulo}
          </Texto>
        </Margem>
        <SilhuetaDoPlano previsto={dia.previsto} feito={dia.feito} />
        <CampoDoPlano texto={dia.texto} />
      </Topo>
      <Margem style={estilos.botoesDoConcluido}>
        <Botao rotulo={HOJE.planoNovo} aoTocar={aoMontarNovo} testID="plano-novo" />
        <Botao rotulo={HOJE.verOQueTerminou} variante="secundario" aoTocar={aoVerOPlano} />
      </Margem>
    </View>
  );
}

const estilos = StyleSheet.create({
  cabeca: { paddingHorizontal: medidas.margemDaTela },
  pressionado: { opacity: 0.6 },
  feito: { paddingTop: medidas.linhaDoTreino.acimaDoTexto },
  /** Com os 10 dos botões, dá 16 do texto até eles. */
  textosDoFeito: { gap: espaco[2], marginBottom: 6 },
  registro: { marginTop: espaco[2] },
  botoesDoRegistro: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  outra: { marginTop: 10 },
  registroDaOutra: { marginTop: -espaco[1] },
  /** Alinhado ao nome. A corrida que saiu do dia não tem ícone. */
  depoisDoIcone: { marginLeft: medidas.lista.icone + medidas.lista.vao },
  corpo: { paddingTop: espaco[2] },
  acoes: { marginTop: 10 },
  naoFeito: { paddingTop: medidas.linhaDoTreino.acimaDoTexto, gap: espaco[2] },
  grande: { marginTop: 78, marginBottom: medidas.linhaDoTreino.acimaDoChao },
  grandeComAviso: { marginTop: espaco[3] },
  tituloComSobre: { gap: 6 },
  proximo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 14,
    paddingHorizontal: medidas.margemDaTela,
  },
  textoDoProximo: { flexShrink: 1 },
  mudarOPlano: { marginTop: espaco[2] },
  concluido: { paddingTop: 26, paddingBottom: 26 },
  botoesDoConcluido: { marginTop: 22, gap: medidas.botao.entre },
});
