// S5. O tempo de hoje e a meta, só em "Melhorar o tempo".
import { useState } from 'react';
import { View } from 'react-native';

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
import { DISTANCIAS_DO_TEMPO, erroDoTempo, errosDoPasso, montarMeta } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_TEMPO } from '../../textos';
import { Campo, useCampos } from './campos';
import { MolduraDoPasso } from './MolduraDoPasso';
import { RiscosDoPasso } from './RiscosDoPasso';
import { SeletorDeDistancia } from './SeletorDeDistancia';
import type { PropsDoPasso } from './tipos';

export function PassoTempo(props: PropsDoPasso) {
  const { respostas, hoje, moldura, mudar, trocar, seguir } = props;
  // A distância e o tempo só viram resposta juntos: até lá, ficam aqui.
  const [km, setKm] = useState(respostas.tempoRecente?.distanciaKm ?? null);
  const [tempo, setTempo] = useState(() => escreverTempo(respostas.tempoRecente?.segundos ?? null));
  /** O que a pessoa está digitando na meta; nulo, vale a resposta ou a sugestão. */
  const [metaDigitada, setMetaDigitada] = useState<string | null>(null);

  const erro = erroDoTempo(km, lerTempo(tempo), hoje);
  const meta = erro ? null : montarMeta(respostas, hoje);
  const erros = erro
    ? [erro]
    : errosDoPasso('tempo', respostas, hoje).map(({ campo, texto }) => ({
        campo: campo === 'metaSegundos' ? 'meta' : campo,
        texto,
      }));
  const campos = useCampos(erros);

  const guardarTempo = (distanciaKm: number | null, algarismos: string) => {
    const segundos = lerTempo(algarismos);
    const vale =
      distanciaKm !== null &&
      segundos !== null &&
      erroDoTempo(distanciaKm, segundos, hoje) === null;
    mudar({ tempoRecente: vale ? { distanciaKm, segundos } : undefined });
  };
  const usarASugestao = () => {
    setMetaDigitada(null);
    mudar({ metaSegundos: undefined });
  };

  return (
    <MolduraDoPasso
      nome="tempo"
      moldura={moldura}
      campos={campos}
      aoSeguir={seguir}
      titulo={PASSO_TEMPO.titulo}
      apoio={PASSO_TEMPO.apoio}
      secundario={
        <Botao
          rotulo={PASSO_TEMPO.semTempo}
          variante="secundario"
          testID="sem-tempo"
          aoTocar={() => {
            mudar({ tempoRecente: undefined, metaSegundos: undefined });
            seguir();
          }}
        />
      }
    >
      <Margem style={{ gap: espaco[5] }}>
        <SeletorDeDistancia
          nome="distancia"
          campos={campos}
          rotulo={PASSO_TEMPO.distancia}
          atalhos={DISTANCIAS_DO_TEMPO}
          valor={km}
          aoMudar={(novo) => {
            setKm(novo);
            guardarTempo(novo, tempo);
          }}
        />
        <Campo nome="tempo" campos={campos}>
          <CampoDeTempo
            ref={(campo) => campos.registrarEntrada('tempo', campo)}
            rotulo={PASSO_TEMPO.tempo}
            algarismos={tempo}
            aoMudar={(novo) => {
              setTempo(novo);
              guardarTempo(km, novo);
            }}
            erro={campos.erroDe('tempo')}
            testID="tempo"
          />
        </Campo>
        {meta && (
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
        )}
      </Margem>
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
    </MolduraDoPasso>
  );
}
