// As telas do protótipo montadas só com os componentes, uma por peça. Serve para comparar lado a
// lado com docs/entregas/001-meu-plano-no-celular/prototipo.html; não são as telas do app.
import { useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  AntesEDepois,
  Atalhos,
  BarraDeAbas,
  BlocoDeAviso,
  Botao,
  CampoDaMarca,
  CampoDeFeito,
  CampoDeNumero,
  CampoDeTempo,
  Contador,
  Dialogo,
  FaixaDeSeteDias,
  Folha,
  FolhaDeData,
  GraficoDeVolume,
  GrupoDeOpcoes,
  Icone,
  LegendaDoVolume,
  LinhaComAcoes,
  LinhaComFeito,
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
  NavegacaoDoTopo,
  OpcaoDeEscolha,
  ParDeAcoes,
  Progresso,
  Rodape,
  Silhueta,
  SilhuetaDoPlano,
  Tela,
  Texto,
  TituloComSeta,
  type Corrida,
  type DiaDaFaixa,
  type FiguraDoDia,
  type Situacao,
} from '../componentes';
import { espaco, medidas, useTheme } from '../tema';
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

function Cabecalho({ data, semana }: { data: string; semana: string }) {
  return (
    <Margem style={{ paddingTop: 6 }}>
      <Texto estilo="textoForte" cabecalho>
        {data}
      </Texto>
      <Texto estilo="apoio" cor="textoSecundario">
        {semana}
      </Texto>
    </Margem>
  );
}

const PACE_LEVE = '6:45 a 7:35/km';

const BLOCOS: readonly (readonly [string, string?])[] = [
  ['Aquecimento 2,8 km', PACE_LEVE],
  ['3 × 800 m', '5:25 a 5:40/km'],
  ['Trote de 400 m entre as repetições', PACE_LEVE],
  ['Desaquecimento 1 km', PACE_LEVE],
];

function Blocos({ blocos }: { blocos: typeof BLOCOS }) {
  return blocos.map(([nome, valor]) => <LinhaDeBloco key={nome} nome={nome} valor={valor} />);
}

function Acoes({ aoMarcar = nada }: { aoMarcar?: () => void }) {
  return (
    <ParDeAcoes
      principal={<Botao rotulo="Marcar como feito" aoTocar={aoMarcar} testID="marcar" />}
      secundaria={<Botao rotulo="Mudar treino" variante="secundario" aoTocar={nada} />}
    />
  );
}

type PropsDoHoje = {
  data?: string;
  semana?: string;
  tipo?: string;
  numero?: string;
  unidade?: string;
  apoio?: string;
  corrida?: Corrida;
  situacao?: Situacao;
  blocos?: typeof BLOCOS;
  dias?: readonly DiaDaFaixa[];
  dia?: number;
  aviso?: ReactNode;
  depoisDosBotoes?: ReactNode;
  antesDaFaixa?: number;
  sobre?: ReactNode;
};

function Hoje({
  data = 'Quarta, 24 fev',
  semana = 'Semana 8 de 10, fase específica',
  tipo = 'Intervalado',
  numero = '7',
  unidade = 'km',
  apoio = 'cerca de 45 min',
  corrida = ex.intervalado,
  situacao: inicial = 'previsto',
  blocos = BLOCOS,
  dias,
  dia = 24,
  aviso,
  depoisDosBotoes,
  antesDaFaixa = 14,
  sobre,
}: PropsDoHoje) {
  const [situacao, setSituacao] = useState(inicial);
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca">
        <Cabecalho data={data} semana={semana} />
        {aviso && <Margem style={{ marginTop: espaco[3] }}>{aviso}</Margem>}
        <Margem style={{ marginTop: aviso ? 18 : 14 }}>
          <TituloComSeta titulo={tipo} />
          <View style={{ height: 6 }} />
          <Medida
            numero={numero}
            unidade={unidade}
            apoio={situacao === 'previsto' ? apoio : undefined}
          />
        </Margem>
        <View style={{ height: 4 }} />
        <LinhaComFeito
          trechos={corrida.trechos}
          situacao={situacao}
          feito={{
            texto: 'Na semana: 1 de 4 corridas, 7 de 32 km.',
            apoio: 'Próximo treino: sexta, leve 7 km',
            acao: { rotulo: 'Desmarcar', aoTocar: () => setSituacao('previsto') },
          }}
        >
          {situacao === 'naoFeito' ? (
            <Margem style={{ paddingTop: 14, gap: espaco[2] }}>
              <View style={estilos.situacao}>
                <Icone nome="naoFeito" tamanho={28} />
                <Texto estilo="secao">Não feito</Texto>
              </View>
              <Texto>Tudo bem. O próximo é sexta, leve 7 km.</Texto>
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
            <Margem style={{ paddingTop: 6 }}>
              <Blocos blocos={blocos} />
              <View style={{ height: 10 }} />
              <Acoes aoMarcar={() => setSituacao('feito')} />
            </Margem>
          )}
        </LinhaComFeito>
        {depoisDosBotoes}
        <View style={{ height: antesDaFaixa }} />
        <FaixaDeSeteDias dias={dias ?? ex.semana('feito', situacao)} />
      </Tela>
      <Abas atual={1} dia={dia} />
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
      topoAteABorda
      topo={
        <CampoDaMarca>
          <View style={estilos.marca}>
            <Texto estilo="titulo" cor="sobreCor">
              Live Run
            </Texto>
            <Texto estilo="apoio" cor="sobreCorSecundario">
              1 de 5
            </Texto>
          </View>
          <LinhaDaMarca />
          <Progresso passo={1} total={5} />
        </CampoDaMarca>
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
          Poucas perguntas e você já vê o seu primeiro treino. Tudo fica só neste celular.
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
                ajuda="Sem parar para caminhar. O plano começa daqui. Se não correu, coloque 0."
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
      <Tela testID="peca">
        <Cabecalho data="Sábado, 27 fev" semana="Semana 8 de 10, fase específica" />
        <Margem style={{ marginTop: 92, marginBottom: 22 }}>
          <Texto estilo="grande">{'Dia de\ndescanso'}</Texto>
        </Margem>
        <LinhaDoTreino trechos={[]} situacao="previsto" />
        <Margem style={estilos.proximo}>
          <View style={{ flex: 1 }}>
            <Texto estilo="apoio" cor="textoSecundario">
              Próximo treino
            </Texto>
            <Texto estilo="tipo">Amanhã, longão 11 km</Texto>
          </View>
          <Silhueta corrida={ex.leve(11)} situacao="previsto" escala={{ altura: 32, porKm: 7 }} />
          <Icone nome="avancar" tamanho={18} cor="textoSecundario" />
        </Margem>
        <View style={{ height: 44 }} />
        <FaixaDeSeteDias dias={ex.semanaDoDescanso} />
      </Tela>
      <Abas atual={1} dia={27} />
    </View>
  );
}

function Concluido() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca">
        <Margem style={{ paddingTop: 26, paddingBottom: 26 }}>
          <Texto estilo="grande">Plano concluído</Texto>
        </Margem>
        <SilhuetaDoPlano previsto={ex.volume.previsto} feito={ex.volume.concluido} />
        <CampoDeFeito texto="Foram 10 semanas até os 10 km, com 62 de 63 treinos e 252,5 km." />
        <Margem style={{ marginTop: 22, gap: 10 }}>
          <Botao rotulo="Montar um plano novo" aoTocar={nada} />
          <Botao rotulo="Ver o plano que terminou" variante="secundario" aoTocar={nada} />
        </Margem>
      </Tela>
      <Abas atual={1} dia={15} />
    </View>
  );
}

function Detalhe() {
  return (
    <Tela
      testID="peca"
      topo={<NavegacaoDoTopo voltar={{ rotulo: 'Hoje', aoTocar: nada }} />}
      rodape={
        <Rodape comDivisoria>
          <Acoes />
        </Rodape>
      }
    >
      <Margem style={{ marginTop: 6 }}>
        <Texto estilo="titulo" cabecalho>
          Intervalado
        </Texto>
        <View style={{ height: 2 }} />
        <Texto estilo="apoio" cor="textoSecundario">
          Quarta, 24 fev. Semana 8 de 10, fase específica
        </Texto>
        <View style={{ height: 2 }} />
        <Texto estilo="apoioForte">Previsto</Texto>
        <View style={{ height: 14 }} />
        <Medida numero="7" unidade="km" apoio="cerca de 45 min" />
      </Margem>
      <View style={{ height: 4 }} />
      <LinhaDoTreino
        trechos={ex.intervalado.trechos}
        situacao="previsto"
        altura={medidas.linhaDoTreino.alturaNoDetalhe}
      />
      <Margem style={{ marginTop: 20 }}>
        <Texto estilo="secao" cabecalho>
          Blocos
        </Texto>
        <View style={{ height: 4 }} />
        <Blocos blocos={BLOCOS} />
        <View style={{ height: 20 }} />
        <Texto estilo="secao" cabecalho>
          Como fazer
        </Texto>
        <View style={{ height: 4 }} />
        <Texto>
          Corra forte nas repetições e trote devagar entre elas. A última deve sair no ritmo da
          primeira.
        </Texto>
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
    antes: { texto: 'Intervalado 7 km', corrida: ex.intervalado },
    depois: { texto: 'Leve 7 km e inferiores', corrida: ex.leve(7) },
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
    antes: { texto: 'Leve 7 km', corrida: ex.leve(7) },
    depois: { texto: 'Intervalado 7 km', corrida: ex.intervalado },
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
          titulo="Intervalado 7 km e leve 7 km trocaram de dia"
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
              ? 'O plano, as marcações e as suas respostas somem deste celular. Não dá para recuperar.'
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
  const corrida = (valor: Corrida, situacao: Situacao): FiguraDoDia => ({
    tipo: 'corrida',
    corrida: valor,
    situacao,
  });
  const halter: FiguraDoDia = { tipo: 'atividade', atividade: 'musculacao' };
  const feito = { apoio: 'Feito', marca: 'feito' } as const;
  return (
    <View>
      <LinhaDeLista
        dia={{ nome: 'Seg', numero: 22 }}
        nome="Leve 7 km"
        {...feito}
        figura={corrida(ex.leve(7), 'feito')}
        aoTocar={nada}
      />
      <LinhaDeLista dia={null} nome="Superiores" {...feito} figura={halter} aoTocar={nada} />
      <LinhaDeLista
        dia={{ nome: 'Ter', numero: 23 }}
        nome="Superiores"
        {...feito}
        figura={halter}
        aoTocar={nada}
      />
      <LinhaDeLista
        dia={{ nome: 'Qua', numero: 24 }}
        nome="Intervalado 7 km"
        apoio="Hoje"
        hoje
        figura={corrida(ex.intervalado, 'previsto')}
        aoTocar={nada}
      />
      <LinhaDeLista
        dia={{ nome: 'Qui', numero: 25 }}
        nome="Inferiores"
        figura={halter}
        aoTocar={nada}
      />
      <LinhaDeLista
        dia={{ nome: 'Sex', numero: 26 }}
        nome="Leve 7 km"
        figura={corrida(ex.leve(7), 'previsto')}
        aoTocar={nada}
      />
      <LinhaDeLista dia={{ nome: 'Sáb', numero: 27 }} nome="Descanso" inativa />
      <LinhaDeLista
        dia={{ nome: 'Dom', numero: 28 }}
        nome="Longão 11 km"
        figura={corrida(ex.leve(11), 'previsto')}
        aoTocar={nada}
      />
    </View>
  );
}

function Plano() {
  return (
    <View style={estilos.tudo}>
      <Tela testID="peca">
        <Margem style={{ paddingTop: 10 }}>
          <Medida numero="10" unidade="km" />
          <View style={{ height: 8 }} />
          <Texto>Domingo, 14 mar. Faltam 18 dias.</Texto>
          <Texto>Meta de 56:50</Texto>
          <View style={{ height: 14 }} />
          <Botao rotulo="Mudar o plano" variante="secundario" tamanho="compacto" aoTocar={nada} />
          <View style={{ height: 28 }} />
          <View style={estilos.titulos}>
            <Texto estilo="secao" cabecalho>
              Esta semana
            </Texto>
            <Texto estilo="textoForte">7 de 32 km feitos</Texto>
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
          <Texto>
            Nada sai daqui. Se você desinstalar o app ou trocar de celular, o plano se perde.
          </Texto>
          <View style={{ height: 6 }} />
          <Link rotulo="Apagar tudo" cor="risco" aoTocar={nada} />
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

const TREINOS: readonly (readonly [string, Corrida])[] = [
  ['Leve 1 km', ex.leve(1)],
  ['Longão 32 km', ex.leve(32)],
  ['Longão com final moderado', ex.longaoComFinal],
  ['Progressivo', ex.progressivo],
  ['Limiar 3 × 1 km', ex.limiar],
  ['8 × 400 m', ex.oitoDe400],
  ['8 × (1 + 2 min)', ex.caminhada],
];

function Linhas() {
  return (
    <Tela testID="peca">
      {TREINOS.map(([nome, corrida]) => (
        <View key={nome} style={{ marginBottom: 14 }}>
          <Margem style={estilos.titulos}>
            <Texto estilo="apoioForte">{nome}</Texto>
            <Silhueta corrida={corrida} situacao="previsto" escala={{ altura: 24, porKm: 1.4 }} />
          </Margem>
          <LinhaDoTreino trechos={corrida.trechos} situacao="previsto" altura={70} />
        </View>
      ))}
    </Tela>
  );
}

function Volumes() {
  const { cores } = useTheme();
  return (
    <Tela testID="peca">
      <FaixaDeSeteDias dias={ex.semanaComTudo} />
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

function HojeComLongao() {
  return (
    <Hoje
      tipo="Longão"
      numero="32,5"
      apoio="cerca de 3 h 40 min"
      corrida={ex.leve(32.5)}
      blocos={[['Ritmo', PACE_LEVE]]}
      dias={ex.semanaComTudo}
      dia={9}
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
  feito: () => (
    <Hoje
      situacao="feito"
      depoisDosBotoes={<Pendente />}
      antesDaFaixa={10}
      dias={ex.semana('semResposta', 'feito')}
    />
  ),
  nao: () => <Hoje situacao="naoFeito" antesDaFaixa={28} />,
  mudou: () => (
    <Hoje
      tipo="Leve"
      apoio="cerca de 50 min"
      corrida={ex.leve(7)}
      blocos={[['Ritmo', PACE_LEVE]]}
      dias={ex.semanaTrocada}
      antesDaFaixa={6}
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
  ),
  seis: () => (
    <Hoje
      data="Quarta, 17 fev"
      semana="Semana 7 de 12, fase específica"
      numero="6,5"
      apoio="cerca de 40 min"
      corrida={ex.seisDe400}
      blocos={[
        ['Aquecimento 2,1 km', 'Leve'],
        ['6 × 400 m', 'Forte'],
        ['Trote de 200 m entre as repetições', 'Leve'],
        ['Desaquecimento 1 km', 'Leve'],
      ]}
      dias={ex.semanaDas400}
      dia={17}
      antesDaFaixa={22}
    />
  ),
  caminhada: () => (
    <Hoje
      data="Quinta, 7 jan"
      semana="Semana 1 de 13, fase de base"
      tipo="Corrida e caminhada"
      numero="34"
      unidade="min"
      apoio="cerca de 4 km"
      corrida={ex.caminhada}
      blocos={[
        ['Caminhada 5 min'],
        ['Corra 1 min, caminhe 2 min, 8 vezes', 'Leve'],
        ['Caminhada 5 min '],
      ]}
      dias={ex.semanaDaCaminhada}
      dia={7}
      antesDaFaixa={22}
    />
  ),
  descanso: Descanso,
  mudar: Mudar,
  dias: Dias,
  antes: () => <Antes />,
  detalhe: Detalhe,
  concluido: Concluido,
  plano: Plano,
  plano2: Plano2,
  perfil: Perfil,
  // Sem par no protótipo: estados e extremos.
  risco: () => <Antes comRisco />,
  desfazer: () => <DialogoDeDesfazer />,
  apagar: () => <DialogoDeDesfazer apagar />,
  data: Data,
  longao: HojeComLongao,
  linhas: Linhas,
  volumes: Volumes,
} as const satisfies Record<string, () => ReactNode>;

const estilos = StyleSheet.create({
  tudo: { flex: 1 },
  situacao: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  marca: {
    height: medidas.navegacao.alturaDaMarca,
    paddingHorizontal: medidas.margemDaTela,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  quebra: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco[2], marginTop: 14 },
  proximo: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  titulos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    columnGap: espaco[3],
  },
});
