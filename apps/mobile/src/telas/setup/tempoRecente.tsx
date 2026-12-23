// A distância e o tempo de hoje, no S5, na tela do tempo recente e na oferta do S2. Os dois só viram
// resposta juntos: até lá, ficam aqui.
import type { DataISO, RespostasParciais } from '@app-corrida/rules-engine';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CampoDeTempo, escreverTempo, lerTempo, Texto } from '../../componentes';
import { DISTANCIAS_DO_TEMPO, erroDoTempo } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_TEMPO } from '../../textos';
import { Campo, type Campos } from './campos';
import { SeletorDeDistancia } from './SeletorDeDistancia';

export type TempoDigitado = ReturnType<typeof useTempoDigitado>;

export function useTempoDigitado(
  { tempoRecente }: RespostasParciais,
  hoje: DataISO,
  mudar: (mudanca: RespostasParciais) => void,
) {
  const [km, setKm] = useState(tempoRecente?.distanciaKm ?? null);
  const [algarismos, setAlgarismos] = useState(() => escreverTempo(tempoRecente?.segundos ?? null));

  const guardar = (distanciaKm: number | null, digitados: string) => {
    setKm(distanciaKm);
    setAlgarismos(digitados);
    const segundos = lerTempo(digitados);
    const vale =
      distanciaKm !== null &&
      segundos !== null &&
      erroDoTempo(distanciaKm, segundos, hoje) === null;
    mudar({ tempoRecente: vale ? { distanciaKm, segundos } : undefined });
  };
  return {
    km,
    algarismos,
    vazio: km === null && algarismos === '',
    erro: erroDoTempo(km, lerTempo(algarismos), hoje),
    mudarKm: (novo: number | null) => guardar(novo, algarismos),
    mudarTempo: (novos: string) => guardar(km, novos),
    limpar: () => guardar(null, ''),
  };
}

type Props = { digitado: TempoDigitado; campos: Campos };

export function CamposDoTempo({ digitado, campos }: Props) {
  return (
    <View style={estilos.campos}>
      <SeletorDeDistancia
        nome="distancia"
        campos={campos}
        rotulo={PASSO_TEMPO.distancia}
        atalhos={DISTANCIAS_DO_TEMPO}
        valor={digitado.km}
        aoMudar={digitado.mudarKm}
      />
      <Campo nome="tempo" campos={campos}>
        <CampoDeTempo
          ref={(campo) => campos.registrarEntrada('tempo', campo)}
          rotulo={PASSO_TEMPO.tempo}
          algarismos={digitado.algarismos}
          aoMudar={digitado.mudarTempo}
          erro={campos.erroDe('tempo')}
          ajuda={
            <View style={estilos.ajuda}>
              <Texto estilo="apoio" cor="textoSecundario">
                {PASSO_TEMPO.ajuda}
              </Texto>
            </View>
          }
          testID="tempo"
        />
      </Campo>
    </View>
  );
}

const estilos = StyleSheet.create({
  campos: { gap: espaco[5] },
  ajuda: { marginTop: espaco[2] },
});
