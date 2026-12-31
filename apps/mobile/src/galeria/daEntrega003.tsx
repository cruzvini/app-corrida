// Peças da entrega 003, na ordem do protótipo (docs/entregas/003-ajustes-da-validacao): o registro
// do treino e a mudança de plano. Só componentes; as telas do app são outras.
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AntesEDepois,
  Atalhos,
  BlocoDeAviso,
  Botao,
  CampoDeTempo,
  Divisoria,
  FolhaComoFoi,
  GrupoDeOpcoes,
  LinhaComAcoes,
  LinhaDeAssunto,
  LinhaDeMudanca,
  Link,
  ListaComDivisorias,
  Margem,
  MensagemDeErro,
  NavegacaoDoTopo,
  NomeDaAtividade,
  OpcaoDeEscolha,
  Registro,
  Rodape,
  RodapeDoEfeito,
  SituacaoNaBarra,
  Tela,
  Texto,
  Topo,
  TreinoNoTopo,
  type OpcaoDeMarcar,
  type RegistroNaFolha,
  type Situacao,
} from '../componentes';
import { espaco } from '../tema';
import { NOMES_DAS_SITUACOES } from '../textos';
import { nada } from './exemplos';

const COMENTARIO = 'Vento contra na volta. Segurei o ritmo e terminei inteiro.';

const compacto = (rotulo: string, aoTocar: () => void = nada) => (
  <Botao key={rotulo} rotulo={rotulo} variante="secundario" tamanho="compacto" aoTocar={aoTocar} />
);

// Como foi? --------------------------------------------------------------------------------------

const GRUPOS = (
  'Peito Costas Ombros Bíceps Tríceps Abdômen Quadríceps Posterior Glúteos Panturrilha'.split(
    ' ',
  ) as string[]
).map((rotulo): OpcaoDeMarcar<string> => ({ valor: rotulo.toLowerCase(), rotulo }));

const contar = (texto: string) => [...texto.trim()].length;

type PropsDaFolha = {
  treino?: string;
  comGrupos?: boolean;
  comentario?: string | null;
  grupos?: readonly string[];
  /** Salvar falha sempre. */
  falha?: boolean;
};

export function ComoFoi({
  treino = 'Leve 7,5 km, hoje',
  comGrupos = false,
  comentario = null,
  grupos = [],
  falha = false,
}: PropsDaFolha) {
  const [aberta, setAberta] = useState(true);
  const [salvo, setSalvo] = useState<RegistroNaFolha<string>>({ comentario, grupos });
  return (
    <Tela testID="peca">
      <Margem style={{ paddingTop: espaco[5], gap: espaco[3] }}>
        <Registro grupos={salvo.grupos.join(', ')} comentario={salvo.comentario} />
        {compacto('Abrir a folha', () => setAberta(true))}
      </Margem>
      <FolhaComoFoi
        aberta={aberta}
        treino={treino}
        salvo={salvo}
        grupos={comGrupos ? GRUPOS : null}
        limite={500}
        contar={contar}
        aoFechar={() => setAberta(false)}
        aoSalvar={(mudanca) => {
          if (!falha) setSalvo((antes) => ({ ...antes, ...mudanca }));
          return !falha;
        }}
      />
    </Tela>
  );
}

export const TEXTO_LONGO = `${'O percurso de sempre, com vento. '.repeat(13)}${COMENTARIO} E no fim ainda deu.`;

// O registro à vista ----------------------------------------------------------------------------

const FEITO = { situacao: 'feito', texto: 'Feito' } as const;
const NAO_FEITO = { situacao: 'naoFeito', texto: 'Não feito' } as const;

/** A outra atividade do dia e os pendentes, antes e depois da resposta. */
export function Respostas() {
  const [pendente, setPendente] = useState<typeof FEITO | typeof NAO_FEITO | null>(null);
  const pendentes = [
    { nome: 'Ontem, longão 11 km', resposta: pendente },
    { nome: 'Sexta, 26 fev, leve 7 km', resposta: FEITO },
    { nome: 'Segunda, 22 fev, leve 7 km', resposta: NAO_FEITO },
  ];
  return (
    <Tela testID="peca">
      <Margem style={{ paddingTop: espaco[5] }}>
        <Texto estilo="apoio" cor="textoSecundario">
          Próximo treino: quinta, limiar 7,5 km
        </Texto>
        <View style={{ marginTop: espaco[2] }}>
          <Registro comentario={`${COMENTARIO} ${COMENTARIO} ${COMENTARIO}`} />
        </View>
        <View style={estilos.botoes}>
          {compacto('Editar comentário')}
          {compacto('Desmarcar')}
        </View>
      </Margem>
      <View style={{ height: espaco[2] }} />
      <LinhaComAcoes nome="Superiores" atividade="musculacao" aoTocar={nada}>
        {compacto('Marcar')}
      </LinhaComAcoes>
      <LinhaComAcoes nome="Superiores" atividade="musculacao" resposta={FEITO} aoTocar={nada}>
        {compacto('Desmarcar')}
      </LinhaComAcoes>
      <Margem style={estilos.doRegistro}>
        <Registro grupos="Costas e posterior" />
        <Link rotulo="Editar registro" aoTocar={nada} />
      </Margem>
      <LinhaComAcoes nome="Natação" atividade="natacao" resposta={NAO_FEITO} aoTocar={nada} />
      <Margem style={{ marginTop: espaco[4] }}>
        <Texto estilo="secao" cabecalho>
          Você fez estes treinos?
        </Texto>
      </Margem>
      {pendentes.map(({ nome, resposta }) => (
        <LinhaComAcoes
          key={nome}
          nome={nome}
          leve
          resposta={resposta}
          respostaEmbaixo
          aoTocar={nada}
        >
          {resposta ? (
            compacto('Desmarcar', () => setPendente(null))
          ) : (
            <View style={estilos.fizOuNao}>
              {compacto('Fiz', () => setPendente(FEITO))}
              {compacto('Não fiz', () => setPendente(NAO_FEITO))}
            </View>
          )}
        </LinhaComAcoes>
      ))}
    </Tela>
  );
}

export function DetalheComRegistro({ situacao = 'feito' }: { situacao?: Situacao }) {
  return (
    <Tela
      testID="peca"
      comTopo
      topo={
        <NavegacaoDoTopo
          voltar={{ rotulo: 'Hoje', aoTocar: nada }}
          situacao={<SituacaoNaBarra situacao={situacao} nomes={NOMES_DAS_SITUACOES} />}
        />
      }
      rodape={
        <Rodape>
          <Botao rotulo="Desmarcar" variante="secundario" aoTocar={nada} />
        </Rodape>
      }
    >
      <TreinoNoTopo
        trechos={[]}
        atividade="musculacao"
        situacao={situacao}
        mostrada={situacao}
        cabeca={
          <Margem>
            <Texto estilo="apoioForte">Segunda, 22 fev</Texto>
            <NomeDaAtividade nome="Superiores" seta={false} />
          </Margem>
        }
      />
      <Margem style={{ marginTop: espaco[5] }}>
        <Texto estilo="secao" cabecalho>
          Como foi?
        </Texto>
        <View style={{ height: 6 }} />
        <Registro
          inteiro
          grupos="Costas e posterior"
          comentario="Aumentei a carga na remada. Lombar reclamou um pouco na última série, então parei antes."
        />
        <View style={{ height: espaco[3] }} />
        {compacto('Editar registro')}
        <View style={{ height: espaco[6] }} />
        <Texto estilo="secao" cabecalho>
          Como fazer
        </Texto>
        <Texto>
          Exercícios de puxar e empurrar, com carga que permita terminar todas as séries.
        </Texto>
      </Margem>
    </Tela>
  );
}

// Mudar o plano ----------------------------------------------------------------------------------

const RECOMECA = 'O plano recomeça na semana 1, hoje.';
const CONTINUA = 'O plano continua de onde está.';

export function MudarOPlano({ mudou = false }: { mudou?: boolean }) {
  return (
    <Tela
      testID="peca"
      topo={<NavegacaoDoTopo voltar={{ rotulo: 'Plano', aoTocar: nada }} />}
      rodape={
        mudou && (
          <RodapeDoEfeito tipo="recomeca" efeito={RECOMECA}>
            <Botao rotulo="Ver o que muda" aoTocar={nada} />
          </RodapeDoEfeito>
        )
      }
    >
      <Margem style={estilos.titulo}>
        <Texto estilo="titulo" cabecalho>
          Mudar o plano
        </Texto>
        <Texto estilo="apoio" cor="textoSecundario">
          Toque no que quer mudar. Nada vale antes de você confirmar.
        </Texto>
      </Margem>
      <ListaComDivisorias fioEmCima>
        <LinhaDeMudanca
          rotulo="Objetivo"
          destaque
          valor={mudou ? '10 km em menos tempo' : 'Completar 10 km'}
          antes={mudou ? 'Completar 10 km' : null}
          aoTocar={nada}
        />
        <LinhaDeMudanca rotulo="Data do objetivo" valor="Domingo, 11 abr" aoTocar={nada} />
        <LinhaDeMudanca
          rotulo={mudou ? 'Tempo recente e meta' : 'Tempo recente'}
          valor={mudou ? '5 km em 28:00. Meta de 56:50' : '5 km em 28:00'}
          aoTocar={nada}
        />
        <LinhaDeMudanca
          rotulo="Corridas e outras atividades"
          valor="3 corridas, superiores 2 vezes"
          aoTocar={nada}
        />
        <LinhaDeMudanca
          testID="corrida-hoje"
          rotulo="Sua corrida hoje"
          valor="Iniciante, corrida mais longa de 8 km, 34 anos"
          aoTocar={nada}
        />
      </ListaComDivisorias>
      <Margem style={estilos.soEstaSemana}>
        <Texto estilo="secao" cabecalho>
          Só esta semana
        </Texto>
      </Margem>
      <ListaComDivisorias fioEmCima>
        <LinhaDeMudanca
          testID="semana-mais-leve"
          valor="Deixar a semana mais leve"
          nota={
            mudou
              ? 'Confirme ou descarte antes o que você mudou.'
              : 'As corridas até domingo ficam 30% menores.'
          }
          inativa={mudou}
          aoTocar={nada}
        />
      </ListaComDivisorias>
      <Margem style={{ marginTop: 14 }}>
        <Texto estilo="apoio" cor="textoSecundario">
          Para mudar um treino só, toque nele e em Mudar treino.
        </Texto>
      </Margem>
    </Tela>
  );
}

const DISTANCIAS = ['5 km', '10 km', '21,1 km', '42,2 km', 'Outra'].map((rotulo) => ({
  valor: rotulo,
  rotulo,
}));

type PropsDoObjetivo = { tempo?: 'informado' | 'oferta' | 'aberto'; risco?: boolean };

export function Objetivo({ tempo = 'informado', risco = false }: PropsDoObjetivo) {
  const [distancia, setDistancia] = useState(risco ? '21,1 km' : '10 km');
  const [meta, setMeta] = useState('5650');
  const [informando, setInformando] = useState(tempo === 'aberto');
  const [algarismos, setAlgarismos] = useState('');
  const [trocou, setTrocou] = useState(false);
  const distancias = (
    <Atalhos rotulo="Distância" opcoes={DISTANCIAS} valor={distancia} aoEscolher={setDistancia} />
  );
  return (
    <Tela
      testID="peca"
      topo={<NavegacaoDoTopo voltar={{ rotulo: 'Mudar o plano', aoTocar: nada }} />}
      rodape={
        <RodapeDoEfeito
          tipo={trocou ? 'continua' : 'recomeca'}
          efeito={trocou ? CONTINUA : RECOMECA}
        >
          <Botao rotulo="Ver o que muda" aoTocar={() => setTrocou(!trocou)} />
        </RodapeDoEfeito>
      }
    >
      <Margem style={estilos.titulo}>
        <Texto estilo="titulo" cabecalho>
          Qual é o seu objetivo?
        </Texto>
      </Margem>
      <GrupoDeOpcoes rotulo="Qual é o seu objetivo?">
        <OpcaoDeEscolha
          titulo="Completar uma distância"
          apoio="Os primeiros 5 km, uma meia maratona."
          marcada={risco}
          aoEscolher={nada}
          compacta
        >
          {distancias}
        </OpcaoDeEscolha>
        <OpcaoDeEscolha
          titulo="Melhorar o tempo numa distância"
          apoio="Com data marcada, para uma prova ou um teste."
          marcada={!risco}
          aoEscolher={nada}
          compacta
        >
          {distancias}
        </OpcaoDeEscolha>
        <OpcaoDeEscolha
          titulo="Sem objetivo definido"
          apoio="Só correr com regularidade."
          marcada={false}
          aoEscolher={nada}
          compacta
        />
      </GrupoDeOpcoes>
      <Divisoria deBorda />
      <ListaComDivisorias>
        <LinhaDeAssunto
          testID="data"
          rotulo="Data do objetivo"
          valor={trocou ? 'Domingo, 18 abr' : 'Domingo, 11 abr'}
          nota={trocou ? 'A do seu plano é 11 abr.' : 'É a data que o seu plano já tem.'}
          link={
            trocou ? { rotulo: 'Voltar para 11 abr', aoTocar: () => setTrocou(false) } : undefined
          }
          acao={{
            rotulo: 'Trocar',
            rotuloDeAcessibilidade: 'Trocar a data do objetivo',
            aoTocar: () => setTrocou(true),
          }}
        />
        {!risco && tempo === 'informado' && (
          <View>
            <LinhaDeAssunto
              testID="tempo"
              rotulo="Tempo recente"
              valor="5 km em 28:00"
              acao={{
                rotulo: 'Trocar',
                rotuloDeAcessibilidade: 'Trocar o tempo recente',
                aoTocar: nada,
              }}
            />
            <Margem style={{ paddingTop: 6 }}>
              <CampoDeTempo rotulo="Sua meta para 10 km" algarismos={meta} aoMudar={setMeta} />
              <View style={{ height: espaco[2] }} />
              <Texto estilo="apoio" cor="textoSecundario">
                Sugestão: hoje você faria em cerca de 58:20.
              </Texto>
            </Margem>
          </View>
        )}
        {!risco && tempo !== 'informado' && !informando && (
          <LinhaDeAssunto
            testID="oferta"
            valor="Tempo recente, opcional"
            nota="Com ele, cada treino vem com o pace, e o app sugere uma meta. Sem ele, valem o esforço e a zona."
            acao={{
              rotulo: 'Informar',
              rotuloDeAcessibilidade: 'Informar tempo recente',
              aoTocar: () => setInformando(true),
            }}
          />
        )}
        {informando && (
          <Margem style={{ paddingTop: 14 }}>
            <CampoDeTempo
              rotulo="Tempo recente em 5 km"
              algarismos={algarismos}
              aoMudar={setAlgarismos}
              erro={algarismos.length === 3 ? 'Complete os segundos, como 28:07.' : null}
              testID="tempo-recente"
            />
            <Link rotulo="Seguir sem o tempo" aoTocar={() => setInformando(false)} />
          </Margem>
        )}
      </ListaComDivisorias>
      {risco && (
        <Margem>
          <BlocoDeAviso
            risco
            titulo="Prazo curto para 21,1 km"
            texto="Em 6 semanas não dá para chegar lá subindo aos poucos, e subir rápido aumenta o risco de lesão."
            acoes={[
              { rotulo: '21,1 km até 20 jun', aoTocar: nada },
              { rotulo: '10 km até 11 abr', aoTocar: nada },
            ]}
          />
        </Margem>
      )}
    </Tela>
  );
}

const DIAS_QUE_MUDAM = [
  ['Hoje', 1, 'Leve 7,5 km', 'Leve 5 km'],
  ['Qui', 4, 'Limiar 7,5 km', 'Intervalado 6 km'],
] as const;

export function Previa({ recomeca = false }: { recomeca?: boolean }) {
  return (
    <Tela
      testID="peca"
      topo={
        <NavegacaoDoTopo
          voltar={{ rotulo: recomeca ? 'Objetivo' : 'Tempo recente', aoTocar: nada }}
        />
      }
      rodape={
        <Rodape>
          <Botao rotulo={recomeca ? 'Recomeçar o plano' : 'Usar este tempo'} aoTocar={nada} />
          <Botao rotulo="Mudar outra coisa" variante="secundario" aoTocar={nada} />
        </Rodape>
      }
    >
      <Margem style={estilos.tituloDaPrevia}>
        <Texto estilo="titulo" cabecalho>
          {recomeca ? 'O plano recomeça hoje' : 'O plano continua de onde está'}
        </Texto>
        <Texto estilo="apoio" cor="textoSecundario">
          {recomeca
            ? 'A contagem volta para a semana 1, mas você não volta do zero: o primeiro longão é de 8 km, a partir do que você já corre. O que você já fez fica no Plano, em Semanas anteriores.'
            : 'As corridas que faltam ganham pace. Os dias e as distâncias não mudam.'}
        </Texto>
      </Margem>
      <ListaComDivisorias fioEmCima>
        {recomeca ? (
          <LinhaDeMudanca rotulo="Objetivo" antes="Completar 10 km" valor="10 km em menos tempo" />
        ) : (
          <LinhaDeMudanca rotulo="Tempo recente" antes="Não informado" valor="5 km em 28:00" />
        )}
        {recomeca && <LinhaDeMudanca rotulo="Meta" valor="56:50" />}
        <LinhaDeMudanca rotulo="Pace do leve" antes="Sem pace" valor="6:45 a 7:35/km" />
        {recomeca && (
          <Margem style={{ paddingVertical: espaco[3] }}>
            <Texto estilo="apoio" cor="textoSecundario">
              Não muda: a data, as corridas por semana e as outras atividades.
            </Texto>
          </Margem>
        )}
      </ListaComDivisorias>
      {recomeca && (
        <>
          <Margem style={{ marginTop: 10 }}>
            <Texto estilo="textoForte" cabecalho>
              Semana 1, 1 a 7 mar
            </Texto>
          </Margem>
          <AntesEDepois
            dias={DIAS_QUE_MUDAM.map(([dia, numero, antes, depois]) => ({
              chave: dia,
              dia,
              numero,
              antes: { texto: antes },
              depois: { texto: depois },
              rotuloDeAcessibilidade: `${dia}, ${numero}. Antes: ${antes}. Depois: ${depois}`,
            }))}
          />
        </>
      )}
    </Tela>
  );
}

/** Tarja e bloco de risco no topo e no chão (seção 1 do Design). */
export function Alertas() {
  const risco = (
    <BlocoDeAviso
      risco
      titulo="Prazo curto para 21,1 km"
      texto="Em 6 semanas não dá para chegar lá subindo aos poucos, e subir rápido aumenta o risco de lesão."
      acoes={[
        { rotulo: '21,1 km até 20 jun', aoTocar: nada },
        { rotulo: '10 km até 11 abr', aoTocar: nada },
      ]}
    />
  );
  return (
    <Tela testID="peca" comTopo>
      <Topo respiro={espaco[4]}>
        <Margem>
          <MensagemDeErro texto="Não consegui salvar. Tente de novo." />
          <View style={{ height: espaco[3] }} />
          {risco}
        </Margem>
      </Topo>
      <Margem style={{ paddingTop: espaco[4], gap: espaco[4] }}>
        <CampoDeTempo
          rotulo="Tempo"
          algarismos="287"
          aoMudar={nada}
          erro="Complete os segundos, como 28:07."
        />
        {risco}
        <BlocoDeAviso
          texto="Pronto. O plano recomeça hoje."
          acoes={[{ rotulo: 'Desfazer', aoTocar: nada }]}
        />
      </Margem>
    </Tela>
  );
}

export const pecasDaEntrega003 = {
  comoFoi: () => <ComoFoi treino="Superiores, hoje" comGrupos grupos={['costas', 'posterior']} />,
  comoFoiComentado: () => (
    <ComoFoi treino="Superiores, hoje" comGrupos grupos={['costas']} comentario={COMENTARIO} />
  ),
  comoFoiCorrida: () => <ComoFoi comentario={COMENTARIO} />,
  comoFoiVazio: () => <ComoFoi />,
  comoFoiLimite: () => <ComoFoi comentario={TEXTO_LONGO} />,
  comoFoiNaoSalva: () => <ComoFoi falha />,
  respostas: Respostas,
  detalheComRegistro: () => <DetalheComRegistro />,
  mudarOPlano: () => <MudarOPlano />,
  mudarOPlanoMudou: () => <MudarOPlano mudou />,
  objetivo: () => <Objetivo />,
  objetivoSemTempo: () => <Objetivo tempo="oferta" />,
  objetivoInformando: () => <Objetivo tempo="aberto" />,
  objetivoComRisco: () => <Objetivo risco />,
  previaRecomeca: () => <Previa recomeca />,
  previaContinua: () => <Previa />,
  alertas: Alertas,
} as const satisfies Record<string, () => ReactNode>;

const estilos = StyleSheet.create({
  titulo: { marginTop: espaco[1], marginBottom: espaco[3], gap: 2 },
  tituloDaPrevia: { marginTop: espaco[1], marginBottom: 14, gap: 6 },
  soEstaSemana: { marginTop: espaco[5], marginBottom: espaco[2] },
  botoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  fizOuNao: { flexDirection: 'row', gap: espaco[2] },
  // Alinhado ao nome, depois do ícone.
  doRegistro: { marginLeft: 34, marginTop: -espaco[1] },
});
