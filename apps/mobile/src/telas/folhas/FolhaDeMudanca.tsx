// "Mudar treino" e o que sai dela: outro dia, antes e depois, não vou fazer, semana mais leve e data
// do objetivo (RN-42 a RN-46). É uma folha só, que troca de passo por dentro: fechar em qualquer um
// deles não muda nada (UX-06).
import type { DataISO, Pedido, Resultado } from '@app-corrida/rules-engine';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import { StyleSheet, View, type ScrollView } from 'react-native';

import {
  anunciar,
  BlocoDeAviso,
  Botao,
  Calendario,
  ErroNoRodape,
  Folha,
  LinhaDeLista,
  ListaComDivisorias,
  Margem,
  ParDeAcoes,
  Texto,
  vibrar,
} from '../../componentes';
import {
  montarConfirmacao,
  useAcoes,
  useRetrato,
  type FalhaAoConfirmar,
  type FolhaDaPrevia,
  type OpcaoDeMudar,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import {
  BOTOES,
  falar,
  FAZER_EM_OUTRO_DIA,
  NAO_SALVOU,
  O_DIA_VIROU,
  textoDaRecusa,
} from '../../textos';
import { ConteudoDaPrevia } from './ConteudoDaPrevia';
import { dadosDoPasso, type DadosDoPasso, type PassoDaFolha } from './passos';

interface Situacao {
  /** O último é o que está na tela; o voltar tira ele. */
  readonly pilha: readonly PassoDaFolha[];
  /** Que dia era ao abrir: se virar, a folha avisa e mostra a conta nova. */
  readonly hoje: DataISO;
  readonly recusa: string | null;
  /** Não salvou: a folha continua aberta, com a escolha, e o mesmo botão tenta de novo (P-341). */
  readonly naoSalvou?: boolean;
  /** Até a gravação responder, a folha não sabe se a mudança valeu: não fecha nem troca de passo. */
  readonly salvando?: boolean;
}

/** O que rola na folha, para o passo que precisa levar a pessoa até o que acabou de aparecer. */
const RolagemDaFolha = createContext<RefObject<ComponentRef<typeof ScrollView> | null> | null>(
  null,
);

export function useFolhaDeMudanca({ aoConcluir }: { aoConcluir: () => void }) {
  const { hoje } = useRetrato().contexto;
  const [situacao, setSituacao] = useState<Situacao | null>(null);
  return {
    abrir: (passo: PassoDaFolha) => setSituacao({ pilha: [passo], hoje, recusa: null }),
    props: { situacao, mudar: setSituacao, aoConcluir },
  };
}

type Props = {
  situacao: Situacao | null;
  mudar: (situacao: Situacao | null) => void;
  /** A mudança valeu: a confirmação está no alto da tela. */
  aoConcluir: () => void;
};

export function FolhaDeMudanca({ situacao, mudar, aoConcluir }: Props) {
  const { estado, contexto } = useRetrato();
  const passo = situacao?.pilha.at(-1) ?? null;
  const dados = useMemo(
    () => passo && dadosDoPasso(passo, estado, contexto),
    [passo, estado, contexto],
  );
  // O que estava na tela continua desenhado enquanto a folha desce.
  const [ultima, setUltima] = useState<{ dados: DadosDoPasso; situacao: Situacao } | null>(null);
  if (dados && situacao && (ultima?.dados !== dados || ultima.situacao !== situacao)) {
    setUltima({ dados, situacao });
  }

  const acoes = useAcoes();
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  if (!ultima) return null;

  const { pilha, hoje, recusa, naoSalvou = false, salvando = false } = ultima.situacao;
  const [primeiro] = pilha;
  const comVoltar = primeiro?.tipo === 'semanaMaisLeve' && primeiro.comVoltar;
  const fechar = () => {
    if (!salvando) mudar(null);
  };
  const ir = (novo: PassoDaFolha) => mudar({ pilha: [...pilha, novo], hoje, recusa: null });
  const trocar = (novo: PassoDaFolha) =>
    mudar({ pilha: [...pilha.slice(0, -1), novo], hoje, recusa: null });
  const voltar = () => {
    if (!salvando) mudar({ pilha: pilha.slice(0, -1), hoje, recusa: null });
  };

  const concluir = async (salvar: () => Promise<Resultado<string | null, FalhaAoConfirmar>>) => {
    if (situacao === null || salvando) return;
    const parada = { ...situacao, naoSalvou: false, salvando: false };
    mudar({ ...parada, salvando: true });
    const resposta = await salvar();
    if (resposta.ok) {
      vibrar.sucesso();
      mudar(null);
      const agora = acoes.lerRetrato();
      const confirmacao = montarConfirmacao(agora.estado, agora.contexto, resposta.valor);
      if (confirmacao) anunciar(confirmacao.texto);
      aoConcluir();
    } else if (resposta.erro === 'gravacao') {
      anunciar(NAO_SALVOU);
      mudar({ ...parada, naoSalvou: true });
    } else if (resposta.erro === 'previaVencida') {
      // O dia virou: os dados já se refizeram, e a folha diz isso.
      mudar(parada);
    } else if (resposta.erro !== 'repetido') {
      const texto = textoDaRecusa(resposta.erro);
      anunciar(texto);
      mudar({ ...parada, recusa: texto });
    }
  };

  const escolher = (opcao: OpcaoDeMudar, treinoId: string) => {
    switch (opcao) {
      case 'fazerHoje':
        return ir({
          tipo: 'previa',
          pedido: { tipo: 'mover', treinoId: treinoId, para: contexto.hoje },
        });
      case 'outroDia':
        return ir({ tipo: 'dias', id: treinoId });
      case 'naoVouFazer':
        return ir({ tipo: 'naoVouFazer', id: treinoId });
      case 'semanaMaisLeve':
        return ir({ tipo: 'semanaMaisLeve' });
      case 'mudarData':
        return ir({ tipo: 'mudarData' });
    }
  };

  const virou = hoje !== contexto.hoje && ultima.dados.temPrevia;
  const { titulo, apoio, conteudo, rodape } = desenhar(ultima.dados, {
    salvando,
    escolher,
    fechar,
    prever: (pedido) => ir({ tipo: 'previa', pedido }),
    trocar,
    aplicar: (previa) => void concluir(() => acoes.aplicar(previa)),
    naoFazer: (id) => void concluir(() => acoes.naoFazer(id)),
  });
  const avisos = [virou && O_DIA_VIROU, recusa].filter((texto) => typeof texto === 'string');

  return (
    <Folha
      testID="folha-de-mudanca"
      aberta={situacao !== null}
      aoFechar={fechar}
      titulo={titulo}
      apoio={apoio}
      voltar={
        pilha.length > 1
          ? { rotulo: BOTOES.voltar, aoTocar: voltar }
          : comVoltar
            ? { rotulo: BOTOES.voltar, aoTocar: fechar }
            : undefined
      }
      rodape={
        naoSalvou ? (
          <>
            <ErroNoRodape texto={NAO_SALVOU} testID="folha-nao-salvou" />
            {rodape}
          </>
        ) : (
          rodape
        )
      }
      refDaRolagem={rolagem}
    >
      {avisos.map((texto) => (
        <Margem key={texto} style={estilos.aviso}>
          <BlocoDeAviso texto={texto} testID="aviso-da-folha" />
        </Margem>
      ))}
      <RolagemDaFolha value={rolagem}>{conteudo}</RolagemDaFolha>
    </Folha>
  );
}

// --- O desenho de cada passo ---------------------------------------------------------------------

interface Comandos {
  /** O botão que confirma espera a gravação. */
  readonly salvando: boolean;
  readonly escolher: (opcao: OpcaoDeMudar, treinoId: string) => void;
  readonly fechar: () => void;
  readonly prever: (pedido: Pedido) => void;
  readonly trocar: (passo: PassoDaFolha) => void;
  readonly aplicar: (previa: Parameters<ReturnType<typeof useAcoes>['aplicar']>[0]) => void;
  readonly naoFazer: (id: string) => void;
}

interface Desenho {
  readonly titulo: string;
  readonly apoio?: string | undefined;
  readonly conteudo: ReactNode;
  readonly rodape?: ReactNode;
}

function desenhar(dados: DadosDoPasso, comandos: Comandos): Desenho {
  const { fechar, salvando } = comandos;
  const cancelar = <Botao rotulo={BOTOES.cancelar} variante="secundario" aoTocar={fechar} />;
  const soFechar = <Botao rotulo={BOTOES.fechar} variante="secundario" aoTocar={fechar} />;

  switch (dados.tipo) {
    case 'recusa':
      return { titulo: dados.titulo, conteudo: <Frase texto={dados.texto} />, rodape: soFechar };

    case 'opcoes': {
      const { folha, treinoId } = dados;
      return {
        titulo: folha.titulo,
        apoio: folha.subtitulo,
        conteudo: (
          <>
            <View style={{ height: espaco[2] }} />
            <ListaComDivisorias>
              {folha.opcoes.map(({ opcao, nome, apoio, inativa }) => (
                <LinhaDeLista
                  key={opcao}
                  testID={`opcao-${opcao}`}
                  nome={nome}
                  apoio={apoio}
                  inativa={inativa}
                  altura={medidas.lista.alturaDaOpcao}
                  seta="avancar"
                  aoTocar={() => comandos.escolher(opcao, treinoId)}
                />
              ))}
            </ListaComDivisorias>
          </>
        ),
        rodape: soFechar,
      };
    }

    case 'dias':
      return {
        titulo: FAZER_EM_OUTRO_DIA,
        apoio: dados.apoio,
        conteudo: dados.grupos.map(({ titulo, dias }) => (
          <View key={titulo} style={estilos.grupo}>
            <Margem>
              <Texto estilo="textoForte" cabecalho>
                {titulo}
              </Texto>
            </Margem>
            {dias.map(({ data, dia, nome, apoio, inativa, rotuloDeAcessibilidade }) => (
              <LinhaDeLista
                key={data}
                testID={`para-${data}`}
                dia={dia}
                nome={nome}
                apoio={apoio ?? undefined}
                inativa={inativa}
                rotuloDeAcessibilidade={rotuloDeAcessibilidade}
                aoTocar={() =>
                  comandos.prever({ tipo: 'mover', treinoId: dados.treinoId, para: data })
                }
              />
            ))}
          </View>
        )),
      };

    case 'previa': {
      const { folha, previa } = dados;
      return {
        titulo: dados.titulo ?? folha.titulo,
        conteudo: (
          <>
            {dados.texto && <Frase texto={dados.texto} />}
            <ConteudoDaPrevia
              folha={folha}
              aoTrocarDeDia={(para) => {
                if (previa.pedido.tipo === 'mover') {
                  comandos.trocar({ tipo: 'previa', pedido: { ...previa.pedido, para } });
                }
              }}
            />
          </>
        ),
        rodape: (
          <>
            <Botao
              rotulo={folha.botao}
              testID="confirmar"
              ocupado={salvando}
              aoTocar={() => comandos.aplicar(previa)}
            />
            {cancelar}
          </>
        ),
      };
    }

    case 'naoVouFazer': {
      const { folha, encaixe, treinoId } = dados;
      return {
        titulo: folha.titulo,
        conteudo: (
          <>
            <Frase texto={folha.texto} />
            {encaixe && <ConteudoDaPrevia folha={encaixe} />}
          </>
        ),
        rodape: (
          <>
            <Botao
              rotulo={folha.botao}
              testID="confirmar"
              ocupado={salvando}
              aoTocar={() =>
                folha.encaixar ? comandos.aplicar(folha.encaixar) : comandos.naoFazer(treinoId)
              }
            />
            <Botao
              rotulo={folha.outroBotao}
              variante="secundario"
              testID="outra-saida"
              ocupado={folha.encaixar !== null && salvando}
              aoTocar={() => (folha.encaixar ? comandos.naoFazer(treinoId) : fechar())}
            />
          </>
        ),
      };
    }

    case 'mudarData': {
      const { limites, data, escolha, titulo } = dados;
      return {
        titulo,
        conteudo: (
          <>
            <Margem style={estilos.calendario}>
              <Calendario
                rotulo={titulo}
                valor={data}
                valorEscrito={limites.escrever(data)}
                minima={limites.min}
                maxima={limites.max}
                aoEscolher={(nova) => comandos.trocar({ tipo: 'mudarData', data: nova })}
              />
            </Margem>
            {escolha &&
              (escolha.ok ? (
                <EfeitoDaDataEscolhida data={data} folha={escolha.folha} />
              ) : (
                <Frase texto={escolha.recusa} />
              ))}
          </>
        ),
        // Lado a lado, sobra altura para os dias.
        rodape: escolha?.ok ? (
          <ParDeAcoes
            principal={
              <Botao
                rotulo={escolha.folha.botao}
                testID="confirmar"
                ocupado={salvando}
                aoTocar={() => comandos.aplicar(escolha.previa)}
              />
            }
            secundaria={cancelar}
          />
        ) : (
          cancelar
        ),
      };
    }
  }
}

/**
 * O calendário do iPhone ocupa quase a folha toda: depois de escolher a data, a folha rola até o que
 * muda, e o leitor de tela lê a primeira linha.
 */
function EfeitoDaDataEscolhida({ data, folha }: { data: DataISO; folha: FolhaDaPrevia }) {
  const rolagem = useContext(RolagemDaFolha);
  const altura = useRef<number | null>(null);
  const primeiraLinha = folha.dataNova?.dias ?? null;
  useEffect(() => {
    if (primeiraLinha) anunciar(falar(primeiraLinha));
    if (altura.current !== null) rolagem?.current?.scrollTo({ y: altura.current, animated: true });
  }, [data, primeiraLinha, rolagem]);
  return (
    <View
      testID="efeito-da-data"
      onLayout={({ nativeEvent: { layout } }) => {
        if (altura.current === layout.y) return;
        altura.current = layout.y;
        rolagem?.current?.scrollTo({ y: layout.y, animated: true });
      }}
    >
      <ConteudoDaPrevia folha={folha} />
    </View>
  );
}

function Frase({ texto }: { texto: string }) {
  return (
    <Margem style={estilos.frase}>
      <Texto>{texto}</Texto>
    </Margem>
  );
}

const estilos = StyleSheet.create({
  aviso: { marginTop: espaco[3] },
  grupo: { marginTop: espaco[4] },
  frase: { marginTop: espaco[2], marginBottom: espaco[1] },
  calendario: { marginTop: espaco[3], marginBottom: espaco[2] },
});
