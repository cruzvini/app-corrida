// A distância e o tempo de hoje, no S5, na tela do tempo recente e na oferta do S2. Os dois só viram
// resposta juntos: até lá, ficam aqui.
import type { DataISO, RespostasParciais } from '@app-corrida/rules-engine';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  anunciar,
  Aparecer,
  CampoDeTempo,
  escreverTempo,
  lerTempo,
  Texto,
} from '../../componentes';
import { DISTANCIAS_DO_TEMPO, erroDoTempo, tempoSemPace } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_TEMPO } from '../../textos';
import { Campo, type Campos } from './campos';
import { SeletorDeDistancia } from './SeletorDeDistancia';

interface Digitos {
  readonly km: number | null;
  readonly algarismos: string;
}

export interface TempoPelaMetade {
  readonly valor: Digitos | null;
  readonly guardar: (valor: Digitos | null) => void;
}

export type TempoDigitado = ReturnType<typeof useTempoDigitado>;

export function useTempoDigitado(
  { tempoRecente }: RespostasParciais,
  hoje: DataISO,
  mudar: (mudanca: RespostasParciais) => void,
  /** Em "Mudar o plano", o que ficou pela metade sobrevive a voltar e reabrir (UX-45). */
  pelaMetade?: TempoPelaMetade,
) {
  const guardado = pelaMetade?.valor;
  const [km, setKm] = useState(guardado ? guardado.km : (tempoRecente?.distanciaKm ?? null));
  const [algarismos, setAlgarismos] = useState(
    () => guardado?.algarismos ?? escreverTempo(tempoRecente?.segundos ?? null),
  );

  const guardar = (distanciaKm: number | null, digitados: string) => {
    setKm(distanciaKm);
    setAlgarismos(digitados);
    const segundos = lerTempo(digitados);
    const vale =
      distanciaKm !== null &&
      segundos !== null &&
      erroDoTempo(distanciaKm, segundos, hoje) === null;
    const vazio = distanciaKm === null && digitados === '';
    pelaMetade?.guardar(vale || vazio ? null : { km: distanciaKm, algarismos: digitados });
    mudar({ tempoRecente: vale ? { distanciaKm, segundos } : undefined });
  };
  return {
    km,
    algarismos,
    vazio: km === null && algarismos === '',
    erro: erroDoTempo(km, lerTempo(algarismos), hoje),
    /** Com este tempo, nem o leve tem pace. Falso com o tempo pela metade ou com erro. */
    semPace: tempoSemPace({ tempoRecente }),
    mudarKm: (novo: number | null) => guardar(novo, algarismos),
    mudarTempo: (novos: string) => guardar(km, novos),
    limpar: () => guardar(null, ''),
  };
}

const SEM_PACE = 'tempo-sem-pace';

type Props = {
  digitado: TempoDigitado;
  campos: Campos;
  /** Na corrida e caminhada: quando o pace aparece. */
  nota?: string | null | undefined;
};

export function CamposDoTempo({ digitado, campos, nota }: Props) {
  const { semPace } = digitado;
  const { mostrarInteiro } = campos;
  const jaDizia = useRef(semPace);
  // Só quando a frase aparece: quem abre a tela com ela já a lê no lugar. O foco não sai do campo.
  useEffect(() => {
    if (semPace && !jaDizia.current) {
      anunciar(PASSO_TEMPO.leveSemPace);
      mostrarInteiro(SEM_PACE);
    }
    jaDizia.current = semPace;
  }, [semPace, mostrarInteiro]);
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
              {/* A frase entra no lugar da nota, que com um tempo lento seria falsa (P-241). */}
              {semPace ? (
                <View
                  ref={(alvo) => campos.registrarCaixa(SEM_PACE, alvo)}
                  collapsable={false}
                  testID={SEM_PACE}
                >
                  <Aparecer>
                    <Texto estilo="apoio">{PASSO_TEMPO.leveSemPace}</Texto>
                  </Aparecer>
                </View>
              ) : (
                nota && (
                  <Texto estilo="apoio" cor="textoSecundario" testID="nota-do-tempo">
                    {nota}
                  </Texto>
                )
              )}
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
  ajuda: { marginTop: espaco[2], gap: espaco[2] },
});
