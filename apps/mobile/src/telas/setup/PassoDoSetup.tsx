import type { ComponentType } from 'react';

import type { Passo } from '../../estado';
import { PassoCorrida } from './PassoCorrida';
import { PassoDatas } from './PassoDatas';
import { PassoObjetivo } from './PassoObjetivo';
import { PassoSemana } from './PassoSemana';
import { PassoTempo } from './PassoTempo';
import type { PropsDoPasso } from './tipos';

export type PassoDePerguntas = Exclude<Passo, 'resumo'>;

const PASSOS: Readonly<Record<PassoDePerguntas, ComponentType<PropsDoPasso>>> = {
  objetivo: PassoObjetivo,
  corrida: PassoCorrida,
  semana: PassoSemana,
  datas: PassoDatas,
  tempo: PassoTempo,
};

export function PassoDoSetup({ passo, ...props }: PropsDoPasso & { passo: PassoDePerguntas }) {
  const Conteudo = PASSOS[passo];
  return <Conteudo {...props} />;
}
