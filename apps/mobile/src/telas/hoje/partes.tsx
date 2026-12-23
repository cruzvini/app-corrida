// O que ocupa o meio do Hoje: o treino, o descanso, o começo e o fim do plano.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  Botao,
  CampoDeFeito,
  FORA_DO_LEITOR,
  Icone,
  LinhaDeBloco,
  LinhaDoTreino,
  Margem,
  Medida,
  ParDeAcoes,
  SilhuetaDoPlano,
  Texto,
  TituloComSeta,
  Topo,
  TreinoNoTopo,
  type Trecho,
} from '../../componentes';
import type {
  AntesDoInicio,
  AtalhoDeTreino,
  CardDoTreino,
  Concluido,
  Descanso,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import { BOTOES, falar, HOJE, NOME_DA_SITUACAO } from '../../textos';

const SEM_TRECHOS: readonly Trecho[] = [];

type PropsDoTreino = {
  card: CardDoTreino;
  aoAbrir: () => void;
  aoMarcar: () => void;
  aoDesmarcar: () => void;
  aoMudar: () => void;
  aoVoltarParaOPlano: () => void;
};

export function TreinoDeHoje({
  card,
  aoAbrir,
  aoMarcar,
  aoDesmarcar,
  aoMudar,
  aoVoltarParaOPlano,
}: PropsDoTreino) {
  const { titulo, medida, apoio, corrida, blocos, nota, objetivo, situacao } = card;
  return (
    <View testID={`treino-de-hoje-${situacao}`}>
      <TreinoNoTopo
        // O treino de outro dia não herda a animação do anterior.
        key={card.id}
        trechos={corrida?.trechos ?? SEM_TRECHOS}
        situacao={situacao}
        aoTocar={aoAbrir}
        feito={
          <Margem style={estilos.feito}>
            <View testID="depois-de-feito">
              {card.texto && <Texto>{card.texto}</Texto>}
              {card.proximo && <Texto cor="textoSecundario">{card.proximo}</Texto>}
            </View>
            <View style={estilos.desmarcar}>
              <Botao
                rotulo={HOJE.desmarcar}
                variante="secundario"
                tamanho="compacto"
                aoTocar={aoDesmarcar}
              />
            </View>
          </Margem>
        }
        cabeca={
          <Pressable
            testID="abrir-treino"
            accessibilityRole="button"
            accessibilityLabel={card.rotuloDeAcessibilidade}
            onPress={aoAbrir}
            style={({ pressed }) => [
              estilos.cabeca,
              !medida && estilos.cabecaSemMedida,
              pressed && estilos.pressionado,
            ]}
          >
            {medida ? (
              <>
                <TituloComSeta titulo={titulo} seta={card.comSeta} />
                <Medida {...medida} apoio={apoio ?? undefined} />
              </>
            ) : (
              <Texto estilo="grande">{titulo}</Texto>
            )}
          </Pressable>
        }
      >
        {situacao === 'naoFeito' ? (
          <Margem style={estilos.naoFeito}>
            <View style={estilos.situacao}>
              <Icone nome="naoFeito" tamanho={espaco[6]} />
              <Texto estilo="secao">{NOME_DA_SITUACAO.naoFeito}</Texto>
            </View>
            {card.texto && <Texto>{card.texto}</Texto>}
            {card.podeVoltar && (
              <View style={estilos.voltar}>
                <Botao
                  rotulo={HOJE.voltarParaOPlano}
                  variante="secundario"
                  tamanho="compacto"
                  aoTocar={aoVoltarParaOPlano}
                />
              </View>
            )}
          </Margem>
        ) : (
          <Margem style={estilos.corpo}>
            {/* O rótulo do treino já diz os blocos: para o leitor de tela, eles seriam repetidos. */}
            <Pressable {...FORA_DO_LEITOR} focusable={false} onPress={aoAbrir}>
              {blocos.map((bloco, i) => (
                <LinhaDeBloco key={i} {...bloco} />
              ))}
              {objetivo?.meta && <Texto>{objetivo.meta}</Texto>}
              {objetivo && <Texto>{objetivo.conselho}</Texto>}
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
          </Margem>
        )}
      </TreinoNoTopo>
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
          <View style={{ flex: 1 }}>
            <Texto estilo="apoio" cor="textoSecundario">
              {proximo.rotulo}
            </Texto>
            <Texto estilo="tipo">{proximo.texto}</Texto>
          </View>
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
        <CampoDeFeito texto={dia.texto} />
      </Topo>
      <Margem style={estilos.botoesDoConcluido}>
        <Botao rotulo={HOJE.planoNovo} aoTocar={aoMontarNovo} testID="plano-novo" />
        <Botao rotulo={HOJE.verOQueTerminou} variante="secundario" aoTocar={aoVerOPlano} />
      </Margem>
    </View>
  );
}

const estilos = StyleSheet.create({
  cabeca: { paddingHorizontal: medidas.margemDaTela, gap: espaco[1] },
  /** Só outra atividade: a composição do descanso, com o nome longe do chão. */
  cabecaSemMedida: {
    paddingTop: espaco[6],
    paddingBottom: medidas.linhaDoTreino.acimaDoChao,
  },
  pressionado: { opacity: 0.6 },
  feito: { paddingTop: 18 },
  desmarcar: { marginTop: 14 },
  corpo: { paddingTop: espaco[2] },
  acoes: { marginTop: 10 },
  naoFeito: { paddingTop: 14, gap: espaco[2] },
  situacao: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  voltar: { marginTop: 6 },
  grande: { marginTop: 78, marginBottom: medidas.linhaDoTreino.acimaDoChao },
  grandeComAviso: { marginTop: espaco[3] },
  tituloComSobre: { gap: 6 },
  proximo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: medidas.margemDaTela,
  },
  mudarOPlano: { marginTop: espaco[2] },
  concluido: { paddingTop: 26, paddingBottom: 26 },
  botoesDoConcluido: { marginTop: 22, gap: medidas.botao.entre },
});
