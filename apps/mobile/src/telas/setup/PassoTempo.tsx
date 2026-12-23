// S5, e também a tela do tempo recente: o tempo de hoje e, só em "Melhorar o tempo", a meta.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  Botao,
  CampoDeTempo,
  escreverTempo,
  GrupoDeLinks,
  lerTempo,
  Link,
  Margem,
  Texto,
} from '../../componentes';
import { errosDoPasso, montarMeta } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_TEMPO } from '../../textos';
import { Campo, useCampos } from './campos';
import { MolduraDoPasso } from './MolduraDoPasso';
import { RiscosDoPasso } from './RiscosDoPasso';
import { CamposDoTempo, useTempoDigitado } from './tempoRecente';
import type { PropsDoPasso } from './tipos';

export function PassoTempo(props: PropsDoPasso) {
  const { respostas, hoje, moldura, mudar, trocar, seguir } = props;
  const digitado = useTempoDigitado(respostas, hoje, mudar);
  const [jaTinha] = useState(respostas.tempoRecente !== undefined);
  /** O que a pessoa está digitando na meta; nulo, vale a resposta ou a sugestão. */
  const [metaDigitada, setMetaDigitada] = useState<string | null>(null);

  const { erro } = digitado;
  const meta = erro ? null : montarMeta(respostas, hoje, moldura.metaDoPlano);
  const erros = erro
    ? [erro]
    : errosDoPasso('tempo', respostas, hoje).map(({ campo, texto }) => ({
        campo: campo === 'metaSegundos' ? 'meta' : campo,
        texto,
      }));
  const campos = useCampos(erros);

  const usarASugestao = () => {
    setMetaDigitada(null);
    mudar({ metaSegundos: undefined });
  };
  const seguirSemTempo = () => {
    mudar({ tempoRecente: undefined, metaSegundos: undefined });
    seguir();
  };
  const { tirarTempo, notaDoTempo, precisaDeSaida = false } = moldura;

  return (
    <MolduraDoPasso
      nome="tempo"
      moldura={moldura}
      campos={campos}
      aoSeguir={seguir}
      titulo={PASSO_TEMPO.titulo}
      apoio={respostas.objetivo === 'melhorarTempo' ? PASSO_TEMPO.apoio : PASSO_TEMPO.apoioSemMeta}
      apoioMaior={moldura.contagem === null}
      secundario={
        precisaDeSaida ? (
          <Botao
            rotulo={PASSO_TEMPO.semTempo}
            variante="secundario"
            testID="sem-tempo"
            aoTocar={seguirSemTempo}
          />
        ) : (
          jaTinha && (
            <Botao
              rotulo={PASSO_TEMPO.tirar}
              variante="secundario"
              testID="tirar-tempo"
              aoTocar={tirarTempo ?? seguirSemTempo}
            />
          )
        )
      }
    >
      <Margem>
        <CamposDoTempo digitado={digitado} campos={campos} nota={notaDoTempo} />
        {meta && (
          <View style={estilos.meta}>
            <Campo nome="meta" campos={campos}>
              <CampoDeTempo
                ref={(campo) => campos.registrarEntrada('meta', campo)}
                rotulo={meta.rotulo}
                algarismos={metaDigitada ?? escreverTempo(meta.segundos)}
                aoMudar={(novo) => {
                  setMetaDigitada(novo);
                  // Zero não é tempo: o campo vazio ou pela metade fica com erro, e não com a sugestão.
                  mudar({ metaSegundos: lerTempo(novo) ?? 0 });
                }}
                erro={campos.erroDe('meta')}
                testID="meta"
              />
              <View style={{ marginTop: espaco[2] }}>
                <Texto estilo="apoio" cor="textoSecundario">
                  {meta.nota}
                </Texto>
                {meta.previsaoLonge && (
                  <Texto estilo="apoio" cor="textoSecundario">
                    {meta.previsaoLonge}
                  </Texto>
                )}
                {meta.trocada && (
                  <GrupoDeLinks>
                    <Link
                      rotulo={PASSO_TEMPO.voltarASugestao}
                      testID="voltar-a-sugestao"
                      aoTocar={usarASugestao}
                    />
                  </GrupoDeLinks>
                )}
              </View>
            </Campo>
          </View>
        )}
      </Margem>
      {!moldura.semRiscoDoTempo && (
        <Margem>
          <RiscosDoPasso
            passo="tempo"
            respostas={respostas}
            hoje={hoje}
            trocar={(novas) => {
              setMetaDigitada(null);
              trocar(novas);
            }}
          />
        </Margem>
      )}
    </MolduraDoPasso>
  );
}

const estilos = StyleSheet.create({ meta: { marginTop: espaco[6] } });
