// O treino em palavras: nome, medida, blocos e "Como fazer" (2-ux.md, "Nomes e formatos").
import {
  acabaModerado,
  semZona,
  type Bloco,
  type FaixaDePace,
  type Intensidade,
  type Nivel,
  type ResumoDoTreino,
  type TipoDeAtividade,
  type TipoDeCorrida,
  type TipoDeObjetivo,
  type TipoDeTreino,
  type Treino,
  type Zona,
} from '@app-corrida/rules-engine';

import { falar, juntar } from './falar';
import {
  contar,
  distancia,
  distanciaDeRepeticao,
  distanciaEstimada,
  duracaoEstimada,
  faixaDePace,
  maiuscula,
  minuscula,
  minutosDoTrecho,
  minutosInteiros,
  NBSP,
  numero,
} from './formatos';

export const NOME_DA_ATIVIDADE: Readonly<Record<TipoDeAtividade, string>> = {
  superiores: 'Superiores',
  inferiores: 'Inferiores',
  natacao: 'Natação',
  ciclismo: 'Ciclismo',
  funcional: 'Funcional',
  esporteComBola: 'Esporte com bola',
  iogaOuPilates: 'Ioga ou pilates',
};

export const NOME_DO_TIPO: Readonly<Record<TipoDeTreino, string>> = {
  leve: 'Leve',
  longao: 'Longão',
  progressivo: 'Progressivo',
  limiar: 'Limiar',
  intervalado: 'Intervalado',
  ritmoDoObjetivo: 'Ritmo do objetivo',
  corridaECaminhada: 'Corrida e caminhada',
  objetivo: 'Objetivo',
  ...NOME_DA_ATIVIDADE,
};

export const NOME_DO_NIVEL: Readonly<Record<Nivel, string>> = {
  naoPraticante: 'Começando do zero',
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

export interface TextoDaOpcao<T> {
  readonly valor: T;
  readonly titulo: string;
  readonly apoio: string;
}

export const OPCOES_DE_NIVEL: readonly TextoDaOpcao<Nivel>[] = [
  {
    valor: 'naoPraticante',
    titulo: NOME_DO_NIVEL.naoPraticante,
    apoio: 'Não corre, ou ainda não passa de 5 minutos sem parar.',
  },
  {
    valor: 'iniciante',
    titulo: NOME_DO_NIVEL.iniciante,
    apoio: `Até 2 corridas por semana. 5${NBSP}km sem parar ainda é difícil.`,
  },
  {
    valor: 'intermediario',
    titulo: NOME_DO_NIVEL.intermediario,
    apoio: `2 ou 3 corridas por semana. Já corre 5${NBSP}km sem parar.`,
  },
  {
    valor: 'avancado',
    titulo: NOME_DO_NIVEL.avancado,
    apoio: `3 ou mais corridas por semana há meses. Faz 10${NBSP}km com conforto e já treinou ritmo.`,
  },
];

export const OPCOES_DE_OBJETIVO: readonly TextoDaOpcao<TipoDeObjetivo>[] = [
  {
    valor: 'completar',
    titulo: 'Completar uma distância',
    apoio: `Os primeiros 5${NBSP}km, uma meia maratona.`,
  },
  {
    valor: 'melhorarTempo',
    titulo: 'Melhorar o tempo numa distância',
    apoio: 'Com data marcada, para uma prova ou um teste.',
  },
  {
    valor: 'semObjetivo',
    titulo: 'Sem objetivo definido',
    apoio: 'Só correr com regularidade.',
  },
];

export function ehAtividade(tipo: TipoDeTreino): tipo is TipoDeAtividade {
  return tipo in NOME_DA_ATIVIDADE;
}

export function ehCorrida(tipo: TipoDeTreino): tipo is TipoDeCorrida {
  return !ehAtividade(tipo);
}

// --- Nome e medida -------------------------------------------------------------------------------

export interface MedidaDoTreino {
  readonly numero: string;
  readonly unidade: string;
}

/** O número em destaque: distância ou, na corrida e caminhada, o tempo. Nulo em outra atividade. */
export function medidaDoTreino(treino: ResumoDoTreino): MedidaDoTreino | null {
  if (ehAtividade(treino.tipo)) return null;
  if (treino.tipo === 'corridaECaminhada') {
    return { numero: String(minutosInteiros(treino.duracaoMin ?? 0)), unidade: 'min' };
  }
  return { numero: numero(treino.distanciaKm ?? 0), unidade: 'km' };
}

/** "8,5 km", "34 min" ou vazio em outra atividade. */
export function medidaEmTexto(treino: ResumoDoTreino): string {
  const medida = medidaDoTreino(treino);
  return medida ? `${medida.numero}${NBSP}${medida.unidade}` : '';
}

/** Ao lado do número: "cerca de 50 min" ou, na corrida e caminhada, "cerca de 3,5 km". */
export function apoioDaMedida(treino: ResumoDoTreino): string | null {
  if (ehAtividade(treino.tipo)) return null;
  if (treino.tipo === 'corridaECaminhada') {
    return treino.distanciaKm === null ? null : distanciaEstimada(treino.distanciaKm);
  }
  return treino.duracaoMin === null ? null : duracaoEstimada(treino.duracaoMin);
}

/** `{Treino}`: "Leve 5 km", "Corrida e caminhada 34 min", "Superiores". */
export function nomeDoTreino(treino: ResumoDoTreino): string {
  return [NOME_DO_TIPO[treino.tipo], medidaEmTexto(treino)].filter(Boolean).join(' ');
}

/** `{treino}`, no meio da frase: "leve 5 km". */
export function treinoNaFrase(treino: ResumoDoTreino): string {
  return minuscula(nomeDoTreino(treino));
}

/** `{limiar}`: só o tipo, no meio da frase. */
export function tipoNaFrase(tipo: TipoDeTreino): string {
  return minuscula(NOME_DO_TIPO[tipo]);
}

/** Numa lista falada, a vírgula separa o tipo da medida: "leve, 5 quilômetros". */
export function treinoFalado(treino: ResumoDoTreino): string {
  return falar([tipoNaFrase(treino.tipo), medidaEmTexto(treino)].filter(Boolean).join(', '));
}

// --- Como fazer ----------------------------------------------------------------------------------

const DE_OUTRA_ATIVIDADE =
  'O plano só reserva o dia e cuida para não pesar antes de um treino puxado. O treino em si é com você.';

const COMO_FAZER: Readonly<Record<TipoDeCorrida, string>> = {
  leve: 'Corra num ritmo em que dá para conversar. Se faltar ar, desacelere. Caminhar um pouco também vale.',
  longao:
    'É o treino mais importante da semana. Vá devagar do começo ao fim: aqui vale a distância, não a velocidade.',
  progressivo:
    'Comece leve e acelere um pouco a cada trecho. Guarde fôlego: o mais puxado vem logo antes do desaquecimento.',
  limiar:
    'Corra forte e constante nas repetições, num ritmo que você seguraria por cerca de uma hora. Só saem palavras soltas. No trote, recupere o fôlego.',
  intervalado:
    'Corra muito forte nas repetições, sem disparar: a última deve sair no ritmo da primeira. A zona 5 demora a aparecer, então siga o esforço. No trote, vá bem devagar.',
  ritmoDoObjetivo:
    'É um ensaio do ritmo do dia. Termine com a sensação de que dava para fazer mais.',
  corridaECaminhada:
    'Corra devagar, num ritmo em que dá para conversar. Use a caminhada para recuperar o fôlego.',
  objetivo: 'Comece mais devagar do que dá vontade e cresça no final.',
};

const LONGAO_COM_FINAL_MODERADO =
  'Vá devagar na parte leve. Só no trecho moderado aperte um pouco, sem perder as frases curtas.';

/**
 * Nulo em corrida com os blocos antigos: o texto fala de zona e de trechos que ela não tem, e ela já
 * passou (RN-69).
 */
export function comoFazer(treino: Pick<Treino, 'tipo' | 'blocos'>): string | null {
  if (ehAtividade(treino.tipo)) return DE_OUTRA_ATIVIDADE;
  if (semZona(treino)) return null;
  if (acabaModerado(treino)) return LONGAO_COM_FINAL_MODERADO;
  return COMO_FAZER[treino.tipo];
}

// --- Blocos --------------------------------------------------------------------------------------
//
// O mesmo bloco sai em dois formatos (ADR 0250): no Hoje, uma linha com o que segurar; no detalhe,
// duas, com o esforço e a zona embaixo. Bloco sem zona é de treino de antes da entrega 002 e mostra
// só o que está salvo (RN-69).

const NOME_DA_INTENSIDADE: Readonly<Record<Intensidade, string>> = {
  bemLeve: 'Bem leve',
  leve: 'Leve',
  moderado: 'Moderado',
  forte: 'Forte',
  muitoForte: 'Muito forte',
};

/** RN-63: o esforço em palavras, que vale mais que a zona e o pace. */
const COMO_SENTIR: Readonly<Record<Intensidade, string>> = {
  bemLeve: 'dá para cantar',
  leve: 'dá para conversar',
  moderado: 'frases curtas',
  forte: 'só palavras soltas',
  muitoForte: 'sem conversa',
};

/** "Leve, dá para conversar". */
export function intensidadeEmPalavras(intensidade: Intensidade): string {
  return `${NOME_DA_INTENSIDADE[intensidade]}, ${COMO_SENTIR[intensidade]}`;
}

/** "zona 2" ou "zona 1 ou 2", sempre por extenso. Nula em treino antigo e no trote. */
export function zonaEmTexto(zona: Zona | null | undefined): string | null {
  if (!zona) return null;
  const qual = zona.de === zona.ate ? String(zona.de) : `${zona.de} ou${NBSP}${zona.ate}`;
  return `zona${NBSP}${qual}`;
}

const emLista = (partes: readonly (string | null)[]) => partes.filter(Boolean).join(', ');

/** "Forte, só palavras soltas, zona 4". */
const esforcoEZona = ({ intensidade, zona }: Pick<Bloco, 'intensidade' | 'zona'>) =>
  emLista([intensidadeEmPalavras(intensidade), zonaEmTexto(zona)]);

/** "De 5 minutos e 50 a 6 minutos e 10 por quilômetro". O da meta é um só, e não tem o "De". */
const paceFalado = (pace: FaixaDePace) =>
  pace.rapido === pace.lento ? faixaDePace(pace) : `De ${faixaDePace(pace)}`;

/** Para o leitor de tela, na ordem nome, esforço, zona e pace. */
const blocoFalado = (
  nome: string,
  { esforco, zona, pace }: { esforco?: string; zona?: Zona | null; pace?: FaixaDePace | null },
) => {
  const daZona = zonaEmTexto(zona);
  return falar(
    juntar([
      nome,
      esforco && maiuscula(esforco),
      daZona && maiuscula(daZona),
      pace && paceFalado(pace),
    ]),
  );
};

/** O que o bloco é e quanto: "Aquecimento 1,5 km", "3 × 1 km", "Corrida 25 min". */
function nomeDoBloco(bloco: Bloco): string {
  const { papel, distanciaKm, duracaoMin, recuperacao, vezes, intensidade } = bloco;
  if (distanciaKm === null) {
    const duracao = minutosDoTrecho(duracaoMin ?? 0);
    if (papel === 'caminhada') return `Caminhada ${duracao}`;
    if (!recuperacao) return `Corrida ${duracao}`;
    const caminhe = minutosDoTrecho(recuperacao.duracaoMin ?? 0);
    return `Corra ${duracao}, caminhe ${caminhe}, ${contar(vezes, 'vez', 'vezes')}`;
  }
  switch (papel) {
    case 'aquecimento':
      return `Aquecimento ${distancia(distanciaKm)}`;
    case 'desaquecimento':
      return `Desaquecimento ${distancia(distanciaKm)}`;
    case 'repeticoes':
      return `${vezes}${NBSP}×${NBSP}${distanciaDeRepeticao(distanciaKm)}`;
    default:
      return `${NOME_DA_INTENSIDADE[intensidade]} ${distancia(distanciaKm)}`;
  }
}

/** Trecho da corrida e caminhada, com a caminhada no meio. */
const ehAlternado = ({ distanciaKm, papel, recuperacao }: Bloco) =>
  distanciaKm === null && papel !== 'caminhada' && recuperacao !== null;

/** "Correndo: leve, dá para conversar, zona 2" */
const correndo = (bloco: Bloco) => `Correndo: ${minuscula(esforcoEZona(bloco))}`;

type DoTreino = Pick<Treino, 'tipo' | 'blocos'>;

export interface LinhaNoHoje {
  readonly nome: string;
  /** O que segurar, à direita. */
  readonly valor?: string;
  readonly tipoDoValor?: 'pace' | 'palavra' | 'apagado';
  /** "zona 2", depois do valor. */
  readonly zona?: string;
  /** Segunda linha das repetições e da corrida e caminhada. */
  readonly apoio?: string;
  readonly rotuloDeAcessibilidade: string;
}

function linhaNoHoje(bloco: Bloco): LinhaNoHoje {
  const { papel, intensidade, pace, zona, recuperacao } = bloco;
  const nome = nomeDoBloco(bloco);
  if (papel === 'caminhada') return { nome, rotuloDeAcessibilidade: blocoFalado(nome, {}) };
  if (ehAlternado(bloco)) {
    const apoio = correndo(bloco);
    return { nome, apoio, rotuloDeAcessibilidade: blocoFalado(nome, { esforco: apoio }) };
  }
  // Ali ninguém confere o ritmo, e o relógio também não avisa: a zona e o pace estão no detalhe.
  if (papel === 'aquecimento' || papel === 'desaquecimento') {
    const valor = NOME_DA_INTENSIDADE[intensidade];
    return {
      nome,
      valor,
      tipoDoValor: 'apagado',
      rotuloDeAcessibilidade: blocoFalado(nome, { esforco: valor }),
    };
  }
  const sentir = maiuscula(COMO_SENTIR[intensidade]);
  const daZona = zonaEmTexto(zona);
  const trote =
    recuperacao && `com trote de ${distanciaDeRepeticao(recuperacao.distanciaKm ?? 0)} entre elas`;
  const apoio =
    papel === 'repeticoes' ? emLista([NOME_DA_INTENSIDADE[intensidade], trote]) : undefined;
  return {
    nome,
    ...(pace
      ? { valor: faixaDePace(pace), tipoDoValor: 'pace' }
      : { valor: sentir, tipoDoValor: 'palavra' }),
    ...(daZona ? { zona: daZona } : null),
    ...(apoio ? { apoio } : null),
    rotuloDeAcessibilidade: blocoFalado(nome, {
      esforco: juntar([apoio, !pace && sentir]),
      zona,
      pace,
    }),
  };
}

/** No Hoje, uma linha por bloco, na ordem em que se corre. Vazio em outra atividade. */
export function linhasNoHoje({ blocos }: DoTreino): LinhaNoHoje[] {
  return blocos.map(linhaNoHoje);
}

export interface LinhaNoDetalhe {
  readonly nome: string;
  readonly pace?: string;
  /** O esforço e a zona, embaixo. */
  readonly apoio: string;
  readonly rotuloDeAcessibilidade: string;
}

function linhaNoDetalhe(
  nome: string,
  esforco: string,
  { zona, pace }: Pick<Bloco, 'zona' | 'pace'>,
): LinhaNoDetalhe {
  return {
    nome,
    ...(pace ? { pace: faixaDePace(pace) } : null),
    apoio: emLista([maiuscula(esforco), zonaEmTexto(zona)]),
    rotuloDeAcessibilidade: blocoFalado(nome, { esforco, zona, pace }),
  };
}

function noDetalhe(bloco: Bloco, tipo: TipoDeTreino): LinhaNoDetalhe[] {
  const { papel, intensidade, pace, zona, recuperacao } = bloco;
  const nome = nomeDoBloco(bloco);
  if (papel === 'caminhada') {
    const apoio = maiuscula(zonaEmTexto(zona) ?? '');
    return [{ nome, apoio, rotuloDeAcessibilidade: blocoFalado(nome, { zona }) }];
  }
  if (ehAlternado(bloco)) {
    const caminhando = zonaEmTexto(recuperacao?.zona);
    const apoio = caminhando
      ? `${correndo(bloco)}. Caminhando: ${caminhando}.`
      : `${correndo(bloco)}.`;
    return [{ nome, apoio, rotuloDeAcessibilidade: blocoFalado(nome, { esforco: apoio }) }];
  }
  if (tipo === 'objetivo') {
    // A meta é um pace só. Sem meta, o objetivo tem uma faixa, que não é meta (P-201).
    const daMeta = pace !== null && pace.rapido === pace.lento;
    return [
      linhaNoDetalhe(daMeta ? 'Ritmo da meta' : 'Ritmo', intensidadeEmPalavras(intensidade), bloco),
    ];
  }
  // Bloco que já se chama "Leve 4 km" não repete o nome do esforço.
  const jaDizOEsforco = papel === 'corrida' && bloco.distanciaKm !== null;
  const principal = linhaNoDetalhe(
    nome,
    jaDizOEsforco ? COMO_SENTIR[intensidade] : intensidadeEmPalavras(intensidade),
    bloco,
  );
  if (!recuperacao) return [principal];
  const doTrote = `Trote de ${distanciaDeRepeticao(recuperacao.distanciaKm ?? 0)} entre elas`;
  return [
    principal,
    linhaNoDetalhe(doTrote, intensidadeEmPalavras(recuperacao.intensidade), recuperacao),
  ];
}

/** No detalhe, com o esforço e a zona em todo bloco, e o trote em linha própria. */
export function linhasNoDetalhe({ tipo, blocos }: DoTreino): LinhaNoDetalhe[] {
  return blocos.flatMap((bloco) => noDetalhe(bloco, tipo));
}

/** Embaixo do último bloco, uma vez só (RN-64). Nula em treino sem zona. */
export function explicacaoDaZona({ blocos }: Pick<Treino, 'blocos'>): string | null {
  if (!blocos.some(({ zona }) => zona)) return null;
  const comPace = blocos.some(({ pace }) => pace);
  return `Zona é a faixa da frequência cardíaca, de 1 a 5, que o relógio mostra. Sem relógio ou na dúvida, siga as palavras: se dá para conversar, está leve, mesmo em outra zona${comPace ? ' ou pace' : ''}.`;
}

/** Dia do objetivo, no Hoje, sem meta: "Ritmo de 6:10 a 6:40/km". Nulo sem pace. */
export function ritmoDoDia({ blocos }: Pick<Treino, 'blocos'>): string | null {
  const pace = blocos[0]?.pace;
  return pace ? `Ritmo de ${faixaDePace(pace)}` : null;
}

/** Dia do objetivo, no Hoje: "Forte, só palavras soltas, zona 4". */
export function esforcoDoDia({ blocos }: Pick<Treino, 'blocos'>): string {
  return blocos[0] ? esforcoEZona(blocos[0]) : '';
}

/** O treino inteiro numa frase, para o leitor de tela: o que está na tela do Hoje. */
export function treinoInteiroFalado(treino: Treino): string {
  const apoio = apoioDaMedida(treino);
  const cabeca = [NOME_DO_TIPO[treino.tipo], medidaEmTexto(treino), apoio].filter(Boolean);
  return [
    falar(cabeca.join(', ')),
    ...linhasNoHoje(treino).map((bloco) => bloco.rotuloDeAcessibilidade),
  ].join('. ');
}
