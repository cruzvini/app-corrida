// "Tenho um tempo recente", dentro do nível escolhido (RN-67). Fechada, é um link; quem não tem não vê
// campo nem pergunta a mais.
import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Aparecer, focarNoLeitor, Link, Texto, type AlvoDeFoco } from '../../componentes';
import { espaco, useEscalaDaLetra } from '../../tema';
import { OFERTA_DO_TEMPO } from '../../textos';
import type { Campos } from './campos';
import { CamposDoTempo, type TempoDigitado } from './tempoRecente';

type Props = {
  aberta: boolean;
  aoAbrir: () => void;
  /** "Seguir sem o tempo": limpa e fecha. */
  aoFechar: () => void;
  digitado: TempoDigitado;
  campos: Campos;
};

export function OfertaDoTempo({ aberta, aoAbrir, aoFechar, digitado, campos }: Props) {
  const titulo = useRef<AlvoDeFoco>(null);
  const link = useRef<AlvoDeFoco>(null);
  const tocou = useRef(false);
  const { grande } = useEscalaDaLetra();
  // O foco do leitor de tela vai para o que entrou no lugar, e só depois de um toque.
  useEffect(() => {
    if (tocou.current) focarNoLeitor(aberta ? titulo : link);
    tocou.current = false;
  }, [aberta]);

  if (!aberta) {
    return (
      <View style={estilos.oferta} testID="oferta-do-tempo">
        <Link
          ref={link}
          rotulo={OFERTA_DO_TEMPO.abrir}
          testID="tenho-tempo"
          aoTocar={() => {
            tocou.current = true;
            aoAbrir();
          }}
        />
        <View style={grande ? estilos.apoioComLetraGrande : estilos.apoio}>
          <Texto estilo="apoio" cor="textoSecundario">
            {OFERTA_DO_TEMPO.apoio}
          </Texto>
        </View>
      </View>
    );
  }
  return (
    <Aparecer style={estilos.oferta}>
      <View testID="oferta-do-tempo">
        <View
          ref={titulo}
          accessible
          accessibilityRole="header"
          tabIndex={-1}
          style={[estilos.titulo, semContornoNaWeb]}
        >
          <Texto estilo="textoForte">{OFERTA_DO_TEMPO.titulo}</Texto>
        </View>
        <CamposDoTempo digitado={digitado} campos={campos} />
        <View style={estilos.seguirSem}>
          <Link
            rotulo={OFERTA_DO_TEMPO.seguirSem}
            testID="seguir-sem-tempo"
            aoTocar={() => {
              tocou.current = true;
              aoFechar();
            }}
          />
        </View>
      </View>
    </Aparecer>
  );
}

// O título não é um controle: o contorno de foco do navegador pareceria um campo.
const semContornoNaWeb = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const estilos = StyleSheet.create({
  oferta: { marginTop: espaco[4] },
  // 2 abaixo do texto do link, que tem 44 de altura para o toque.
  apoio: { marginTop: -espaco[2] },
  apoioComLetraGrande: { marginTop: 2 },
  titulo: { marginBottom: espaco[2] },
  seguirSem: { marginTop: espaco[2] },
});
