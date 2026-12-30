// A linha do dia sem corrida: o mesmo traço, na largura da tela, desenha a atividade (ADR 0265). Os
// caminhos são os das funções LA e AREA do protótipo da entrega 003, com y para baixo.
import type { Atividade } from '../tipos';
import { caminhoArredondado, n, type Ponto } from './geometria';

/** O traço acaba em 74. O resto, no feito, é a área cheia, que fecha o topo (ADR 0274). */
export const ALTURA_DA_ATIVIDADE = 86;
export const TRACO_DA_ATIVIDADE = 8;

const MEIO = 40;
const CHAO = 70;

type Retangulo = {
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly altura: number;
};

export type DesenhoDaAtividade = {
  readonly contorno: string;
  /** O que fica cheio no treino feito, até a base do desenho. */
  readonly area: string;
  /** Peças cheias por cima do traço: as anilhas. */
  readonly pecas: readonly Retangulo[];
};

/** Fecha o contorno pela base, de borda a borda. */
const ateABase = (contorno: string) => `${contorno}V${ALTURA_DA_ATIVIDADE}H0Z`;
const soDeLinha = (contorno: string): DesenhoDaAtividade => ({
  contorno,
  area: ateABase(contorno),
  pecas: [],
});

/** Uma barra de borda a borda, com duas anilhas de cada lado. */
function musculacao(largura: number): DesenhoDaAtividade {
  const anilha = (x: number, larguraDela: number, altura: number): Retangulo => ({
    x,
    y: MEIO - altura / 2,
    largura: larguraDela,
    altura,
  });
  return {
    ...soDeLinha(`M0 ${MEIO}H${n(largura)}`),
    pecas: [
      anilha(36, 12, 36),
      anilha(53, 14, 68),
      anilha(largura - 67, 14, 68),
      anilha(largura - 48, 12, 36),
    ],
  };
}

const ONDAS = 4;

function natacao(largura: number): DesenhoDaAtividade {
  const onda = largura / ONDAS;
  const [a, b, meia] = [0.18, 0.32, 0.5].map((parte) => n(onda * parte));
  const umaOnda = `c${a} -30 ${b} -30 ${meia} 0s${b} 30 ${meia} 0`;
  // Quatro ondas arredondadas podem parar um décimo antes da borda: a base fecha na largura certa.
  const contorno = `M0 ${MEIO}${umaOnda.repeat(ONDAS)}`;
  return {
    contorno,
    area: `${contorno}L${n(largura)} ${MEIO}V${ALTURA_DA_ATIVIDADE}H0Z`,
    pecas: [],
  };
}

const RODA = { raio: 28, y: 42, doMeio: 52 } as const;

function ciclismo(largura: number): DesenhoDaAtividade {
  const chao = `M0 ${CHAO}H${n(largura)}`;
  const roda = (centro: number) =>
    `M${n(centro - RODA.raio)} ${RODA.y}` +
    `a${RODA.raio} ${RODA.raio} 0 1 0 ${2 * RODA.raio} 0` +
    `a${RODA.raio} ${RODA.raio} 0 1 0 ${-2 * RODA.raio} 0`;
  const rodas = roda(largura / 2 - RODA.doMeio) + roda(largura / 2 + RODA.doMeio);
  return { contorno: chao + rodas, area: ateABase(chao) + rodas, pecas: [] };
}

function funcional(largura: number): DesenhoDaAtividade {
  const pontos = [
    [0, CHAO],
    [0.24, CHAO],
    [0.32, 14],
    [0.4, CHAO],
    [0.48, 14],
    [0.56, CHAO],
    [0.64, 14],
    [0.72, CHAO],
    [1, CHAO],
  ].map(([parte = 0, y = 0]): Ponto => [parte * largura, CHAO - y]);
  return soDeLinha(caminhoArredondado(pontos, CHAO, 6));
}

function esporteComBola(largura: number): DesenhoDaAtividade {
  const x = (parte: number) => n(parte * largura);
  const quique = (meio: number, y: number, fim: number) => `Q${x(meio)} ${y} ${x(fim)} ${CHAO}`;
  return soDeLinha(
    `M0 ${CHAO}H${x(0.18)}` +
      quique(0.31, -42, 0.44) +
      quique(0.53, 2, 0.62) +
      quique(0.68, 34, 0.74) +
      `H${x(1)}`,
  );
}

function iogaOuPilates(largura: number): DesenhoDaAtividade {
  const x = (parte: number) => n(parte * largura);
  return soDeLinha(
    `M0 ${CHAO}C${x(0.3)} ${CHAO} ${x(0.28)} 12 ${x(0.5)} 12S${x(0.7)} ${CHAO} ${x(1)} ${CHAO}`,
  );
}

const DESENHOS: Readonly<Record<Atividade, (largura: number) => DesenhoDaAtividade>> = {
  musculacao,
  natacao,
  ciclismo,
  funcional,
  esporteComBola,
  iogaOuPilates,
};

export const desenharAtividade = (atividade: Atividade, largura: number): DesenhoDaAtividade =>
  DESENHOS[atividade](largura);
