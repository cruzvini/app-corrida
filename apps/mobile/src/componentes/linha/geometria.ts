// Geometria da linha do treino (ADR 0242): a altura é o esforço, e a largura, a distância ou o
// tempo. Funções puras, portadas do script de docs/entregas/001-meu-plano-no-celular/prototipo.html.
import type { Esforco, Trecho } from '../tipos';

export type Ponto = readonly [x: number, y: number];

/** Altura de cada esforço sobre a altura base. */
export const ALTURA_DO_ESFORCO: Readonly<Record<Esforco, number>> = {
  caminhada: 0.16,
  leve: 0.36,
  moderado: 0.68,
  forte: 1,
};

/** A rampa entre dois esforços nunca passa desta parte do trecho. */
const PARTE_DA_RAMPA = 0.42;

const somar = (valores: readonly number[]) => valores.reduce((soma, valor) => soma + valor, 0);

/** Só trechos com tamanho entram no desenho. */
const comTamanho = (trechos: readonly Trecho[]) => trechos.filter((trecho) => trecho.tamanho > 0);

/** Soma dos tamanhos: a distância ou o tempo do treino. */
export const tamanhoTotal = (trechos: readonly Trecho[]) =>
  somar(comTamanho(trechos).map((trecho) => trecho.tamanho));

/**
 * Vértices do treino, com y para cima a partir do chão. O primeiro e o último ficam no chão, nas
 * bordas da largura.
 */
export function pontosDoTreino(
  trechos: readonly Trecho[],
  largura: number,
  altura: number,
  { margem, rampa }: { margem: number; rampa: number },
): Ponto[] {
  const validos = comTamanho(trechos);
  const total = tamanhoTotal(validos);
  const pontos: Ponto[] = [[0, 0]];
  let x = margem;
  let alturaAnterior = 0;
  let larguraAnterior = 0;

  validos.forEach((trecho, i) => {
    const larguraDoTrecho = (trecho.tamanho / total) * (largura - 2 * margem);
    const y = ALTURA_DO_ESFORCO[trecho.esforco] * altura;
    const rampaDaPonta = Math.min(rampa, larguraDoTrecho * PARTE_DA_RAMPA);

    if (i === 0) {
      pontos.push([x, 0], [x + rampaDaPonta, y]);
    } else if (y !== alturaAnterior) {
      const meia = Math.min(rampaDaPonta, larguraAnterior * PARTE_DA_RAMPA) / 2;
      pontos.push([x - meia, alturaAnterior], [x + meia, y]);
    }

    x += larguraDoTrecho;
    if (i === validos.length - 1) pontos.push([x - rampaDaPonta, y], [x, 0]);
    alturaAnterior = y;
    larguraAnterior = larguraDoTrecho;
  });

  pontos.push([largura, 0]);
  return pontos;
}

/** Número curto para o atributo `d` do SVG. */
const n = (valor: number) => String(Math.round(valor * 10) / 10);

/**
 * Caminho SVG pelos pontos, com os cantos arredondados. Aqui o y vira para baixo: o chão fica em
 * `chao`.
 */
export function caminhoArredondado(pontos: readonly Ponto[], chao: number, raio: number): string {
  const vertices = pontos.map(([x, y]): Ponto => [x, chao - y]);
  return vertices
    .map(([x, y], i) => {
      const anterior = vertices[i - 1];
      const proximo = vertices[i + 1];
      if (!anterior) return `M${n(x)} ${n(y)}`;
      if (!proximo) return `L${n(x)} ${n(y)}`;

      const ate = Math.hypot(x - anterior[0], y - anterior[1]);
      const depois = Math.hypot(proximo[0] - x, proximo[1] - y);
      const r = Math.min(raio, ate / 2, depois / 2);
      if (r < 0.3) return `L${n(x)} ${n(y)}`;

      const entrada = [
        x - ((x - anterior[0]) / ate) * r,
        y - ((y - anterior[1]) / ate) * r,
      ] as const;
      const saida = [
        x + ((proximo[0] - x) / depois) * r,
        y + ((proximo[1] - y) / depois) * r,
      ] as const;
      return `L${n(entrada[0])} ${n(entrada[1])}Q${n(x)} ${n(y)} ${n(saida[0])} ${n(saida[1])}`;
    })
    .join('');
}

// Linha grande, do Hoje e do detalhe ---------------------------------------------------------

const GRANDE = {
  /** O chão entra e sai pelas bordas da tela. */
  margem: 20,
  rampa: 14,
  canto: 7,
  traco: 8,
  tracoMinimo: 4,
  /** O traço não passa desta parte do trecho mais estreito. */
  parteDoTrecho: 0.62,
  /** Do topo do desenho ao centro do traço mais alto. */
  topo: 5,
  /** Do centro do chão até a base do desenho. */
  base: 5,
} as const;

export type DesenhoDaLinha = {
  readonly largura: number;
  readonly altura: number;
  readonly traco: number;
  /** O contorno do treino. */
  readonly contorno: string;
  /** A área embaixo do contorno, até a base do desenho. */
  readonly area: string;
};

/** A linha do treino de borda a borda. Ocupa só a altura do maior esforço: um leve é baixo. */
export function desenharLinha(
  trechos: readonly Trecho[],
  largura: number,
  alturaBase: number,
): DesenhoDaLinha {
  const validos = comTamanho(trechos);
  const maiorAltura = Math.max(0, ...validos.map((t) => ALTURA_DO_ESFORCO[t.esforco])) * alturaBase;
  const chao = GRANDE.topo + maiorAltura;
  const altura = chao + GRANDE.base;

  const menorTrecho = Math.min(...validos.map((t) => t.tamanho));
  const larguraDoMenor =
    (menorTrecho / tamanhoTotal(validos)) * Math.max(0, largura - 2 * GRANDE.margem);
  const traco = validos.length
    ? Math.min(GRANDE.traco, Math.max(GRANDE.tracoMinimo, GRANDE.parteDoTrecho * larguraDoMenor))
    : GRANDE.traco;

  const contorno = caminhoArredondado(
    pontosDoTreino(validos, largura, alturaBase, GRANDE),
    chao,
    GRANDE.canto,
  );
  return {
    largura,
    altura,
    traco: Math.round(traco * 10) / 10,
    contorno,
    area: `${contorno}L${n(largura)} ${n(altura)}L0 ${n(altura)}Z`,
  };
}

// Silhueta, da faixa, do Plano e do antes e depois ------------------------------------------

const PEQUENA = {
  rampa: 4,
  canto: 2,
  traco: 2,
  larguraMinima: 12,
  larguraMinimaComBlocos: 28,
  larguraDasRepeticoes: 36,
  repeticoes: 3,
} as const;

/** Trechos mais fortes que os dois vizinhos: as repetições de um intervalado ou de um limiar. */
function repeticoesDe(trechos: readonly Trecho[]): Trecho[] {
  return trechos.filter((trecho, i) => {
    const antes = trechos[i - 1];
    const depois = trechos[i + 1];
    if (!antes || !depois) return false;
    const altura = ALTURA_DO_ESFORCO[trecho.esforco];
    return ALTURA_DO_ESFORCO[antes.esforco] < altura && ALTURA_DO_ESFORCO[depois.esforco] < altura;
  });
}

/**
 * Em tamanho pequeno, várias repetições viram um borrão: mostra até 3, com trechos iguais.
 * Treino sem repetição volta como veio.
 */
export function simplificar(trechos: readonly Trecho[]): readonly Trecho[] {
  const repeticoes = repeticoesDe(trechos);
  const [repeticao] = repeticoes;
  const primeiro = trechos[0];
  const ultimo = trechos.at(-1);
  if (repeticoes.length < 2 || !repeticao || !primeiro || !ultimo) return trechos;

  const descanso = trechos[trechos.indexOf(repeticao) + 1] ?? ultimo;
  const quantas = Math.min(PEQUENA.repeticoes, repeticoes.length);
  const meio = Array.from({ length: quantas }, (_, i): Trecho[] => {
    const forte = { esforco: repeticao.esforco, tamanho: 0.95 };
    return i < quantas - 1 ? [forte, { esforco: descanso.esforco, tamanho: 0.95 }] : [forte];
  }).flat();
  return [
    { esforco: primeiro.esforco, tamanho: 1.5 },
    ...meio,
    { esforco: ultimo.esforco, tamanho: 1.1 },
  ];
}

/**
 * Pontos por quilômetro da semana inteira. Se a maior corrida passaria da largura máxima, a semana
 * toda encolhe junto, para as larguras continuarem comparáveis.
 */
export function escalaDaSemana(
  distancias: readonly number[],
  { porKm, larguraMaxima }: { porKm: number; larguraMaxima: number },
): number {
  const maior = Math.max(0, ...distancias);
  return maior * porKm > larguraMaxima ? larguraMaxima / maior : porKm;
}

export type DesenhoDaSilhueta = {
  readonly largura: number;
  readonly altura: number;
  readonly traco: number;
  readonly caminho: string;
};

/**
 * Forma fechada do treino, apoiada embaixo. A escala da altura é fixa, para comparar treinos de olho.
 * `justa` tira a sobra de cima: numa lista, o desenho fica no centro da linha (P-112).
 */
export function desenharSilhueta(
  trechos: readonly Trecho[],
  altura: number,
  medida: { readonly porKm: number } | { readonly largura: number },
  justa = false,
): DesenhoDaSilhueta {
  const { traco } = PEQUENA;
  const validos = comTamanho(trechos);
  const simples = simplificar(validos);
  const temRepeticoes = simples !== validos;
  const minima = temRepeticoes
    ? PEQUENA.larguraDasRepeticoes
    : validos.length > 1
      ? PEQUENA.larguraMinimaComBlocos
      : PEQUENA.larguraMinima;
  const util =
    'largura' in medida ? medida.largura : Math.max(minima, tamanhoTotal(validos) * medida.porKm);
  const rampa = Math.min(PEQUENA.rampa, util * (temRepeticoes ? 0.055 : 0.12));

  const pontos = pontosDoTreino(simples, util, altura - traco, { margem: 0, rampa })
    // O primeiro e o último ponto são o chão até as bordas, que aqui não existe.
    .slice(1, -1)
    .map(([x, y]): Ponto => [x + traco / 2, y]);
  const usada = justa && validos.length ? Math.max(...pontos.map(([, y]) => y)) + traco : altura;
  return {
    largura: util + traco,
    altura: usada,
    traco,
    caminho: validos.length
      ? `${caminhoArredondado(pontos, usada - traco / 2, PEQUENA.canto)}Z`
      : '',
  };
}

// Plano inteiro: um degrau por semana ---------------------------------------------------------

/**
 * Degraus do volume semanal. `aberto` deixa a linha entrar e sair na altura das pontas, para ir de
 * borda a borda; sem ele, ela sobe e desce até o chão.
 */
export function pontosDoVolume(
  semanas: readonly number[],
  {
    largura,
    altura,
    maximo,
    total,
    aberto = false,
    rampa = 5,
  }: {
    largura: number;
    altura: number;
    maximo: number;
    total: number;
    aberto?: boolean;
    rampa?: number;
  },
): Ponto[] {
  if (!semanas.length || maximo <= 0 || total <= 0) return [];
  const degrau = largura / total;
  const meiaRampa = Math.min(rampa, degrau * 0.3) / 2;
  const pontos: Ponto[] = aberto ? [] : [[0, 0]];
  let anterior: number | null = null;

  semanas.forEach((volume, i) => {
    const y = (volume / maximo) * altura;
    const x = i * degrau;
    if (anterior === null) pontos.push([0, y]);
    else if (y !== anterior) pontos.push([x - meiaRampa, anterior], [x + meiaRampa, y]);
    anterior = y;
  });

  const fim = semanas.length * degrau;
  pontos.push([fim, anterior ?? 0]);
  if (!aberto) pontos.push([fim, 0]);
  return pontos;
}

/** Largura mínima de um número de semana, para dois vizinhos não encostarem. */
const LARGURA_DO_NUMERO = 20;

/**
 * De quantas em quantas semanas o gráfico mostra o número: todas, uma sim e outra não, ou uma a
 * cada 4. Acima de 26 semanas é sempre uma a cada 4 (3-design.md).
 */
export function passoDosNumeros(total: number, larguraDaSemana: number, escala = 1): number {
  if (total > 26) return 4;
  const minima = LARGURA_DO_NUMERO * escala;
  return [1, 2, 4].find((passo) => passo * larguraDaSemana >= minima) ?? 4;
}

/** A semana atual sempre tem número, e as vizinhas dela dão lugar quando o passo é maior que 1. */
export function semanaTemNumero(indice: number, passo: number, atual: number | null): boolean {
  if (passo === 1 || indice === atual) return true;
  return indice % passo === passo - 1 && (atual === null || Math.abs(indice - atual) >= passo);
}

// Marca do primeiro passo do setup ------------------------------------------------------------

/** O pulso do ícone Ritmo que vira treino, na largura de 390 do desenho. */
const PULSO: readonly Ponto[] = [
  [-6, 24],
  [34, 24],
  [48, 48],
  [66, 4],
  [86, 78],
  [104, 24],
  [186, 24],
  [194, 62],
  [222, 62],
  [230, 24],
  [242, 24],
  [250, 62],
  [278, 62],
  [286, 24],
  [298, 24],
  [306, 62],
  [334, 62],
  [342, 24],
];

/** O chão depois do último pico vai até a borda, qualquer que seja a largura da tela. */
export function caminhoDaMarca(largura: number): string {
  return caminhoArredondado([...PULSO, [Math.max(largura, 390) + 6, 24]], 89, 6);
}
