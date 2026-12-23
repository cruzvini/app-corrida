// Geometria das raias (ADR 0253): a largura do trecho é a distância ou o tempo, e a altura, a zona.
// Funções puras, com as regras da seção 3 de
// docs/entregas/002-blocos-workout-e-cores/3-design.md.
import { raias } from '../../tema/medidas';
import type { NumeroDaRaia, Trecho } from '../tipos';
import {
  caminhoArredondado,
  comTamanho,
  n,
  PARTE_DA_RAMPA,
  tamanhoTotal,
  type Ponto,
} from './geometria';

const TRACO = 8;
const TRACO_MINIMO = 4;
/** O traço não passa desta parte da repetição mais estreita. */
const PARTE_DA_REPETICAO = 0.62;
/** Do traço grosso: a espessura do fino e o vão entre os dois. */
const PARTE_DO_FINO = 0.375;
const FINO_MINIMO = 2;
/** Rampa para cada lado da divisa entre dois trechos. */
const RAMPA = 7;
const CANTO = 7;
/** O trote é um V de fundo chato. */
const FUNDO_DO_TROTE = 7;
const PARTE_DO_FUNDO = 0.4;
const CANTO_DO_TROTE = 6;
/** O trote desce até a divisa das raias 1 e 2. */
const ZONA_DO_TROTE = 1.5;

/** As cinco raias, com o fio de baixo. */
export const ALTURA_DAS_RAIAS = raias.quantas * raias.altura + raias.fio;

const ehTrote = ({ papel }: Trecho) => papel === 'trote';

/** O centro da raia, a partir do alto. Uma zona e meia é a divisa entre duas raias. */
export const alturaNaRaia = (zona: number) =>
  (raias.quantas - zona) * raias.altura + raias.altura / 2;

/**
 * Se dá para desenhar nas raias: todo trecho, menos o trote, tem zona. Treino de antes da entrega
 * 002 não tem (RN-69), e outra atividade não tem trechos.
 */
export function temRaias(trechos: readonly Trecho[]): boolean {
  const semTrote = comTamanho(trechos).filter((trecho) => !ehTrote(trecho));
  return semTrote.length > 0 && semTrote.every(({ zona }) => Boolean(zona));
}

/** As raias que o treino usa, com o rótulo aceso. O trote não acende nenhuma. */
export function raiasUsadas(trechos: readonly Trecho[]): ReadonlySet<NumeroDaRaia> {
  return new Set(
    comTamanho(trechos).flatMap((trecho) =>
      trecho.zona && !ehTrote(trecho) ? [trecho.zona.de, trecho.zona.ate] : [],
    ),
  );
}

export type DesenhoDasRaias = {
  readonly traco: number;
  readonly tracoFino: number;
  /** A linha, em pedaços: o trote corta o traço grosso. */
  readonly grossos: readonly string[];
  /** Os trotes, que ficam atrás do traço grosso. */
  readonly finos: readonly string[];
  /** A área embaixo da linha, até o fim das raias, que enche quando o treino é feito. */
  readonly area: string;
};

type Medidas = {
  /** Onde a linha começa e termina, da borda esquerda da tela. */
  readonly inicio: number;
  readonly fim: number;
  /** Feito, a linha segue até a borda da tela. */
  readonly borda?: number;
};

const NADA: DesenhoDasRaias = {
  traco: TRACO,
  tracoFino: TRACO * PARTE_DO_FINO,
  grossos: [],
  finos: [],
  area: '',
};

export function desenharRaias(
  todos: readonly Trecho[],
  { inicio, fim, borda = fim }: Medidas,
): DesenhoDasRaias {
  const trechos = comTamanho(todos);
  const total = tamanhoTotal(trechos);
  if (total === 0) return NADA;

  const larguras = trechos.map(({ tamanho }) => (tamanho / total) * (fim - inicio));
  const traco = espessura(trechos, larguras);
  const vao = traco * PARTE_DO_FINO;

  const pedacos: Pedaco[] = [];
  let atual: Ponto[] = [];
  let x: number = inicio;

  trechos.forEach((trecho, i) => {
    const largura = larguras[i]!;
    const fimDoTrecho = x + largura;
    const seguinte = trechos[i + 1];
    const y = alturaDo(trecho);

    if (ehTrote(trecho)) {
      const entrada: Ponto = [x - vao, alturaDo(trechos[i - 1] ?? trecho)];
      const saida: Ponto = [fimDoTrecho + vao, alturaDo(seguinte ?? trecho)];
      const meio = x + largura / 2;
      const meioFundo = Math.min(FUNDO_DO_TROTE, largura * PARTE_DO_FUNDO) / 2;
      if (atual.length > 0) pedacos.push({ fino: false, pontos: [...atual, entrada] });
      pedacos.push({
        fino: true,
        pontos: [entrada, [meio - meioFundo, y], [meio + meioFundo, y], saida],
      });
      atual = [saida];
    } else {
      if (atual.length === 0) atual = [[x, y]];
      if (seguinte && !ehTrote(seguinte)) {
        const proximaAltura = alturaDo(seguinte);
        if (proximaAltura !== y) {
          const rampa = Math.min(
            RAMPA,
            largura * PARTE_DA_RAMPA,
            larguras[i + 1]! * PARTE_DA_RAMPA,
          );
          atual.push([fimDoTrecho - rampa, y], [fimDoTrecho + rampa, proximaAltura]);
        }
      } else if (!seguinte) {
        pedacos.push({ fino: false, pontos: [...atual, [borda, y]] });
      }
    }
    x = fimDoTrecho;
  });

  const caminhos = pedacos.map(({ fino, pontos }) => ({
    fino,
    // `caminhoArredondado` conta a altura do chão para cima; aqui ela vem do alto.
    d: caminhoArredondado(
      pontos.map(([px, py]): Ponto => [px, -py]),
      0,
      fino ? CANTO_DO_TROTE : CANTO,
    ),
  }));
  const contorno = caminhos.map(({ d }, i) => (i === 0 ? d : d.replace('M', 'L'))).join('');
  return {
    traco: umaCasa(traco),
    tracoFino: umaCasa(Math.max(FINO_MINIMO, vao)),
    grossos: caminhos.filter(({ fino }) => !fino).map(({ d }) => d),
    finos: caminhos.filter(({ fino }) => fino).map(({ d }) => d),
    area: `${contorno}L${n(borda)} ${ALTURA_DAS_RAIAS}L${n(inicio)} ${ALTURA_DAS_RAIAS}Z`,
  };
}

type Pedaco = { readonly fino: boolean; readonly pontos: readonly Ponto[] };

const umaCasa = (valor: number) => Math.round(valor * 10) / 10;

function alturaDo(trecho: Trecho): number {
  const { zona } = trecho;
  return alturaNaRaia(zona && !ehTrote(trecho) ? (zona.de + zona.ate) / 2 : ZONA_DO_TROTE);
}

/** Só repetição afina o traço: um desaquecimento curto num longão não muda a linha inteira. */
function espessura(trechos: readonly Trecho[], larguras: readonly number[]): number {
  const daRepeticao = larguras.filter((_, i) => trechos[i]!.papel === 'repeticao');
  const maisEstreita = Math.min(...daRepeticao);
  return Math.min(TRACO, Math.max(TRACO_MINIMO, maisEstreita * PARTE_DA_REPETICAO));
}
