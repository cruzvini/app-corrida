// As telas do protótipo montadas só com os componentes, uma por peça. Serve para comparar lado a
// lado com os protótipos em docs/entregas/; não são as telas do app.
import { useCallback, useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AntesEDepois,
  Atalhos,
  BarraDeAbas,
  BlocoDeAviso,
  BlocoNoDetalhe,
  Botao,
  CampoDoPlano,
  ComSituacao,
  CampoDeNumero,
  CampoDeTempo,
  Contador,
  DataESemana,
  Dialogo,
  FaixaDeSemanas,
  Folha,
  FolhaDeData,
  GraficoDeVolume,
  GrupoDeOpcoes,
  Icone,
  LegendaDoVolume,
  LinhaComAcoes,
  LinhaDaMarca,
  LinhaDeBloco,
  LinhaDeDado,
  LinhaDeLista,
  LinhaDeResposta,
  LinhaDoTreino,
  Link,
  ListaComDivisorias,
  Margem,
  Medida,
  MensagemDeErro,
  NavegacaoDoTopo,
  NomeDaAtividade,
  OpcaoDeEscolha,
  ParDeAcoes,
  Progresso,
  Raias,
  Rodape,
  SilhuetaDoPlano,
  SituacaoNaBarra,
  Tela,
  Texto,
  TituloComSeta,
  Topo,
  TreinoNoTopo,
  useSituacaoMostrada,
  type Atividade,
  type Situacao,
} from '../componentes';
import { espaco, medidas, useTheme } from '../tema';
import { DIALOGOS, NOMES_DAS_SITUACOES, PASSO_CORRIDA, PASSO_OBJETIVO, PERFIL } from '../textos';
import { ROTULOS_DAS_RAIAS } from '../textos/nomesCurtos';
import { pecasDaEntrega003 } from './daEntrega003';
import * as ex from './exemplos';

const { nada } = ex;

// Partes que se repetem ------------------------------------------------------------------------

function Abas({ atual, dia }: { atual: 0 | 1 | 2; dia: number }) {
  const props = {
    state: {
      index: atual,
      routes: ['plano', 'index', 'perfil'].map((name) => ({ key: name, name })),
    },
    emitter: { emit: () => ({ defaultPrevented: false }) },
    navigateToTab: nada,
    diaDoMes: dia,
  } as unknown as ComponentProps<typeof BarraDeAbas>;
  return <BarraDeAbas {...props} />;
}

const PACES = {
  bemLeve: '7:20 a 8:10/km',
  leve: '6:45 a 7:35/km',
  moderado: '6:10 a 6:40/km',
  forte: '5:50 a 6:10/km',
  muitoForte: '5:25 a 5:40/km',
};

type Bloco = ComponentProps<typeof LinhaDeBloco>;

const bemLeve = (nome: string): Bloco => ({ nome, valor: 'Bem leve', tipoDoValor: 'apagado' });
const comPace = (nome: string, valor: string, zona: string, apoio?: string): Bloco => ({
  nome,
  valor,
  zona,
  apoio,
});
const semPace = (nome: string, valor: string, zona: string, apoio?: string): Bloco => ({
  ...comPace(nome, valor, zona, apoio),
  tipoDoValor: 'palavra',
});

const BLOCOS = {
  leve: [
    bemLeve('Aquecimento 1 km'),
    comPace('Leve 3,5 km', PACES.leve, 'zona 2'),
    bemLeve('Desaquecimento 0,5 km'),
  ],
  progressivo: [
    bemLeve('Aquecimento 1 km'),
    comPace('Leve 1,5 km', PACES.leve, 'zona 2'),
    comPace('Moderado 2 km', PACES.moderado, 'zona 3'),
    comPace('Forte 1 km', PACES.forte, 'zona 4'),
    bemLeve('Desaquecimento 0,5 km'),
  ],
  progressivoSemPace: [
    bemLeve('Aquecimento 1 km'),
    semPace('Leve 1,5 km', 'Dá para conversar', 'zona 2'),
    semPace('Moderado 2 km', 'Frases curtas', 'zona 3'),
    semPace('Forte 1 km', 'Só palavras soltas', 'zona 4'),
    bemLeve('Desaquecimento 0,5 km'),
  ],
  limiarSemPace: [
    bemLeve('Aquecimento 1,5 km'),
    semPace('Leve 1,5 km', 'Dá para conversar', 'zona 2'),
    semPace('3 × 1 km', 'Só palavras soltas', 'zona 4', 'Forte, com trote de 250 m entre elas'),
    bemLeve('Desaquecimento 1 km'),
  ],
  intervalado: [
    bemLeve('Aquecimento 1,5 km'),
    comPace('Leve 1,3 km', PACES.leve, 'zona 2'),
    comPace('3 × 800 m', PACES.muitoForte, 'zona 5', 'Muito forte, com trote de 400 m entre elas'),
    bemLeve('Desaquecimento 1 km'),
  ],
  caminhada: [
    { nome: 'Caminhada 5 min' },
    {
      nome: 'Corra 1 min, caminhe 2 min, 8 vezes',
      apoio: 'Correndo: leve, dá para conversar, zona 2',
    },
    { nome: 'Caminhada 5 min' },
  ],
} as const satisfies Record<string, readonly Bloco[]>;

function Acoes({ aoMarcar = nada }: { aoMarcar?: () => void }) {
  return (
    <ParDeAcoes
      principal={<Botao rotulo="Marcar como feito" aoTocar={aoMarcar} testID="marcar" />}
      secundaria={<Botao rotulo="Mudar treino" variante="secundario" aoTocar={nada} />}
    />
  );
}

/** A faixa encosta embaixo, 10 acima da barra, quando sobra tela. */
function FaixaEmbaixo({
  situacao = 'previsto',
  soMusculacao = false,
}: {
  situacao?: Situacao;
  soMusculacao?: boolean;
}) {
  const marca = situacao === 'previsto' ? undefined : situacao;
  const semanaEm = useCallback(
    (posicao: number) => ex.semanaDoExemplo(posicao, { marca, soMusculacao }),
    [marca, soMusculacao],
  );
  return (
    <View style={estilos.faixaEmbaixo}>
      <FaixaDeSemanas
        aoAbrir={{
          titulo: ex.TITULO_DA_ABERTURA,
          dias: ex.diasDaAbertura({ marca, soMusculacao }),
        }}
        quantas={ex.SEMANAS}
        posicaoDeHoje={ex.POSICAO_DE_HOJE}
        semanaEm={semanaEm}
      />
    </View>
  );
}

type PropsDoHoje = {
  tipo?: string;
  numero?: string;
  unidade?: string;
  apoio?: string;
  corrida?: ex.Corrida;
  situacao?: Situacao;
  blocos?: readonly Bloco[];
  aviso?: ReactNode;
  depoisDosBotoes?: ReactNode;
  sobre?: ReactNode;
};

function Hoje({
  tipo = 'Progressivo',
  numero = '6',
  unidade = 'km',
  apoio = 'cerca de 41 min',
  corrida = ex.progressivo,
  situacao: inicial = 'previsto',
  blocos = BLOCOS.progressivo,
  aviso,
  depoisDosBotoes,
  sobre,
}: PropsDoHoje) {
  const [situacao, setSituacao] = useState(inicial);
  const { mostrada, animar, aoEncher } = useSituacaoMostrada('peca', situacao);
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca" comTopo respiroNoFim={10}>
        <TreinoNoTopo
          trechos={corrida.trechos}
          situacao={situacao}
          mostrada={mostrada}
          aoEncher={aoEncher}
          cabeca={
            <Margem style={{ paddingTop: 6 }}>
              <DataESemana data="Segunda, 1 mar" semana="Semana 9 de 14, fase específica" />
              {aviso && <View style={{ marginVertical: espaco[3] }}>{aviso}</View>}
              {!aviso && <View style={{ height: espaco[2] }} />}
              <ComSituacao
                situacao={situacao}
                mostrada={mostrada}
                animar={animar}
                nomes={NOMES_DAS_SITUACOES}
              >
                <TituloComSeta titulo={tipo} />
                <Medida
                  numero={numero}
                  unidade={unidade}
                  apoio={apoio}
                  soOEspacoDoApoio={situacao !== 'previsto'}
                />
              </ComSituacao>
            </Margem>
          }
          feito={
            <Margem style={{ paddingTop: 18 }}>
              <View style={{ gap: espaco[2] }}>
                <Texto>Na semana: 2 de 4 corridas, 12 de 29 km.</Texto>
                <Texto>Próximo treino: sexta, leve 6 km</Texto>
              </View>
              <View style={{ marginTop: espaco[4] }}>
                <Botao
                  rotulo="Desmarcar"
                  variante="secundario"
                  tamanho="compacto"
                  aoTocar={() => setSituacao('previsto')}
                />
              </View>
            </Margem>
          }
        >
          {situacao === 'naoFeito' ? (
            <Margem style={{ paddingTop: 18, gap: espaco[2] }}>
              <Texto>Tudo bem. O próximo é sexta, leve 6 km.</Texto>
              <View style={{ marginTop: 6 }}>
                <Botao
                  rotulo="Voltar para o plano"
                  variante="secundario"
                  tamanho="compacto"
                  aoTocar={nada}
                />
              </View>
            </Margem>
          ) : (
            <Margem style={{ paddingTop: 8 }}>
              {blocos.map((bloco, i) => (
                <LinhaDeBloco key={i} {...bloco} />
              ))}
              <View style={{ height: 10 }} />
              <Acoes aoMarcar={() => setSituacao('feito')} />
            </Margem>
          )}
        </TreinoNoTopo>
        {depoisDosBotoes}
        <FaixaEmbaixo situacao={situacao} />
      </Tela>
      <Abas atual={1} dia={1} />
      {sobre}
    </View>
  );
}

function Pendente() {
  return (
    <View style={{ paddingTop: espaco[5] }}>
      <Margem>
        <Texto estilo="tipo" cabecalho>
          Você fez este treino?
        </Texto>
      </Margem>
      <LinhaComAcoes nome="Segunda, leve 7 km" leve aoTocar={nada}>
        <Botao rotulo="Fiz" variante="secundario" tamanho="compacto" aoTocar={nada} />
        <Botao rotulo="Não fiz" variante="secundario" tamanho="compacto" aoTocar={nada} />
      </LinhaComAcoes>
    </View>
  );
}

// Setup ----------------------------------------------------------------------------------------

function Passo({
  passo,
  total = 5,
  children,
  secundario,
}: {
  passo: number;
  total?: number;
  children: ReactNode;
  secundario?: string;
}) {
  return (
    <Tela
      testID="peca"
      topo={
        <>
          <NavegacaoDoTopo
            voltar={{ rotulo: 'Voltar', aoTocar: nada }}
            direita={`${passo} de ${total}`}
          />
          <Progresso passo={passo} total={total} />
        </>
      }
      rodape={
        <Rodape>
          <Botao rotulo="Continuar" aoTocar={nada} />
          {secundario && <Botao rotulo={secundario} variante="secundario" aoTocar={nada} />}
        </Rodape>
      }
    >
      {children}
    </Tela>
  );
}

const DISTANCIAS = ['5 km', '10 km', '21,1 km', '42,2 km', 'Outra'].map((rotulo) => ({
  valor: rotulo,
  rotulo,
}));

function S1() {
  const [opcao, setOpcao] = useState('completar');
  const [distancia, setDistancia] = useState('21,1 km');
  const campos = (
    <Atalhos rotulo="Distância" opcoes={DISTANCIAS} valor={distancia} aoEscolher={setDistancia} />
  );
  return (
    <Tela
      testID="peca"
      comTopo
      topo={
        <>
          <View style={estilos.marca}>
            <Texto estilo="titulo">Live Run</Texto>
            <Texto estilo="apoio" cor="textoSecundario">
              1 de 5
            </Texto>
          </View>
          <LinhaDaMarca />
          <Progresso passo={1} total={5} />
        </>
      }
      rodape={
        <Rodape>
          <Botao rotulo="Continuar" aoTocar={nada} />
        </Rodape>
      }
    >
      <Margem style={{ paddingTop: 22, gap: espaco[2] }}>
        <Texto estilo="titulo" cabecalho>
          Qual é o seu objetivo?
        </Texto>
        <Texto estilo="apoio" cor="textoSecundario">
          {PASSO_OBJETIVO.apoio}
        </Texto>
      </Margem>
      <View style={{ height: 20 }} />
      <GrupoDeOpcoes rotulo="Qual é o seu objetivo?">
        <OpcaoDeEscolha
          titulo="Completar uma distância"
          apoio="Os primeiros 5 km, uma meia maratona."
          marcada={opcao === 'completar'}
          aoEscolher={() => setOpcao('completar')}
        >
          {campos}
        </OpcaoDeEscolha>
        <OpcaoDeEscolha
          titulo="Melhorar o tempo numa distância"
          apoio="Com data marcada, para uma prova ou um teste."
          marcada={opcao === 'melhorar'}
          aoEscolher={() => setOpcao('melhorar')}
        >
          {campos}
        </OpcaoDeEscolha>
        <OpcaoDeEscolha
          titulo="Sem objetivo definido"
          apoio="Só correr com regularidade."
          marcada={opcao === 'sem'}
          aoEscolher={() => setOpcao('sem')}
        />
      </GrupoDeOpcoes>
    </Tela>
  );
}

const NIVEIS = [
  ['Começando do zero', 'Não corre, ou ainda não passa de 5 minutos sem parar.'],
  ['Iniciante', 'Até 2 corridas por semana. 5 km sem parar ainda é difícil.'],
  ['Intermediário', '2 ou 3 corridas por semana. Já corre 5 km sem parar.'],
  [
    'Avançado',
    '3 ou mais corridas por semana há meses. Faz 10 km com conforto e já treinou ritmo.',
  ],
] as const;

function S2() {
  const [nivel, setNivel] = useState('Intermediário');
  const [longa, setLonga] = useState('8');
  const [idade, setIdade] = useState('');
  return (
    <Passo passo={2}>
      <Margem style={{ paddingTop: 24, gap: 6, paddingBottom: 14 }}>
        <Texto estilo="titulo" cabecalho>
          Como você corre hoje?
        </Texto>
        <Texto estilo="apoio" cor="textoSecundario">
          Na dúvida entre dois, fique com o mais leve.
        </Texto>
      </Margem>
      <GrupoDeOpcoes rotulo="Como você corre hoje?">
        {NIVEIS.map(([titulo, apoio]) => (
          <OpcaoDeEscolha
            key={titulo}
            titulo={titulo}
            apoio={apoio}
            marcada={nivel === titulo}
            aoEscolher={() => setNivel(titulo)}
            camposNoTexto
          >
            {titulo !== 'Começando do zero' && (
              <CampoDeNumero
                rotulo="Sua corrida mais longa nas últimas 4 semanas"
                unidade="km"
                unidadeFalada="quilômetros"
                valor={longa}
                aoMudar={setLonga}
                testID="corrida-mais-longa"
                ajuda={PASSO_CORRIDA.ajudaDaMaisLonga}
              />
            )}
          </OpcaoDeEscolha>
        ))}
      </GrupoDeOpcoes>
      <Margem style={{ paddingTop: espaco[6] }}>
        <CampoDeNumero
          rotulo="Sua idade"
          unidade="anos"
          casas={0}
          valor={idade}
          aoMudar={setIdade}
          testID="idade"
          erro={idade === '' ? 'Informe a sua idade.' : null}
          ajuda="Antes dos 18 e a partir dos 60, o plano descansa mais vezes."
        />
      </Margem>
    </Passo>
  );
}

function S3() {
  const [corridas, setCorridas] = useState(4);
  const [superiores, setSuperiores] = useState(2);
  const [inferiores, setInferiores] = useState(1);
  return (
    <Passo passo={3}>
      <Margem style={{ paddingTop: 24 }}>
        <Texto estilo="titulo" cabecalho>
          Quantas corridas por semana?
        </Texto>
        <View style={{ height: 18 }} />
        <Atalhos
          rotulo="Corridas por semana"
          formato="numeros"
          opcoes={[1, 2, 3, 4, 5, 6, 7].map((n) => ({
            valor: n,
            rotulo: String(n),
            rotuloDeAcessibilidade: `${n} corridas por semana`,
          }))}
          valor={corridas}
          aoEscolher={setCorridas}
          testID="corridas"
        />
        <View style={{ height: 12 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          O plano escolhe os dias. Depois, dá para mudar qualquer treino de dia.
        </Texto>
        <View style={{ height: 30 }} />
        <Texto estilo="secao" cabecalho>
          Outras atividades, se você faz
        </Texto>
        <View style={{ height: 4 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          Elas entram na semana para as pernas não chegarem cansadas nos treinos puxados.
        </Texto>
        <View style={estilos.quebra}>
          {['Natação', 'Ciclismo', 'Funcional', 'Esporte com bola', 'Ioga ou pilates'].map(
            (rotulo) => (
              <Botao
                key={rotulo}
                rotulo={rotulo}
                rotuloDeAcessibilidade={`Adicionar ${rotulo}`}
                icone="mais"
                variante="secundario"
                tamanho="compacto"
                aoTocar={nada}
              />
            ),
          )}
        </View>
        <View style={{ height: 16 }} />
        <Texto estilo="textoForte">Musculação</Texto>
        <Contador
          rotulo="Superiores"
          valor={superiores}
          maximo={7}
          aoMudar={setSuperiores}
          testID="superiores"
        />
        <Contador rotulo="Inferiores" valor={inferiores} maximo={7} aoMudar={setInferiores} />
        <Texto estilo="legenda" cor="textoSecundario">
          Treino que inclui pernas conta em inferiores.
        </Texto>
        <View style={{ height: 14 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          São 7 atividades por semana, então algum dia pode ter duas. O plano escolhe qual.
        </Texto>
      </Margem>
    </Passo>
  );
}

const DIAS_DE_INICIO = [
  ['Hoje', 'ter, 22 dez'],
  ['Amanhã', 'qua, 23 dez'],
  ['Quinta', '24 dez'],
  ['Sexta', '25 dez'],
  ['Sábado', '26 dez'],
  ['Domingo', '27 dez'],
].map(([rotulo = '', apoio = '']) => ({ valor: rotulo, rotulo, apoio }));

function S4() {
  const [inicio, setInicio] = useState('Hoje');
  return (
    <Passo passo={4}>
      <Margem style={{ paddingTop: 24 }}>
        <Texto estilo="titulo" cabecalho>
          Quando você quer começar?
        </Texto>
        <View style={{ height: 18 }} />
        <Atalhos
          rotulo="Início do plano"
          formato="datas"
          opcoes={DIAS_DE_INICIO}
          valor={inicio}
          aoEscolher={setInicio}
        />
        <View style={{ height: 4 }} />
        <Link rotulo="Outra data" aoTocar={nada} />
        <Texto estilo="apoio" cor="textoSecundario">
          Sua primeira semana é curta: vai de terça a domingo, só com treinos leves.
        </Texto>
        <View style={{ height: 26 }} />
        <Texto estilo="secao" cabecalho>
          Até quando?
        </Texto>
        <View style={{ height: 4 }} />
        <Texto estilo="data">Domingo, 21 fev 2027</Texto>
        <Link rotulo="Escolher outra data" aoTocar={nada} />
        <BlocoDeAviso
          risco
          titulo="Prazo curto para 21,1 km"
          texto="Em 8 semanas não dá para chegar lá subindo aos poucos, e subir rápido aumenta o risco de lesão."
          acoes={[
            { rotulo: '21,1 km até 16 mai', aoTocar: nada },
            { rotulo: '12 km até 21 fev', aoTocar: nada },
          ]}
        />
        <View style={{ height: 8 }} />
        <Texto estilo="legenda" cor="textoSecundario">
          Dá para continuar assim. Fica anotado no Plano.
        </Texto>
      </Margem>
    </Passo>
  );
}

function S5() {
  const [distancia, setDistancia] = useState('5 km');
  const [tempo, setTempo] = useState('2800');
  const [meta, setMeta] = useState('1140');
  return (
    <Passo passo={5} total={6} secundario="Não tenho um tempo recente">
      <Margem style={{ paddingTop: 24 }}>
        <Texto estilo="titulo" cabecalho>
          Qual é o seu tempo hoje?
        </Texto>
        <View style={{ height: 8 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          Com um tempo dos últimos 3 meses, cada treino vem com o pace. Sem ele, o treino diz o
          esforço em palavras.
        </Texto>
        <View style={{ height: 20 }} />
        <Atalhos
          rotulo="Distância"
          opcoes={DISTANCIAS.filter(({ valor }) => valor !== '42,2 km')}
          valor={distancia}
          aoEscolher={setDistancia}
        />
        <View style={{ height: 24 }} />
        <CampoDeTempo rotulo="Tempo" algarismos={tempo} aoMudar={setTempo} testID="tempo" />
        <View style={{ height: 26 }} />
        <CampoDeTempo
          rotulo="Sua meta para 10 km"
          algarismos={meta}
          aoMudar={setMeta}
          testID="meta"
          erro="Confira a meta: daria um pace de 1:10/km."
        />
        <View style={{ height: 8 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          Sugestão: hoje você faria em cerca de 58:23.
        </Texto>
        <Link rotulo="Voltar à sugestão" aoTocar={() => setMeta('5823')} />
      </Margem>
    </Passo>
  );
}

function Resumo() {
  return (
    <Tela
      testID="peca"
      topo={<NavegacaoDoTopo voltar={{ rotulo: 'Voltar', aoTocar: nada }} />}
      rodape={
        <Rodape>
          <View style={{ marginBottom: 4 }}>
            <Texto estilo="legenda" cor="textoSecundario">
              Este plano não substitui orientação médica ou profissional.
            </Texto>
          </View>
          <Botao rotulo="Montar meu plano" aoTocar={nada} />
        </Rodape>
      }
    >
      <Margem style={{ paddingTop: 14, paddingBottom: 14 }}>
        <Texto estilo="titulo" cabecalho>
          Confira o seu plano
        </Texto>
      </Margem>
      <ListaComDivisorias>
        <LinhaDeResposta rotulo="Objetivo" valor="10 km em 56:50" destaque aoEditar={nada} />
        <LinhaDeResposta
          rotulo="Sua corrida hoje"
          valor="Intermediário, corrida mais longa de 8 km, 34 anos"
          aoEditar={nada}
        />
        <LinhaDeResposta
          rotulo="Semana"
          valor="4 corridas, superiores 2 vezes e inferiores 1 vez"
          aoEditar={nada}
        />
        <LinhaDeResposta
          rotulo="Datas"
          valor="De quarta, 6 jan 2027, a domingo, 14 mar 2027. São 10 semanas, contando a primeira, que é curta."
          aoEditar={nada}
        />
        <LinhaDeResposta rotulo="Tempo de hoje" valor="5 km em 28:00" aoEditar={nada} />
      </ListaComDivisorias>
    </Tela>
  );
}

// Hoje em outros estados -----------------------------------------------------------------------

function Descanso() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca" comTopo respiroNoFim={10}>
        <Topo>
          <Margem style={{ paddingTop: 6, paddingBottom: medidas.linhaDoTreino.acimaDoChao }}>
            <DataESemana data="Sábado, 27 fev" semana="Semana 8 de 10, fase específica" />
            <View style={{ height: 78 }} />
            <Texto estilo="grande">{'Dia de\ndescanso'}</Texto>
          </Margem>
          <LinhaDoTreino trechos={[]} situacao="previsto" />
        </Topo>
        <Margem style={estilos.proximo}>
          <Texto>Próximo treino: amanhã, longão 11 km</Texto>
          <Icone nome="avancar" tamanho={18} cor="textoSecundario" />
        </Margem>
        <FaixaEmbaixo />
      </Tela>
      <Abas atual={1} dia={27} />
    </View>
  );
}

function OutraAtividade({
  situacao: inicial = 'previsto',
  nome = 'Superiores',
  atividade = 'musculacao',
}: {
  situacao?: Situacao;
  nome?: string;
  atividade?: Atividade;
}) {
  const [situacao, setSituacao] = useState(inicial);
  const { mostrada, animar, aoEncher } = useSituacaoMostrada('peca', situacao);
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca" comTopo respiroNoFim={10}>
        <TreinoNoTopo
          trechos={[]}
          situacao={situacao}
          atividade={atividade}
          mostrada={mostrada}
          aoEncher={aoEncher}
          cabeca={
            <Margem style={{ paddingTop: 6 }}>
              <DataESemana data="Segunda, 1 mar" semana="Semana 9 de 14, fase específica" />
              <ComSituacao
                situacao={situacao}
                mostrada={mostrada}
                animar={animar}
                nomes={NOMES_DAS_SITUACOES}
              >
                <NomeDaAtividade nome={nome} apoio="Hoje não tem corrida." />
              </ComSituacao>
            </Margem>
          }
          feito={
            <Margem style={{ paddingTop: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Botao
                rotulo="Dizer o que treinei"
                variante="secundario"
                tamanho="compacto"
                aoTocar={nada}
              />
              <Botao
                rotulo="Desmarcar"
                variante="secundario"
                tamanho="compacto"
                aoTocar={() => setSituacao('previsto')}
              />
            </Margem>
          }
        >
          <Margem style={{ paddingTop: 18 }}>
            <Acoes aoMarcar={() => setSituacao('feito')} />
          </Margem>
        </TreinoNoTopo>
        <FaixaEmbaixo situacao={situacao} soMusculacao />
      </Tela>
      <Abas atual={1} dia={1} />
    </View>
  );
}

function Concluido() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca" comTopo>
        <Topo>
          <Margem style={{ paddingTop: 26, paddingBottom: 26 }}>
            <Texto estilo="grande">Plano concluído</Texto>
          </Margem>
          <SilhuetaDoPlano previsto={ex.volume.previsto} feito={ex.volume.concluido} />
          <CampoDoPlano texto="Foram 10 semanas até os 10 km, com 62 de 63 treinos e 252,5 km." />
        </Topo>
        <Margem style={{ marginTop: 22, gap: 10 }}>
          <Botao rotulo="Montar um plano novo" aoTocar={nada} />
          <Botao rotulo="Ver o plano que terminou" variante="secundario" aoTocar={nada} />
        </Margem>
      </Tela>
      <Abas atual={1} dia={15} />
    </View>
  );
}

type PropsDoDetalhe = {
  corrida?: ex.Corrida;
  situacao?: Situacao;
  falhou?: boolean;
};

function Detalhe({
  corrida = ex.limiar,
  situacao: inicial = 'previsto',
  falhou = false,
}: PropsDoDetalhe) {
  const [situacao, setSituacao] = useState(inicial);
  const { mostrada, animar, aoEncher } = useSituacaoMostrada('peca', situacao);
  const semZona = corrida === ex.antigo;
  return (
    <Tela
      testID="peca"
      comTopo
      topo={
        <NavegacaoDoTopo
          voltar={{ rotulo: 'Hoje', aoTocar: nada }}
          situacao={
            <SituacaoNaBarra situacao={mostrada} nomes={NOMES_DAS_SITUACOES} animar={animar} />
          }
        />
      }
      rodape={
        <Rodape>
          {situacao === 'feito' ? (
            <Botao
              rotulo="Desmarcar"
              variante="secundario"
              aoTocar={() => setSituacao('previsto')}
            />
          ) : (
            <Acoes aoMarcar={() => setSituacao('feito')} />
          )}
        </Rodape>
      }
    >
      <TreinoNoTopo
        trechos={corrida.trechos}
        situacao={situacao}
        mostrada={mostrada}
        aoEncher={aoEncher}
        raias={ROTULOS_DAS_RAIAS}
        cabeca={
          <Margem style={{ paddingTop: 6 }}>
            <View style={{ gap: 2 }}>
              <Texto estilo="titulo" cabecalho>
                Limiar
              </Texto>
              <Texto estilo="apoio" cor="textoSecundario">
                Quarta, 24 fev. Semana 8 de 10, fase específica
              </Texto>
            </View>
            <View style={{ height: 12 }} />
            <Medida numero="7,5" unidade="km" apoio="cerca de 52 min" />
          </Margem>
        }
      />
      <Margem style={{ marginTop: 20 }}>
        <Texto estilo="secao" cabecalho>
          Blocos
        </Texto>
        <BlocoNoDetalhe
          nome="Aquecimento 1,5 km"
          pace={PACES.bemLeve}
          apoio={semZona ? 'Leve' : 'Bem leve, dá para cantar, zona 1 ou 2'}
        />
        <BlocoNoDetalhe nome="Leve 1,5 km" pace={PACES.leve} apoio="Dá para conversar, zona 2" />
        <BlocoNoDetalhe
          nome="3 × 1 km"
          pace={PACES.forte}
          apoio="Forte, só palavras soltas, zona 4"
        />
        <BlocoNoDetalhe
          nome="Trote de 250 m entre elas"
          pace={PACES.bemLeve}
          apoio="Bem leve, dá para cantar"
        />
        <BlocoNoDetalhe
          nome="Desaquecimento 1 km"
          pace={PACES.bemLeve}
          apoio="Bem leve, dá para cantar, zona 1 ou 2"
        />
        <View style={{ height: 8 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          Zona é a faixa da frequência cardíaca, de 1 a 5, que o relógio mostra. Sem relógio ou na
          dúvida, siga as palavras: se dá para conversar, está leve, mesmo em outra zona ou pace.
        </Texto>
        <Link rotulo="Adicionar pace aos treinos" aoTocar={nada} />
        <View style={{ height: 28 }} />
        <Texto estilo="secao" cabecalho>
          Apple Watch
        </Texto>
        <View style={{ height: 4 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          Precisa de um Apple Watch pareado com este iPhone. Ao compartilhar, escolha o app
          Exercício.
        </Texto>
        <View style={{ height: 12 }} />
        <Botao
          rotulo="Compartilhar com o Apple Watch"
          variante="secundario"
          icone="relogio"
          aoTocar={nada}
        />
        {falhou && <MensagemDeErro texto="Não consegui preparar o treino. Tente de novo." />}
      </Margem>
    </Tela>
  );
}

// Folhas ---------------------------------------------------------------------------------------

function Mudar() {
  const [aberta, setAberta] = useState(true);
  const fechar = () => setAberta(false);
  return (
    <Hoje
      depoisDosBotoes={
        <Margem>
          <Link rotulo="Abrir a folha" aoTocar={() => setAberta(true)} testID="abrir-folha" />
        </Margem>
      }
      sobre={
        <Folha
          aberta={aberta}
          aoFechar={fechar}
          titulo="Mudar treino"
          apoio="Intervalado 7 km, hoje"
          testID="folha"
          rodape={<Botao rotulo="Fechar" variante="secundario" aoTocar={fechar} />}
        >
          <View style={{ height: 10 }} />
          <ListaComDivisorias>
            <LinhaDeLista
              nome="Fazer em outro dia"
              apoio="Você escolhe o dia e vê o que muda."
              altura={medidas.lista.alturaDaOpcao}
              seta="avancar"
              aoTocar={nada}
            />
            <LinhaDeLista
              nome="Não vou fazer"
              apoio="Não precisa compensar depois."
              altura={medidas.lista.alturaDaOpcao}
              seta="avancar"
              aoTocar={nada}
            />
            <LinhaDeLista
              nome="Deixar a semana mais leve"
              apoio="As corridas até domingo ficam 30% menores."
              altura={medidas.lista.alturaDaOpcao}
              seta="avancar"
              aoTocar={nada}
            />
          </ListaComDivisorias>
        </Folha>
      }
    />
  );
}

function Dias() {
  const [aberta, setAberta] = useState(true);
  const linha = (nome: string, numero: number, texto: string, apoio?: string, inativa = false) => (
    <LinhaDeLista
      key={numero}
      dia={{ nome, numero }}
      nome={texto}
      apoio={apoio}
      inativa={inativa}
      aoTocar={nada}
    />
  );
  return (
    <Hoje
      sobre={
        <Folha
          aberta={aberta}
          aoFechar={() => setAberta(false)}
          titulo="Fazer em outro dia"
          apoio="Intervalado 7 km, hoje"
          voltar={{ rotulo: 'Voltar', aoTocar: nada }}
        >
          <Margem style={{ marginTop: 16 }}>
            <Texto estilo="textoForte" cabecalho>
              Esta semana
            </Texto>
          </Margem>
          {linha('Qui', 25, 'Tem inferiores')}
          {linha('Sex', 26, 'Troca com leve 7 km', 'Mexe em outros treinos')}
          {linha('Sáb', 27, 'Livre', 'Mexe em outros treinos')}
          {linha('Dom', 28, 'Já tem treino puxado', undefined, true)}
          <Margem style={{ marginTop: 12 }}>
            <Texto estilo="textoForte" cabecalho>
              Semana que vem
            </Texto>
          </Margem>
          {linha('Seg', 1, 'Entra no lugar de leve 7,5 km')}
          {linha('Ter', 2, 'Só no lugar de um leve', undefined, true)}
        </Folha>
      }
    />
  );
}

const TROCA = [
  {
    chave: 'qua',
    dia: 'Qua',
    numero: 24,
    antes: { texto: 'Intervalado 7 km' },
    depois: { texto: 'Leve 7 km e inferiores' },
    rotuloDeAcessibilidade:
      'Quarta, 24 de fevereiro. Antes: intervalado, 7 quilômetros. Depois: leve, 7 quilômetros, e inferiores',
  },
  {
    chave: 'qui',
    dia: 'Qui',
    numero: 25,
    antes: { texto: 'Inferiores' },
    depois: { texto: 'Descanso' },
    rotuloDeAcessibilidade: 'Quinta, 25 de fevereiro. Antes: inferiores. Depois: descanso',
  },
  {
    chave: 'sex',
    dia: 'Sex',
    numero: 26,
    antes: { texto: 'Leve 7 km' },
    depois: { texto: 'Intervalado 7 km' },
    rotuloDeAcessibilidade:
      'Sexta, 26 de fevereiro. Antes: leve, 7 quilômetros. Depois: intervalado, 7 quilômetros',
  },
];

function Antes({ comRisco = false }: { comRisco?: boolean }) {
  const [aberta, setAberta] = useState(true);
  return (
    <Hoje
      sobre={
        <Folha
          aberta={aberta}
          aoFechar={() => setAberta(false)}
          titulo="Intervalado 7 km e leve 7 km trocam de dia"
          voltar={{ rotulo: 'Voltar', aoTocar: nada }}
          rodape={
            <>
              <Botao rotulo="Mudar para sexta" aoTocar={nada} />
              <Botao rotulo="Cancelar" variante="secundario" aoTocar={() => setAberta(false)} />
            </>
          }
        >
          <Margem style={{ marginTop: 8, marginBottom: 8 }}>
            <Texto>Inferiores vai para hoje, para não pesar antes do intervalado.</Texto>
          </Margem>
          <AntesEDepois
            dias={
              comRisco
                ? [
                    ...TROCA,
                    {
                      chave: 'sab',
                      dia: 'Sáb',
                      numero: 27,
                      antes: { texto: 'Descanso' },
                      rotuloDeAcessibilidade: 'Sábado, 27 de fevereiro. Descanso, sem mudança',
                    },
                  ]
                : TROCA
            }
          />
          {comRisco && (
            <Margem style={{ marginTop: 8 }}>
              <BlocoDeAviso
                risco
                titulo="Semana puxada"
                texto="Sexta e sábado ficam com treinos puxados seguidos."
                acoes={[{ rotulo: 'Fazer no domingo', aoTocar: nada }]}
              />
            </Margem>
          )}
        </Folha>
      }
    />
  );
}

function DialogoDeDesfazer({ apagar = false }: { apagar?: boolean }) {
  const [aberto, setAberto] = useState(true);
  const fechar = () => setAberto(false);
  return (
    <Hoje
      sobre={
        <Dialogo
          aberto={aberto}
          testID="dialogo"
          destrutivo={apagar}
          titulo={apagar ? 'Apagar tudo?' : 'Desfazer esta mudança?'}
          texto={
            apagar
              ? DIALOGOS.apagar.texto
              : 'O plano volta a como estava antes. Depois, não dá para refazer.'
          }
          cancelar={{ rotulo: 'Cancelar', aoTocar: fechar }}
          confirmar={{ rotulo: apagar ? 'Apagar tudo' : 'Desfazer', aoTocar: fechar }}
        />
      }
    />
  );
}

function Data() {
  const [aberta, setAberta] = useState(true);
  const [data, setData] = useState('2027-02-21');
  return (
    <Hoje
      depoisDosBotoes={
        <Margem>
          <Link rotulo={`Data: ${data}`} aoTocar={() => setAberta(true)} />
        </Margem>
      }
      sobre={
        <FolhaDeData
          aberta={aberta}
          aoFechar={() => setAberta(false)}
          rotulo="Data do objetivo"
          valor={data}
          minima="2027-01-10"
          maxima="2027-12-22"
          aoEscolher={setData}
        />
      }
    />
  );
}

// Plano e Perfil -------------------------------------------------------------------------------

function DiasDaSemana() {
  const feito = { apoio: 'Feito', marca: 'feito' } as const;
  const km = (numero: string) => ({ numero, unidade: 'km' });
  return (
    <View>
      <LinhaDeLista
        dia={{ nome: 'Seg', numero: 22 }}
        nome="Leve"
        {...feito}
        medida={km('5')}
        aoTocar={nada}
      />
      <LinhaDeLista dia={null} nome="Superiores" {...feito} atividade="musculacao" aoTocar={nada} />
      <LinhaDeLista
        dia={{ nome: 'Ter', numero: 23 }}
        nome="Leve"
        apoio="Não feito"
        marca="naoFeito"
        medida={km('12,5')}
        aoTocar={nada}
      />
      <LinhaDeLista
        dia={{ nome: 'Qua', numero: 24 }}
        nome="Intervalado"
        apoio="Hoje"
        hoje
        medida={km('7')}
        aoTocar={nada}
      />
      <LinhaDeLista
        dia={{ nome: 'Qui', numero: 25 }}
        nome="Inferiores"
        atividade="musculacao"
        aoTocar={nada}
      />
      <LinhaDeLista
        dia={{ nome: 'Sex', numero: 26 }}
        nome="Corrida e caminhada"
        medida={{ numero: '34', unidade: 'min' }}
        aoTocar={nada}
      />
      <LinhaDeLista dia={{ nome: 'Sáb', numero: 27 }} nome="Descanso" inativa />
      <LinhaDeLista
        dia={{ nome: 'Dom', numero: 28 }}
        nome="Longão"
        medida={km('11')}
        aoTocar={nada}
      />
    </View>
  );
}

function Plano() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca" comTopo>
        <Topo respiro={18}>
          <Margem style={{ paddingTop: 10 }}>
            <Medida numero="10" unidade="km" />
            <View style={{ height: 8 }} />
            <Texto>Domingo, 14 mar 2027</Texto>
            <Texto>Meta de 56:50, ritmo de 5:41/km</Texto>
            <View style={{ height: 14 }} />
            <Botao rotulo="Mudar o plano" variante="secundario" tamanho="compacto" aoTocar={nada} />
          </Margem>
        </Topo>
        <Margem style={{ paddingTop: 28 }}>
          <View style={estilos.titulos}>
            <Texto estilo="secao" cabecalho>
              Esta semana
            </Texto>
            <Texto estilo="textoForte">12 de 29 km feitos</Texto>
          </View>
          <Texto estilo="apoio" cor="textoSecundario">
            22 a 28 fev. Semana 8 de 10, fase específica
          </Texto>
        </Margem>
        <View style={{ height: 8 }} />
        <DiasDaSemana />
      </Tela>
      <Abas atual={0} dia={24} />
    </View>
  );
}

function Plano2() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca">
        <View style={{ height: 10 }} />
        <LinhaDeLista
          peso="secao"
          nome="Semana que vem"
          apoio="1 a 7 mar. 4 corridas, 34,5 km."
          seta="abrir"
          aoTocar={nada}
        />
        <Margem style={{ marginTop: 26 }}>
          <Texto estilo="secao" cabecalho>
            Plano inteiro
          </Texto>
          <View style={{ height: 2 }} />
          <LegendaDoVolume />
          <View style={{ height: 14 }} />
          <GraficoDeVolume previsto={ex.volume.previsto} feito={ex.volume.feito} atual={7} />
        </Margem>
        <View style={{ height: 14 }} />
        <LinhaDeLista
          peso="leve"
          nome="Semanas anteriores, 1 a 7"
          apoio="161 de 166,5 km feitos"
          seta="abrir"
          aoTocar={nada}
        />
        <Margem style={{ marginTop: 18 }}>
          <Texto estilo="tipo" cabecalho>
            Específica, semanas 8 e 9
          </Texto>
          <Texto estilo="apoio" cor="textoSecundario">
            Treinar para o seu objetivo.
          </Texto>
        </Margem>
        <ListaComDivisorias>
          <LinhaDeLista nome="Semana 8, 22 a 28 fev, esta semana" apoio="32 km, longão de 11 km" />
          <LinhaDeLista peso="leve" nome="Semana 9, 1 a 7 mar" apoio="34,5 km, longão de 12 km" />
        </ListaComDivisorias>
        <Margem style={{ marginTop: 18 }}>
          <Texto estilo="tipo" cabecalho>
            Polimento, semana 10
          </Texto>
          <Texto estilo="apoio" cor="textoSecundario">
            Descansar para chegar bem.
          </Texto>
        </Margem>
      </Tela>
      <Abas atual={0} dia={24} />
    </View>
  );
}

/** O fim do Plano: a última mudança, valendo e desfeita (RN-117), e as semanas sem o longão (RN-116). */
function UltimaMudanca() {
  return (
    <Tela testID="peca">
      <View style={{ height: espaco[4] }} />
      <LinhaDeLista
        peso="leve"
        nome="A semana 2 ficou mais leve."
        apoio="Você mudou, hoje às 9:00"
        seta="avancar"
        aoTocar={nada}
      />
      <LinhaDeLista
        peso="leve"
        nome="A semana 2 ficou mais leve."
        apoio="Desfeita hoje às 9:10"
        corDoApoio="texto"
        seta="avancar"
        aoTocar={nada}
      />
      <View style={{ height: espaco[4] }} />
      <ListaComDivisorias>
        <LinhaDeLista peso="leve" nome="Semana 9, 1 a 7 mar" apoio="16 km" />
        <LinhaDeLista peso="leve" nome="Semana 10, 8 a 14 mar" apoio="16 km, longão de 5,5 km" />
      </ListaComDivisorias>
    </Tela>
  );
}

function Perfil() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca">
        <Margem style={{ paddingTop: 18 }}>
          <Texto estilo="titulo" cabecalho>
            Perfil
          </Texto>
          <View style={{ height: 28 }} />
          <Texto estilo="secao" cabecalho>
            Seus dados
          </Texto>
        </Margem>
        <ListaComDivisorias>
          <LinhaDeDado rotulo="Nível" valor="Intermediário" />
          <LinhaDeDado rotulo="Idade" valor="34 anos" />
          <LinhaDeDado rotulo="Corridas por semana" valor="4" />
          <LinhaDeDado rotulo="Outras atividades" valor="Superiores 2, inferiores 1" />
          <LinhaDeDado rotulo="Tempo recente" valor="5 km em 28:00" />
        </ListaComDivisorias>
        <Margem style={{ marginTop: 14 }}>
          <Botao rotulo="Mudar o plano" variante="secundario" tamanho="compacto" aoTocar={nada} />
          <View style={{ height: 40 }} />
          <Texto estilo="secao" cabecalho>
            Neste celular
          </Texto>
          <View style={{ height: 6 }} />
          <Texto>{PERFIL.ondeFicam}</Texto>
          <View style={{ height: 6 }} />
          <Link rotulo="Apagar tudo" aoTocar={nada} />
        </Margem>
        <View style={estilos.tudo} />
        <Margem style={{ marginTop: 40 }}>
          <Texto estilo="apoio" cor="textoSecundario">
            O Live Run não substitui orientação médica ou profissional.
          </Texto>
        </Margem>
      </Tela>
      <Abas atual={2} dia={24} />
    </View>
  );
}

// Extremos -------------------------------------------------------------------------------------

/** Cada treino da tabela de Produto e os extremos, na linha do Hoje e nas raias. */
function Desenhos({ nasRaias }: { nasRaias: boolean }) {
  return (
    <Tela testID="peca" comTopo>
      <Topo>
        {ex.TREINOS.map(([nome, { trechos }]) => (
          <View key={nome} style={{ marginBottom: 14 }}>
            <Margem>
              <Texto estilo="apoioForte">{nome}</Texto>
            </Margem>
            {nasRaias ? (
              <Raias trechos={trechos} situacao="previsto" rotulos={ROTULOS_DAS_RAIAS} />
            ) : (
              <LinhaDoTreino trechos={trechos} situacao="previsto" />
            )}
          </View>
        ))}
      </Topo>
    </Tela>
  );
}

const SITUACOES = ['previsto', 'feito', 'naoFeito', 'semResposta'] as const;

function Situacoes() {
  return (
    <Tela testID="peca" comTopo>
      {SITUACOES.map((situacao) => (
        <View key={situacao} style={{ marginBottom: 14 }}>
          <TreinoNoTopo
            trechos={ex.intervalado.trechos}
            situacao={situacao}
            mostrada={situacao}
            raias={ROTULOS_DAS_RAIAS}
            cabeca={null}
          />
        </View>
      ))}
      {SITUACOES.map((situacao) => (
        <View key={situacao} style={{ marginBottom: 14 }}>
          <TreinoNoTopo
            trechos={ex.limiar.trechos}
            situacao={situacao}
            mostrada={situacao}
            cabeca={null}
          />
        </View>
      ))}
    </Tela>
  );
}

const ATIVIDADES: readonly (readonly [string, Atividade])[] = [
  ['Superiores', 'musculacao'],
  ['Natação', 'natacao'],
  ['Ciclismo', 'ciclismo'],
  ['Funcional', 'funcional'],
  ['Esporte com bola', 'esporteComBola'],
  ['Ioga ou pilates', 'iogaOuPilates'],
];

/** A linha das outras atividades em cada situação (DS-31). */
function DaAtividade({ situacao }: { situacao: Situacao }) {
  return (
    <Tela testID="peca" comTopo>
      {ATIVIDADES.map(([nome, atividade]) => (
        <View key={atividade} style={{ marginBottom: 14 }}>
          <TreinoNoTopo
            trechos={[]}
            situacao={situacao}
            mostrada={situacao}
            atividade={atividade}
            cabeca={
              <Margem>
                <ComSituacao
                  situacao={situacao}
                  mostrada={situacao}
                  animar={false}
                  nomes={NOMES_DAS_SITUACOES}
                >
                  <NomeDaAtividade nome={nome} />
                </ComSituacao>
              </Margem>
            }
          />
        </View>
      ))}
    </Tela>
  );
}

const semSemanas = () => ex.semanaDoExemplo(0);

function Faixas() {
  return (
    <Tela testID="peca">
      {ex.FAIXAS.map(([nome, dias]) => (
        <View key={nome} style={{ marginBottom: 14 }}>
          <Margem style={{ marginBottom: 4 }}>
            <Texto estilo="apoio" cor="textoSecundario">
              {nome}
            </Texto>
          </Margem>
          <FaixaDeSemanas
            aoAbrir={{ titulo: nome, dias }}
            quantas={0}
            posicaoDeHoje={0}
            semanaEm={semSemanas}
          />
        </View>
      ))}
    </Tela>
  );
}

/** O que muda de cor conforme o fundo, em cada um deles. */
function Superficies() {
  const amostra = (
    <Margem style={{ paddingVertical: 14, gap: espaco[2] }}>
      <Texto>Texto e apoio</Texto>
      <Texto cor="textoSecundario">Texto e apoio</Texto>
      <Link rotulo="Um link" aoTocar={nada} />
      <ParDeAcoes
        principal={<Botao rotulo="Principal" aoTocar={nada} />}
        secundaria={<Botao rotulo="Secundário" variante="secundario" aoTocar={nada} />}
      />
      <Botao
        rotulo="Natação"
        icone="mais"
        variante="secundario"
        tamanho="compacto"
        aoTocar={nada}
      />
      <Progresso passo={2} total={5} />
      <BlocoDeAviso
        texto="Pronto. Intervalado 7 km e leve 7 km trocaram de dia."
        acoes={[{ rotulo: 'Desfazer', aoTocar: nada }]}
      />
      <BlocoDeAviso
        risco
        titulo="Semana puxada"
        texto="Sexta e sábado ficam com treinos puxados seguidos."
        acoes={[{ rotulo: 'Fazer no domingo', aoTocar: nada }]}
      />
    </Margem>
  );
  return (
    <Tela testID="peca" comTopo>
      <Topo>{amostra}</Topo>
      {amostra}
    </Tela>
  );
}

function Volumes() {
  const { cores } = useTheme();
  return (
    <Tela testID="peca">
      {[4, 26, 52].map((semanas) => {
        const previsto = ex.volumeDe(semanas);
        const atual = Math.floor(semanas / 2);
        return (
          <Margem key={semanas} style={{ marginTop: 20, borderColor: cores.linha }}>
            <LegendaDoVolume titulo={`${semanas} semanas`} />
            <View style={{ height: 8 }} />
            <GraficoDeVolume
              previsto={previsto}
              feito={previsto.slice(0, atual).map((km, i) => (i % 3 === 0 ? km * 0.7 : km))}
              atual={atual}
            />
          </Margem>
        );
      })}
    </Tela>
  );
}

function HojeMudou() {
  return (
    <Hoje
      tipo="Leve"
      numero="5"
      apoio="cerca de 36 min"
      corrida={ex.leve(5)}
      blocos={BLOCOS.leve}
      aviso={
        <BlocoDeAviso
          texto="Pronto. Intervalado 7 km e leve 7 km trocaram de dia."
          acoes={[{ rotulo: 'Desfazer', aoTocar: nada }]}
        />
      }
      depoisDosBotoes={
        <View style={{ marginTop: 10, marginBottom: 4 }}>
          <LinhaComAcoes nome="Inferiores" atividade="musculacao" aoTocar={nada}>
            <Link
              rotulo="Marcar"
              rotuloDeAcessibilidade="Marcar inferiores como feito"
              aoTocar={nada}
            />
          </LinhaComAcoes>
        </View>
      }
    />
  );
}

export const pecas = {
  s1: S1,
  s2: S2,
  s3: S3,
  s4: S4,
  s5: S5,
  resumo: Resumo,
  hoje: () => <Hoje />,
  hojeSemPace: () => <Hoje numero="6,5" blocos={BLOCOS.progressivoSemPace} />,
  hojeLimiar: () => (
    <Hoje
      tipo="Limiar"
      numero="7,5"
      apoio="cerca de 52 min"
      corrida={ex.limiar}
      blocos={BLOCOS.limiarSemPace}
    />
  ),
  hojeIntervalado: () => (
    <Hoje
      tipo="Intervalado"
      numero="7"
      apoio="cerca de 48 min"
      corrida={ex.intervalado}
      blocos={BLOCOS.intervalado}
    />
  ),
  hojeLeve: () => (
    <Hoje
      tipo="Leve"
      numero="5"
      apoio="cerca de 36 min"
      corrida={ex.leve(5)}
      blocos={BLOCOS.leve}
    />
  ),
  feito: () => (
    <Hoje
      tipo="Intervalado"
      numero="7"
      apoio="cerca de 48 min"
      corrida={ex.intervalado}
      situacao="feito"
      depoisDosBotoes={<Pendente />}
    />
  ),
  nao: () => <Hoje situacao="naoFeito" />,
  mudou: HojeMudou,
  caminhada: () => (
    <Hoje
      tipo="Corrida e caminhada"
      numero="34"
      unidade="min"
      apoio="cerca de 4 km"
      corrida={ex.caminhada}
      blocos={BLOCOS.caminhada}
    />
  ),
  caminhadaNaoFeita: () => (
    <Hoje
      tipo="Corrida e caminhada"
      numero="38"
      unidade="min"
      apoio="cerca de 4 km"
      corrida={ex.caminhada}
      blocos={BLOCOS.caminhada}
      situacao="naoFeito"
    />
  ),
  descanso: Descanso,
  outra: () => <OutraAtividade />,
  outraFeita: () => <OutraAtividade situacao="feito" />,
  outraNaoFeita: () => <OutraAtividade situacao="naoFeito" />,
  outraDeNomeLongo: () => (
    <OutraAtividade nome="Esporte com bola" atividade="esporteComBola" situacao="feito" />
  ),
  atividades: () => <DaAtividade situacao="previsto" />,
  atividadesFeitas: () => <DaAtividade situacao="feito" />,
  atividadesNaoFeitas: () => <DaAtividade situacao="naoFeito" />,
  mudar: Mudar,
  dias: Dias,
  antes: () => <Antes />,
  detalhe: () => <Detalhe />,
  detalheFeito: () => <Detalhe situacao="feito" />,
  detalheNaoFeito: () => <Detalhe situacao="naoFeito" falhou />,
  detalheAntigo: () => <Detalhe corrida={ex.antigo} />,
  concluido: Concluido,
  plano: Plano,
  plano2: Plano2,
  ultimaMudanca: UltimaMudanca,
  perfil: Perfil,
  // Sem par no protótipo: estados e extremos.
  risco: () => <Antes comRisco />,
  desfazer: () => <DialogoDeDesfazer />,
  apagar: () => <DialogoDeDesfazer apagar />,
  data: Data,
  raias: () => <Desenhos nasRaias />,
  linhas: () => <Desenhos nasRaias={false} />,
  situacoes: Situacoes,
  faixas: Faixas,
  superficies: Superficies,
  volumes: Volumes,
  ...pecasDaEntrega003,
} as const satisfies Record<string, () => ReactNode>;

const estilos = StyleSheet.create({
  tudo: { flex: 1 },
  marca: {
    height: medidas.navegacao.alturaDaMarca,
    paddingHorizontal: medidas.margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quebra: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco[2], marginTop: 14 },
  faixaEmbaixo: { marginTop: 'auto', paddingTop: 14 },
  proximo: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 14 },
  titulos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: espaco[3],
  },
});
