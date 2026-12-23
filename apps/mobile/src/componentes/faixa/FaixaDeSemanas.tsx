// A faixa do Hoje, que anda por semana (ADR 0263): três dias antes, hoje e três depois ao abrir;
// dali, as setas e o dedo levam às outras semanas.
//
// - Quem usa diz quantas semanas há e monta uma de cada vez, em `semanaEm`: só as que estão perto da
//   tela são pedidas.
// - O dedo usa a rolagem do sistema. É ela que separa o gesto lateral do vertical, dá o impulso e
//   faz o toque com a faixa andando só parar.
// - A partir de 130% de letra, a semana não cabe na largura e rola por dentro; as setas trocam a
//   semana inteira.
import {
  memo,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type Ref,
} from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { medidas, useEscalaDaLetra } from '../../tema';
import { anunciar, useMovimentoReduzido, vibrar } from '../acessibilidade';
import { Texto } from '../Texto';
import type { DiaDaFaixa, SemanaDaFaixa } from '../tipos';
import { CabecalhoDaFaixa } from './CabecalhoDaFaixa';
import { ColunaDaFaixa } from './ColunaDaFaixa';
import {
  aVista,
  DIAS_DA_SEMANA,
  emVolta,
  hojeAVista,
  inicioDa,
  maisProxima,
  medirTira,
  semanaDoDia,
  vizinha,
  type Parada,
  type Tira,
} from './paradas';

const { faixa } = medidas;

/** Para a aba Hoje, tocada quando já se está nela. */
export type RefDaFaixa = { readonly voltarAHoje: () => void };

type Props = {
  /** Hoje, três dias antes e três depois. */
  aoAbrir: Pick<SemanaDaFaixa, 'titulo' | 'dias'>;
  /** De quantas semanas é a tira. Com zero, só há a abertura, sem cabeçalho. */
  quantas: number;
  /** Posição de hoje entre os dias das semanas: 7 vezes a semana, mais o dia, com segunda em 0. */
  posicaoDeHoje: number;
  /** Uma semana da tira. Precisa ser estável (`useCallback`): é chamada só para as que aparecem. */
  semanaEm: (posicao: number) => SemanaDaFaixa;
  ref?: Ref<RefDaFaixa>;
};

/** Quando o dia vira ou a lista de semanas muda, a faixa recomeça em hoje. */
export function FaixaDeSemanas(props: Props) {
  const { quantas, posicaoDeHoje, aoAbrir } = props;
  return <Faixa key={`${aoAbrir.dias[0]?.chave}/${posicaoDeHoje}/${quantas}`} {...props} />;
}

function Faixa({ aoAbrir, quantas, posicaoDeHoje, semanaEm, ref }: Props) {
  const { grande } = useEscalaDaLetra();
  const [parada, setParada] = useState<Parada>('hoje');
  const tira = useMemo(() => medirTira(quantas, posicaoDeHoje), [quantas, posicaoDeHoje]);

  const parar = useCallback((nova: Parada) => {
    setParada(nova);
    vibrar.selecao();
  }, []);
  const voltarAHoje = () => {
    if (parada === 'hoje') return;
    parar('hoje');
    anunciar('De volta a hoje');
  };
  useImperativeHandle(ref, () => ({ voltarAHoje }));

  const seta = (sentido: -1 | 1) => {
    const nova = vizinha(tira, parada, sentido);
    if (nova === null) return null;
    return () => {
      parar(nova);
      anunciar(semanaEm(nova).rotuloDeAcessibilidade);
    };
  };

  return (
    <View>
      {quantas > 0 && (
        <CabecalhoDaFaixa
          titulo={parada === 'hoje' ? aoAbrir.titulo : semanaEm(parada).titulo}
          paraTras={seta(-1)}
          paraFrente={seta(1)}
          aoVoltar={hojeAVista(tira, parada) ? null : voltarAHoje}
        />
      )}
      {grande ? (
        // Outra semana começa do começo.
        <SemanaQueRola key={parada} semana={parada === 'hoje' ? aoAbrir : semanaEm(parada)} />
      ) : (
        <TiraDeSemanas
          tira={tira}
          parada={parada}
          aoParar={parar}
          abertura={aoAbrir.dias}
          semanaEm={semanaEm}
        />
      )}
    </View>
  );
}

// A tira contínua, na letra de até 130% ----------------------------------------------------------

type PropsDaTira = {
  tira: Tira;
  parada: Parada;
  /** O dedo levou a outra parada. */
  aoParar: (parada: Parada) => void;
  abertura: readonly DiaDaFaixa[];
  semanaEm: Props['semanaEm'];
};

/** Sem notícia da rolagem por este tempo, ela parou. */
const PAROU_MS = 120;
/** Diferença que é só arredondamento de pixel. */
const FOLGA = 1;

function TiraDeSemanas({ tira, parada, aoParar, abertura, semanaEm }: PropsDaTira) {
  const largura = useWindowDimensions().width - 2 * faixa.margem;
  const coluna = largura / DIAS_DA_SEMANA;
  const alvo = inicioDa(tira, parada) * coluna;
  const reduzido = useMovimentoReduzido();

  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const x = useRef(alvo);
  const comODedo = useRef(false);
  const espera = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** A semana na borda esquerda agora, que muda com o dedo ainda na tela. */
  const [naBorda, setNaBorda] = useState(() => semanaDoDia(tira, inicioDa(tira, parada)));
  const [comeco] = useState({ x: alvo, y: 0 });

  const rolar = (para: number, animated: boolean) =>
    rolagem.current?.scrollTo({ x: para, animated });

  // Na primeira vez e quando a largura da tela muda, a faixa já aparece no lugar.
  const semMovimento = () => {
    x.current = alvo;
    rolar(alvo, false);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(semMovimento, [coluna]);

  // Uma seta ou "Voltar a hoje" mudou a parada. Quando foi o dedo, a rolagem já está no lugar.
  useEffect(() => {
    const falta = alvo - x.current;
    if (Math.abs(falta) <= FOLGA) return;
    if (reduzido) {
      rolar(alvo, false);
      return;
    }
    // De longe, o caminho inteiro seria um borrão de semanas vazias: anda só a última.
    if (Math.abs(falta) > largura + FOLGA) rolar(alvo - Math.sign(falta) * largura, false);
    const quadro = requestAnimationFrame(() => rolar(alvo, true));
    return () => cancelAnimationFrame(quadro);
    // A largura tem o efeito dela, e a preferência de movimento não move nada sozinha.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parada]);

  useEffect(() => () => clearTimeout(espera.current), []);

  const assentar = () => {
    if (comODedo.current) return;
    const nova = maisProxima(tira, parada, x.current / coluna);
    const lugar = inicioDa(tira, nova) * coluna;
    // No aparelho, a rolagem já para no lugar. A web não tem parada, e a seta pode ser interrompida.
    if (Math.abs(lugar - x.current) > FOLGA) rolar(lugar, !reduzido);
    if (nova !== parada) aoParar(nova);
  };
  // A espera chama a versão mais nova, com a parada de agora.
  const aoAssentar = useRef(assentar);
  useEffect(() => {
    aoAssentar.current = assentar;
  });
  const esperarParar = () => {
    clearTimeout(espera.current);
    espera.current = setTimeout(() => aoAssentar.current(), PAROU_MS);
  };

  const encostar = () => {
    comODedo.current = true;
    clearTimeout(espera.current);
  };
  const largar = () => {
    comODedo.current = false;
    esperarParar();
  };
  const dedo =
    Platform.OS === 'web'
      ? { onTouchStart: encostar, onTouchEnd: largar, onTouchCancel: largar }
      : { onScrollBeginDrag: encostar, onScrollEndDrag: largar };

  const aoRolar = ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
    x.current = nativeEvent.contentOffset.x;
    setNaBorda(semanaDoDia(tira, x.current / coluna));
    if (!comODedo.current) esperarParar();
  };

  const segundas = Array.from({ length: tira.quantas }, (_, i) => inicioDa(tira, i) * coluna);
  const paradas = parada === 'hoje' ? [...segundas, alvo].sort((a, b) => a - b) : segundas;

  const daParada = semanaDoDia(tira, inicioDa(tira, parada));
  const montadas = [...new Set([...emVolta(tira, daParada), ...emVolta(tira, naBorda)])].sort(
    (a, b) => a - b,
  );
  const ponta = (dias: readonly DiaDaFaixa[], desde: number) =>
    dias.map((dia, i) => (
      <ColunaDaFaixa
        key={dia.chave}
        {...dia}
        largura={coluna}
        foraDoLeitor={!aVista(tira, parada, desde + i)}
      />
    ));

  return (
    <ScrollView
      ref={rolagem}
      testID="faixa"
      horizontal
      showsHorizontalScrollIndicator={false}
      contentOffset={comeco}
      onContentSizeChange={() => {
        if (!comODedo.current && Math.abs(x.current - alvo) <= FOLGA) semMovimento();
      }}
      snapToOffsets={paradas}
      decelerationRate="fast"
      scrollEventThrottle={16}
      onScroll={aoRolar}
      {...dedo}
      style={estilos.tira}
      contentContainerStyle={{ width: tira.dias * coluna }}
    >
      {ponta(abertura.slice(0, tira.antes), 0)}
      {montadas.map((posicao, i) => (
        <Semana
          key={posicao}
          posicao={posicao}
          semanaEm={semanaEm}
          largura={largura}
          // O vão das semanas que não estão montadas.
          margem={(posicao - (montadas[i - 1] ?? -1) - 1) * largura}
          primeiroNoLeitor={inicioDa(tira, parada) - inicioDa(tira, posicao)}
        />
      ))}
      {ponta(abertura.slice(DIAS_DA_SEMANA - tira.depois), tira.dias - tira.depois)}
    </ScrollView>
  );
}

const Semana = memo(function Semana({
  posicao,
  semanaEm,
  largura,
  margem,
  primeiroNoLeitor,
}: {
  posicao: number;
  semanaEm: Props['semanaEm'];
  largura: number;
  margem: number;
  /** O primeiro dia à vista na parada, contado da segunda-feira desta semana. */
  primeiroNoLeitor: number;
}) {
  const { dias, semDias } = useMemo(() => semanaEm(posicao), [semanaEm, posicao]);
  return (
    <View style={{ width: largura, marginLeft: margem }}>
      <View style={estilos.dias}>
        {dias.map((dia, i) => (
          <ColunaDaFaixa
            key={dia.chave}
            {...dia}
            largura={largura / DIAS_DA_SEMANA}
            semDetalhe={Boolean(semDias)}
            foraDoLeitor={
              Boolean(semDias) || i < primeiroNoLeitor || i >= primeiroNoLeitor + DIAS_DA_SEMANA
            }
          />
        ))}
      </View>
      {/* Na abertura, com a semana cortada, o texto sairia pela metade. */}
      {semDias && primeiroNoLeitor === 0 && <TextoDaSemana {...semDias} />}
    </View>
  );
});

// Com letra grande -------------------------------------------------------------------------------

function SemanaQueRola({ semana }: { semana: Pick<SemanaDaFaixa, 'dias' | 'semDias'> }) {
  const { escala } = useEscalaDaLetra();
  const { width } = useWindowDimensions();
  const rolagem = useRef<ComponentRef<typeof ScrollView>>(null);
  const { dias, semDias } = semana;
  const coluna = Math.max(faixa.colunaGrande, faixa.colunaPorEscala * escala);
  const deHoje = dias.findIndex(({ hoje }) => hoje);
  const comeco = Math.max(0, faixa.margem + coluna * (deHoje + 0.5) - width / 2);
  const irParaOComeco = () => rolagem.current?.scrollTo({ x: comeco, animated: false });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(irParaOComeco, []);
  return (
    <>
      <ScrollView
        ref={rolagem}
        testID="faixa"
        horizontal
        showsHorizontalScrollIndicator={false}
        onContentSizeChange={irParaOComeco}
        contentContainerStyle={estilos.semanaQueRola}
      >
        {dias.map((dia) => (
          <ColunaDaFaixa
            key={dia.chave}
            {...dia}
            largura={coluna}
            semDetalhe={Boolean(semDias)}
            foraDoLeitor={Boolean(semDias)}
          />
        ))}
      </ScrollView>
      {semDias && <TextoDaSemana {...semDias} />}
    </>
  );
}

/** No lugar dos treinos: o volume, o objetivo e por que os dias não aparecem. */
function TextoDaSemana({ volume, objetivo, nota }: NonNullable<SemanaDaFaixa['semDias']>) {
  return (
    <View style={estilos.texto}>
      {volume && (
        <Texto estilo="textoForte" style={estilos.centrado}>
          {volume}
        </Texto>
      )}
      {objetivo && (
        <Texto estilo="apoio" style={estilos.centrado}>
          {objetivo}
        </Texto>
      )}
      <Texto estilo="apoio" cor="textoSecundario" style={estilos.centrado}>
        {nota}
      </Texto>
    </View>
  );
}

const estilos = StyleSheet.create({
  tira: { marginHorizontal: faixa.margem },
  dias: { flexDirection: 'row' },
  semanaQueRola: { paddingHorizontal: faixa.margem },
  // Com o dia e o número em cima, dá a mesma altura de uma semana com os dias.
  texto: {
    minHeight: faixa.alturaDoTexto,
    marginBottom: faixa.respiro,
    marginTop: -faixa.respiro,
  },
  centrado: { textAlign: 'center' },
});
