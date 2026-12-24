// Nomes que cabem em espaço contado: a coluna da faixa de sete dias, de cerca de 50 pt em 375, e as
// raias do detalhe (3-design.md da entrega 004, seção 1, e da 002, seção 3). Na faixa, é uma palavra do dia a dia,
// e nunca abreviação. O nome completo continua nas outras telas e no leitor de tela.
import type { TipoDeTreino } from '@app-corrida/rules-engine';

import type { NomeNaFaixa, NumeroDaRaia } from '../componentes/tipos';

const corrida = (texto: string) => ({ texto, tom: 'corrida' }) as const;
const puxada = (texto: string) => ({ texto, tom: 'puxada' }) as const;
const apoio = (texto: string) => ({ texto, tom: 'apoio' }) as const;

export const NOME_NA_FAIXA: Readonly<Record<TipoDeTreino | 'descanso', NomeNaFaixa>> = {
  leve: corrida('Leve'),
  longao: puxada('Longão'),
  progressivo: puxada('Acelera'),
  limiar: puxada('Limiar'),
  intervalado: puxada('Tiros'),
  ritmoDoObjetivo: puxada('Ritmo'),
  corridaECaminhada: corrida('Corrida'),
  objetivo: puxada('Objetivo'),
  superiores: apoio('Superior'),
  inferiores: apoio('Inferior'),
  natacao: apoio('Natação'),
  ciclismo: apoio('Bike'),
  funcional: apoio('Funcional'),
  esporteComBola: apoio('Bola'),
  iogaOuPilates: apoio('Ioga'),
  descanso: apoio('Descanso'),
};

/** Dia fora de um plano, numa semana com outros dias. Numa linha só, não cabe na coluna. */
export const SEM_PLANO_NA_FAIXA: NomeNaFaixa = { ...apoio('Sem'), continuacao: 'plano' };

export const APP_FECHADO_NA_FAIXA: NomeNaFaixa = { ...apoio('App'), continuacao: 'fechado' };

/** O que se lê nas raias: a legenda em cima e o esforço de cada zona ao lado. */
export const ROTULOS_DAS_RAIAS: {
  readonly legenda: string;
  readonly nomes: Readonly<Record<NumeroDaRaia, string>>;
} = {
  legenda: 'Zona cardíaca de cada trecho',
  nomes: { 1: 'Bem leve', 2: 'Leve', 3: 'Moderado', 4: 'Forte', 5: 'Muito forte' },
};
