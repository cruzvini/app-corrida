// O treino em palavras: nome, medida, blocos e "Como fazer" (2-ux.md, "Nomes e formatos").
import {
  acabaModerado,
  type Bloco,
  type Intensidade,
  type Nivel,
  type ResumoDoTreino,
  type TipoDeAtividade,
  type TipoDeCorrida,
  type TipoDeObjetivo,
  type TipoDeTreino,
  type Treino,
} from '@app-corrida/rules-engine';

import { falar } from './falar';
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

export function comoFazer(treino: Pick<Treino, 'tipo' | 'blocos'>): string {
  if (ehAtividade(treino.tipo)) return DE_OUTRA_ATIVIDADE;
  if (acabaModerado(treino)) return LONGAO_COM_FINAL_MODERADO;
  return COMO_FAZER[treino.tipo];
}

// --- Blocos --------------------------------------------------------------------------------------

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

export interface LinhaDoBloco {
  readonly nome: string;
  /** Pace ou intensidade, à direita. Vazio na caminhada. */
  readonly valor: string;
  readonly rotuloDeAcessibilidade: string;
}

function linha(nome: string, bloco: Pick<Bloco, 'pace' | 'intensidade'>, valor: string) {
  const falado = bloco.pace
    ? `de ${faixaDePace(bloco.pace)}`
    : minuscula(intensidadeEmPalavras(bloco.intensidade));
  return { nome, valor, rotuloDeAcessibilidade: falar(`${nome}, ${falado}`) };
}

/** Pace ou, sem ele, só o nome do esforço, que cabe ao lado do nome do bloco. */
function comEsforco(nome: string, bloco: Bloco): LinhaDoBloco {
  const valor = bloco.pace ? faixaDePace(bloco.pace) : NOME_DA_INTENSIDADE[bloco.intensidade];
  return linha(nome, bloco, valor);
}

/** Bloco que já se chama "Leve 4 km": à direita, sem pace, vai o que se sente. */
function comNomeDoEsforco(bloco: Bloco): LinhaDoBloco {
  const nome = `${NOME_DA_INTENSIDADE[bloco.intensidade]} ${distancia(bloco.distanciaKm ?? 0)}`;
  if (bloco.pace) return linha(nome, bloco, faixaDePace(bloco.pace));
  const sentir = COMO_SENTIR[bloco.intensidade];
  return {
    nome,
    valor: maiuscula(sentir),
    rotuloDeAcessibilidade: falar(`${nome}, ${sentir}`),
  };
}

function blocoUnico(bloco: Bloco, tipo: TipoDeTreino): LinhaDoBloco {
  // A meta é um pace só. Sem meta, o objetivo tem uma faixa, que não é meta (P-201).
  if (tipo === 'objetivo' && bloco.pace && bloco.pace.rapido === bloco.pace.lento)
    return comEsforco('Ritmo da meta', bloco);
  return bloco.pace
    ? comEsforco('Ritmo', bloco)
    : linha('Ritmo', bloco, intensidadeEmPalavras(bloco.intensidade));
}

function repeticoes(bloco: Bloco): LinhaDoBloco[] {
  const { recuperacao, vezes } = bloco;
  const principal = comEsforco(
    `${vezes}${NBSP}×${NBSP}${distanciaDeRepeticao(bloco.distanciaKm ?? 0)}`,
    bloco,
  );
  if (!recuperacao) return [principal];
  const trote = { ...bloco, intensidade: recuperacao.intensidade, pace: recuperacao.pace };
  return [
    principal,
    comEsforco(
      `Trote de ${distanciaDeRepeticao(recuperacao.distanciaKm ?? 0)} entre as repetições`,
      trote,
    ),
  ];
}

function daCaminhada(bloco: Bloco): LinhaDoBloco {
  const { papel, duracaoMin, recuperacao, vezes } = bloco;
  const duracao = minutosDoTrecho(duracaoMin ?? 0);
  if (papel === 'caminhada') {
    const nome = `Caminhada ${duracao}`;
    return { nome, valor: '', rotuloDeAcessibilidade: falar(nome) };
  }
  if (!recuperacao) return comEsforco(`Corrida ${duracao}`, bloco);
  const caminhe = minutosDoTrecho(recuperacao.duracaoMin ?? 0);
  return comEsforco(
    `Corra ${duracao}, caminhe ${caminhe}, ${contar(vezes, 'vez', 'vezes')}`,
    bloco,
  );
}

/** As linhas do treino, na ordem em que se corre. Vazio em outra atividade. */
export function linhasDosBlocos({ tipo, blocos }: Pick<Treino, 'tipo' | 'blocos'>): LinhaDoBloco[] {
  const unico = blocos.length === 1;
  return blocos.flatMap((bloco) => {
    if (bloco.distanciaKm === null) return [daCaminhada(bloco)];
    switch (bloco.papel) {
      case 'aquecimento':
        return [comEsforco(`Aquecimento ${distancia(bloco.distanciaKm)}`, bloco)];
      case 'desaquecimento':
        return [comEsforco(`Desaquecimento ${distancia(bloco.distanciaKm)}`, bloco)];
      case 'repeticoes':
        return repeticoes(bloco);
      default:
        return [unico ? blocoUnico(bloco, tipo) : comNomeDoEsforco(bloco)];
    }
  });
}

/** O treino inteiro numa frase, para o leitor de tela. */
export function treinoInteiroFalado(treino: Treino): string {
  const apoio = apoioDaMedida(treino);
  const cabeca = [NOME_DO_TIPO[treino.tipo], medidaEmTexto(treino), apoio].filter(Boolean);
  return [
    falar(cabeca.join(', ')),
    ...linhasDosBlocos(treino).map((bloco) => bloco.rotuloDeAcessibilidade),
  ].join('. ');
}
