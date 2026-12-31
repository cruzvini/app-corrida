// A situação na linha do nome do treino, no Hoje. Cada linha do nome e da medida se mede, e ela entra
// na primeira em que couber (ADRs 0274 e 0278).
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type Ref,
} from 'react';
import { StyleSheet, useWindowDimensions, View, type ViewProps } from 'react-native';

import { espaco, margemDaTela, useEscalaDaLetra } from '../../tema';
import type { AlvoDeFoco } from '../acessibilidade';
import { sobraAbaixoDaBase } from '../Texto';
import type { Situacao } from '../tipos';
import { SituacaoDoTreino, type NomesDasSituacoes } from './SituacaoDoTreino';
import { escolherVaga, type Linha, type Linhas, type NomeDaVaga } from './vagas';

type Vagas = {
  readonly medir: (vaga: NomeDaVaga, linha: Linha | undefined) => void;
  readonly escolhida: NomeDaVaga | 'propria' | null;
  readonly largura: number;
  readonly situacao: ReactNode;
  readonly refDoNome: Ref<AlvoDeFoco> | undefined;
};

const ContextoDasVagas = createContext<Vagas | null>(null);

/** Para a `View` com o nome inteiro, da primeira à última linha: é até ela que a tela rola (ADR 0277). */
export function useRefDoNome() {
  return useContext(ContextoDasVagas)?.refDoNome;
}

type PropsDaLinha = Pick<ViewProps, 'style' | 'children'> & {
  vaga: NomeDaVaga;
  /** Do fim da linha até a linha de base do texto dela. */
  ateABase: number;
  comSeta?: boolean;
  ref?: Ref<AlvoDeFoco> | undefined;
};

/**
 * Uma linha que pode receber a situação à direita. Precisa ter a largura do que está escrito, e não a
 * da tela. Fora do `ComSituacao`, é uma `View` comum.
 */
export function LinhaComVaga({ vaga, ateABase, comSeta, ref, style, children }: PropsDaLinha) {
  const vagas = useContext(ContextoDasVagas);
  const { escala } = useEscalaDaLetra();
  const [x, setX] = useState(0);
  const medir = vagas?.medir;
  useEffect(() => () => medir?.(vaga, undefined), [medir, vaga]);
  return (
    <View
      ref={ref}
      testID={`vaga-${vaga}`}
      style={style}
      {...(medir
        ? {
            onLayout: ({ nativeEvent: { layout } }) => {
              setX(layout.x);
              medir(vaga, { ...layout, ...(comSeta ? { comSeta } : null) });
            },
          }
        : null)}
    >
      {children}
      {vagas?.escolhida === vaga && (
        // De margem a margem, para encostar na direita sem depender da largura da linha.
        <View
          style={[
            estilos.vaga,
            {
              left: -x,
              width: vagas.largura,
              bottom: ateABase - sobraAbaixoDaBase('tipo', escala),
            },
          ]}
        >
          {vagas.situacao}
        </View>
      )}
    </View>
  );
}

type Props = {
  situacao: Situacao;
  /** A que já aparece: "Feito" espera a linha encher. */
  mostrada: Situacao;
  animar: boolean;
  nomes: NomesDasSituacoes;
  /** Para quem precisa levar a tela até ela. */
  posicao?: PosicaoDaSituacao | undefined;
  children: ReactNode;
};

export type PosicaoDaSituacao = {
  readonly refDoNome: Ref<AlvoDeFoco>;
  readonly refDaSituacao: Ref<AlvoDeFoco>;
  /** A situação apareceu, já no lugar dela; nulo quando sai. */
  readonly aoMostrar: (situacao: Situacao | null) => void;
};

export function ComSituacao({ situacao, mostrada, animar, nomes, posicao, children }: Props) {
  const largura = useWindowDimensions().width - 2 * margemDaTela;
  const [linhas, setLinhas] = useState<Linhas>({});
  const [medida, setMedida] = useState<{ de: Situacao; largura: number } | null>(null);
  const medir = useCallback<Vagas['medir']>(
    (vaga, linha) => setLinhas((antes) => ({ ...antes, [vaga]: linha })),
    [],
  );

  // No toque, ela já ocupa o lugar, sem aparecer: se precisar de uma linha própria, o desenho desce
  // antes de encher, e não depois.
  const daVez = mostrada === 'previsto' ? situacao : mostrada;
  const escolhida = medida?.de === daVez ? escolherVaga(linhas, largura, medida.largura) : null;
  const visivel = mostrada !== 'previsto' && escolhida !== null;
  const aoMostrar = posicao?.aoMostrar;
  const naTela = visivel ? daVez : null;
  useEffect(() => aoMostrar?.(naTela), [aoMostrar, naTela]);
  // No previsto, quem fala é o botão: não há o que escrever.
  const peca = daVez !== 'previsto' && (
    <View
      ref={posicao?.refDaSituacao}
      testID={visivel ? 'situacao-do-treino' : 'situacao-escondida'}
      style={!visivel && estilos.escondida}
      onLayout={({ nativeEvent: { layout } }) => setMedida({ de: daVez, largura: layout.width })}
    >
      <SituacaoDoTreino
        key={`${daVez}-${visivel}`}
        situacao={daVez}
        nomes={nomes}
        animar={visivel && animar}
      />
    </View>
  );

  return (
    <ContextoDasVagas.Provider
      value={{ medir, escolhida, largura, situacao: peca, refDoNome: posicao?.refDoNome }}
    >
      <View style={estilos.linhas}>
        {children}
        {escolhida === 'propria' && <View style={estilos.propria}>{peca}</View>}
        {escolhida === null && <View style={estilos.medindo}>{peca}</View>}
      </View>
    </ContextoDasVagas.Provider>
  );
}

const estilos = StyleSheet.create({
  linhas: { gap: espaco[1] },
  vaga: { position: 'absolute', alignItems: 'flex-end' },
  propria: { alignItems: 'flex-end' },
  medindo: { position: 'absolute', left: 0, right: 0, alignItems: 'flex-end' },
  escondida: { opacity: 0 },
});
