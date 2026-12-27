// O topo com o treino, que acaba na linha dele (ADRs 0242 e 0274), e o que está no chão embaixo.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { margemDaTela, medidas, useTheme } from '../tema';
import { FORA_DO_LEITOR } from './acessibilidade';
import { temRaias } from './linha/geometriaDasRaias';
import { LinhaDoTreino } from './linha/LinhaDoTreino';
import { Raias, type RotulosDasRaias } from './linha/Raias';
import { Texto } from './Texto';
import { Topo } from './Topo';
import type { Atividade, Situacao, Trecho } from './tipos';

/** O resumo do plano concluído: a área cheia da linha do plano, sem sinal. */
export function CampoDoPlano({ texto }: { texto: string }) {
  const { cores } = useTheme();
  return (
    <View testID="campo-do-plano" style={[estilos.campoDoPlano, { backgroundColor: cores.cor }]}>
      <Texto cor="sobreCor">{texto}</Texto>
    </View>
  );
}

type PropsDoTreino = {
  /** No topo, em cima da linha: a data, o tipo e a medida. */
  cabeca: ReactNode;
  trechos: readonly Trecho[];
  situacao: Situacao;
  /** A que a tela já diz (`useSituacaoMostrada`): o feito espera a linha encher. */
  mostrada: Situacao;
  aoEncher?: () => void;
  /** O que a linha desenha no treino que não é corrida (ADR 0265). */
  atividade?: Atividade | undefined;
  /**
   * No detalhe, o que se lê nas raias. Treino sem zona, de antes da entrega 002, usa a linha solta
   * mesmo com ele (RN-69).
   */
  raias?: RotulosDasRaias;
  /** Tocar no desenho abre o treino. O leitor de tela usa o título, que faz o mesmo. */
  aoTocar?: () => void;
  /** No chão, com o treino feito. Entra quando a linha acaba de encher, no lugar de `children`. */
  feito?: ReactNode;
  /** No chão, enquanto o treino não está feito: blocos e botões. */
  children?: ReactNode;
};

/**
 * O topo com o treino e o que muda embaixo dele. O estado muda no toque e é salvo na hora por quem
 * usa; aqui a troca espera a linha encher. Nada vem embaixo da linha, no topo: é ela que o fecha.
 */
export function TreinoNoTopo({
  cabeca,
  trechos,
  situacao,
  mostrada,
  aoEncher,
  atividade,
  raias,
  aoTocar,
  feito,
  children,
}: PropsDoTreino) {
  const nasRaias = raias && temRaias(trechos);
  const daAtividade = trechos.length === 0 && atividade !== undefined;
  return (
    <View>
      <Topo>
        {cabeca}
        <Pressable {...FORA_DO_LEITOR} focusable={false} disabled={!aoTocar} onPress={aoTocar}>
          {nasRaias ? (
            <Raias trechos={trechos} situacao={situacao} rotulos={raias} aoEncher={aoEncher} />
          ) : (
            <View
              style={daAtividade ? estilos.linhaDaAtividade : trechos.length > 0 && estilos.linha}
            >
              <LinhaDoTreino
                trechos={trechos}
                situacao={situacao}
                atividade={atividade}
                aoEncher={aoEncher}
                {...(raias ? { altura: medidas.linhaDoTreino.alturaNoDetalhe } : null)}
              />
            </View>
          )}
        </Pressable>
      </Topo>
      {mostrada === 'feito' ? feito : children}
    </View>
  );
}

const estilos = StyleSheet.create({
  // Um ponto por cima da linha, para não sobrar um fio entre as duas áreas.
  campoDoPlano: {
    marginTop: -1,
    paddingHorizontal: margemDaTela,
    paddingTop: 15,
    paddingBottom: 22,
  },
  linha: { marginTop: medidas.linhaDoTreino.acimaDaLinha },
  linhaDaAtividade: { marginTop: medidas.linhaDoTreino.acimaDaAtividade },
});
