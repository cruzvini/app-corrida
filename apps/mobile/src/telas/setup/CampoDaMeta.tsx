// "Sua meta para 10 km", já preenchida, com a sugestão embaixo. Serve ao tempo recente e à tela do
// objetivo (RN-10 e RN-79).
import type { RespostasParciais } from '@app-corrida/rules-engine';
import { useState } from 'react';
import { View } from 'react-native';

import {
  CampoDeTempo,
  escreverTempo,
  GrupoDeLinks,
  lerTempo,
  Link,
  Texto,
} from '../../componentes';
import type { PassoDaMeta } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_TEMPO } from '../../textos';
import { Campo, type Campos } from './campos';

/** O que a pessoa está digitando na meta; nulo, vale a resposta ou a sugestão. */
export function useMetaDigitada(
  mudar: (mudanca: RespostasParciais) => void,
  /** Em "Mudar o plano": saiu do campo (P-345). */
  assentar?: () => void,
) {
  const [algarismos, setAlgarismos] = useState<string | null>(null);
  return {
    algarismos,
    assentar,
    limpar: () => setAlgarismos(null),
    escrever: (novo: string) => {
      setAlgarismos(novo);
      // Zero não é tempo: o campo vazio ou pela metade fica com erro, e não com a sugestão.
      mudar({ metaSegundos: lerTempo(novo) ?? 0 });
    },
    usarASugestao: () => {
      setAlgarismos(null);
      mudar({ metaSegundos: undefined });
    },
  };
}

type Props = {
  meta: PassoDaMeta;
  digitada: ReturnType<typeof useMetaDigitada>;
  campos: Campos;
};

export function CampoDaMeta({ meta, digitada, campos }: Props) {
  return (
    <Campo nome="meta" campos={campos}>
      <CampoDeTempo
        ref={(campo) => campos.registrarEntrada('meta', campo)}
        rotulo={meta.rotulo}
        algarismos={digitada.algarismos ?? escreverTempo(meta.segundos)}
        aoMudar={digitada.escrever}
        aoSair={digitada.assentar}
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
              aoTocar={digitada.usarASugestao}
              testID="voltar-a-sugestao"
            />
          </GrupoDeLinks>
        )}
      </View>
    </Campo>
  );
}
