// O objetivo com o plano em curso: as opções e, embaixo, o que pertence à mesma decisão, a data, o tempo
// recente com a meta e os riscos que a troca criou (RN-78 e RN-79). O que o app já sabe vem preenchido.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import {
  anunciarDepois,
  Aparecer,
  Divisoria,
  FolhaDeData,
  focarNoLeitor,
  GrupoDeOpcoes,
  LinhaDeAssunto,
  Link,
  ListaComDivisorias,
  Margem,
  OpcaoDeEscolha,
  Texto,
  type AlvoDeFoco,
} from '../../componentes';
import {
  DISTANCIAS_DO_OBJETIVO,
  metaFalada,
  montarObjetivo,
  useAcoes,
  useRetrato,
  type Edicao,
} from '../../estado';
import { espaco, medidas } from '../../tema';
import {
  ASSUNTOS,
  OBJETIVO_NO_PLANO,
  OFERTA_DO_TEMPO,
  OPCOES_DE_OBJETIVO,
  PASSO_OBJETIVO,
} from '../../textos';
import { CampoDaMeta, useMetaDigitada } from '../setup/CampoDaMeta';
import { Campo, useCampos, type Campos } from '../setup/campos';
import { MolduraDoPasso } from '../setup/MolduraDoPasso';
import { Riscos } from '../setup/RiscosDoPasso';
import { SeletorDeDistancia } from '../setup/SeletorDeDistancia';
import { CamposDoTempo, useTempoDigitado } from '../setup/tempoRecente';
import type { PropsDoPasso } from '../setup/tipos';

type Props = PropsDoPasso & { edicao: Edicao };

export function TelaObjetivo({ edicao, respostas, hoje, moldura, mudar, trocar, seguir }: Props) {
  const { estado, contexto } = useRetrato();
  const tela = montarObjetivo(estado, contexto, edicao, moldura.metaDoPlano ?? null);
  const { data, tempo } = tela;
  const digitado = useTempoDigitado(respostas, hoje, mudar, moldura.tempoPelaMetade);
  const metaDigitada = useMetaDigitada(mudar, moldura.assentarMeta);
  const { lerRetrato } = useAcoes();
  /** A troca de distância tirou uma meta da pessoa, e o leitor de tela ainda não disse a nova. */
  const metaPorDizer = useRef(false);
  const mudarDistancia = (km: number | null) => {
    const { objetivo, metaSegundos, metaSugerida } = respostas;
    mudar({ distanciaKm: km ?? undefined });
    if (lerRetrato().edicao?.distanciaDaMeta === edicao.distanciaDaMeta) return;
    // Outra distância, outra meta: a digitada sai do campo na hora (P-340).
    metaDigitada.limpar();
    const daPessoa = metaSegundos !== undefined && !metaSugerida;
    if (daPessoa && objetivo === 'melhorarTempo') metaPorDizer.current = true;
  };
  const dizerAMeta = () => {
    const agora = lerRetrato();
    const frase = metaPorDizer.current && agora.edicao && metaFalada(agora, agora.edicao);
    if (!frase) return;
    metaPorDizer.current = false;
    // O efeito no plano, no rodapé, também muda e se anuncia.
    anunciarDepois(frase);
  };
  // Reabre com os campos se ficou pela metade; com o tempo inteiro, a linha basta.
  const [informando, setInformando] = useState(!digitado.vazio && digitado.erro !== null);
  const [folhaDaData, setFolhaDaData] = useState(false);

  // Aberto e vazio não impede de seguir; pela metade, sim (UX-42).
  const doTempo = tempo && informando && !digitado.vazio && digitado.erro;
  const campos = useCampos([
    ...tela.erros.filter(({ campo }) => campo !== 'tempoRecente' && campo !== 'metaSegundos'),
    ...(doTempo ? [doTempo] : []),
    ...tela.erros
      .filter(({ campo }) => tempo?.meta && campo === 'metaSegundos')
      .map(({ texto }) => ({ campo: 'meta', texto })),
  ]);

  return (
    <>
      <MolduraDoPasso
        nome="objetivo"
        moldura={moldura}
        campos={campos}
        aoSeguir={seguir}
        titulo={PASSO_OBJETIVO.titulo}
        compacta
      >
        <GrupoDeOpcoes rotulo={PASSO_OBJETIVO.titulo}>
          {OPCOES_DE_OBJETIVO.map(({ valor, titulo, apoio }) => (
            <OpcaoDeEscolha
              key={valor}
              testID={`objetivo-${valor}`}
              titulo={titulo}
              apoio={apoio}
              marcada={respostas.objetivo === valor}
              aoEscolher={() => mudar({ objetivo: valor })}
              compacta
            >
              {valor !== 'semObjetivo' && (
                <>
                  <SeletorDeDistancia
                    nome="distanciaKm"
                    campos={campos}
                    rotulo={PASSO_OBJETIVO.distancia}
                    atalhos={DISTANCIAS_DO_OBJETIVO}
                    valor={respostas.distanciaKm ?? null}
                    aoMudar={mudarDistancia}
                    aoAssentar={dizerAMeta}
                  />
                  {tela.pedeDistancia && (
                    <View style={estilos.faltaSoIsso}>
                      <Texto estilo="apoio">{OBJETIVO_NO_PLANO.faltaSoADistancia}</Texto>
                    </View>
                  )}
                </>
              )}
            </OpcaoDeEscolha>
          ))}
        </GrupoDeOpcoes>
        <Divisoria deBorda />
        <ListaComDivisorias>
          {(data || tela.riscos.length > 0) && (
            <View>
              {data && (
                <Campo nome="dataDoObjetivo" campos={campos} comMensagem naMargem>
                  <LinhaDeAssunto
                    testID="data-do-objetivo"
                    {...(data.escrita
                      ? { rotulo: OBJETIVO_NO_PLANO.data, valor: data.escrita }
                      : { valor: OBJETIVO_NO_PLANO.data })}
                    nota={data.nota}
                    acao={
                      data.escrita
                        ? {
                            rotulo: OBJETIVO_NO_PLANO.trocar,
                            rotuloDeAcessibilidade: OBJETIVO_NO_PLANO.trocarAData,
                            aoTocar: () => setFolhaDaData(true),
                          }
                        : null
                    }
                    link={
                      data.voltarPara && {
                        rotulo: data.voltarPara.rotulo,
                        aoTocar: () => mudar({ dataDoObjetivo: data.voltarPara!.data }),
                      }
                    }
                  />
                </Campo>
              )}
              {/* Embaixo da data, que é a causa: depois da meta, nasceria atrás do rodapé (P-360). */}
              {tela.riscos.length > 0 && (
                <Margem style={estilos.riscos}>
                  <Riscos
                    junto
                    avisos={tela.riscos}
                    trocar={(novas) => {
                      metaDigitada.limpar();
                      trocar(novas);
                    }}
                  />
                </Margem>
              )}
            </View>
          )}
          {tempo && (
            <View>
              {informando ? (
                <TempoAberto
                  campos={campos}
                  aoFechar={() => {
                    digitado.limpar();
                    setInformando(false);
                  }}
                >
                  <CamposDoTempo digitado={digitado} campos={campos} nota={moldura.notaDoTempo} />
                </TempoAberto>
              ) : (
                <LinhaDeAssunto
                  testID="tempo-recente"
                  {...(tempo.escrito
                    ? { rotulo: ASSUNTOS.tempo, valor: tempo.escrito }
                    : {
                        valor: OBJETIVO_NO_PLANO.tempoOpcional,
                        nota: OBJETIVO_NO_PLANO.porQueOTempo,
                      })}
                  acao={{
                    rotulo: tempo.escrito ? OBJETIVO_NO_PLANO.trocar : OBJETIVO_NO_PLANO.informar,
                    rotuloDeAcessibilidade: tempo.escrito
                      ? OBJETIVO_NO_PLANO.trocarOTempo
                      : OBJETIVO_NO_PLANO.informarOTempo,
                    aoTocar: () => setInformando(true),
                  }}
                />
              )}
              {tempo.meta && !doTempo && (
                <Margem style={informando ? estilos.metaDepoisDosCampos : estilos.meta}>
                  <CampoDaMeta meta={tempo.meta} digitada={metaDigitada} campos={campos} />
                </Margem>
              )}
            </View>
          )}
        </ListaComDivisorias>
        <View style={estilos.fim} />
      </MolduraDoPasso>
      {data && (
        <FolhaDeData
          aberta={folhaDaData}
          aoFechar={() => setFolhaDaData(false)}
          rotulo={OBJETIVO_NO_PLANO.data}
          valor={data.valor}
          minima={data.limites.min}
          maxima={data.limites.max}
          aoEscolher={(nova) => mudar({ dataDoObjetivo: nova })}
        />
      )}
    </>
  );
}

const TEMPO_ABERTO = 'tempo-aberto';

/** Os campos no lugar da oferta. O leitor de tela vai para o título deles. */
function TempoAberto({
  campos: { irAte, registrarCaixa },
  aoFechar,
  children,
}: {
  campos: Campos;
  aoFechar: () => void;
  children: ReactNode;
}) {
  const titulo = useRef<AlvoDeFoco>(null);
  useEffect(() => {
    focarNoLeitor(titulo);
    // Em 375 × 667, os campos nascem atrás do rodapé.
    irAte(TEMPO_ABERTO);
  }, [irAte]);
  return (
    <Aparecer style={estilos.tempoAberto}>
      <View ref={(alvo) => registrarCaixa(TEMPO_ABERTO, alvo)} collapsable={false} />
      <View
        ref={titulo}
        accessible
        accessibilityRole="header"
        tabIndex={-1}
        style={[estilos.tituloDoTempo, semContornoNaWeb]}
      >
        <Texto estilo="textoForte">{OFERTA_DO_TEMPO.titulo}</Texto>
      </View>
      {children}
      <View style={estilos.seguirSem}>
        <Link rotulo={OFERTA_DO_TEMPO.seguirSem} testID="seguir-sem-tempo" aoTocar={aoFechar} />
      </View>
    </Aparecer>
  );
}

// O título não é um controle: o contorno de foco do navegador pareceria um campo.
const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const estilos = StyleSheet.create({
  riscos: { paddingBottom: medidas.mudanca.respiroDoAssunto },
  faltaSoIsso: { marginTop: espaco[2] },
  meta: { paddingTop: 6 },
  metaDepoisDosCampos: { paddingTop: espaco[5] },
  tempoAberto: { paddingHorizontal: espaco[5], paddingTop: 14 },
  tituloDoTempo: { marginBottom: espaco[2] },
  seguirSem: { marginTop: espaco[2] },
  fim: { height: espaco[3] },
});
