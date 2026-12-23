// Do treino do motor para o desenho dos componentes: a linha, a silhueta e a marca.
import {
  situacaoDoTreino,
  type DataISO,
  type Intensidade,
  type Situacao as SituacaoDoMotor,
  type TipoDeAtividade,
  type Treino,
} from '@app-corrida/rules-engine';

import type {
  Atividade,
  Corrida,
  FiguraDoDia,
  Situacao,
  SituacaoComMarca,
  Trecho,
} from '../../componentes/tipos';
import { ehAtividade } from '../../textos';

const ATIVIDADE: Readonly<Record<TipoDeAtividade, Atividade>> = {
  superiores: 'musculacao',
  inferiores: 'musculacao',
  natacao: 'natacao',
  ciclismo: 'ciclismo',
  funcional: 'funcional',
  esporteComBola: 'esporteComBola',
  iogaOuPilates: 'iogaOuPilates',
};

/** O desenho da entrega 001 tem três alturas. As cinco raias entram com as telas da 002. */
const ESFORCO: Readonly<Record<Intensidade, Trecho['esforco']>> = {
  bemLeve: 'leve',
  leve: 'leve',
  moderado: 'moderado',
  forte: 'forte',
  muitoForte: 'forte',
};

const SITUACAO: Readonly<Record<SituacaoDoMotor, Situacao>> = {
  previsto: 'previsto',
  feito: 'feito',
  naoFeito: 'naoFeito',
  pendente: 'semResposta',
};

/** Os trechos na ordem em que se corre, com as repetições abertas. Nulo em outra atividade. */
export function corridaDoTreino({ tipo, blocos }: Pick<Treino, 'tipo' | 'blocos'>): Corrida | null {
  if (ehAtividade(tipo)) return null;
  const trechos = blocos.flatMap((bloco): Trecho[] => {
    const principal: Trecho = {
      esforco: bloco.papel === 'caminhada' ? 'caminhada' : ESFORCO[bloco.intensidade],
      tamanho: bloco.distanciaKm ?? bloco.duracaoMin ?? 0,
    };
    const { recuperacao } = bloco;
    return Array.from({ length: bloco.vezes }, (_, i): Trecho[] =>
      recuperacao && i < recuperacao.vezes
        ? [
            principal,
            {
              esforco:
                recuperacao.tipo === 'caminhada' ? 'caminhada' : ESFORCO[recuperacao.intensidade],
              tamanho: recuperacao.distanciaKm ?? recuperacao.duracaoMin ?? 0,
            },
          ]
        : [principal],
    ).flat();
  });
  return tipo === 'corridaECaminhada' ? { trechos, porTempo: true } : { trechos };
}

export function situacaoNaTela(treino: Treino, hoje: DataISO): Situacao {
  return SITUACAO[situacaoDoTreino(treino, hoje)];
}

/** Previsto não tem marca. */
export function marcaDoTreino(treino: Treino, hoje: DataISO): SituacaoComMarca | undefined {
  const situacao = situacaoNaTela(treino, hoje);
  return situacao === 'previsto' ? undefined : situacao;
}

export function figuraDoTreino(treino: Treino, hoje: DataISO): FiguraDoDia {
  if (ehAtividade(treino.tipo)) return { tipo: 'atividade', atividade: ATIVIDADE[treino.tipo] };
  return {
    tipo: 'corrida',
    corrida: corridaDoTreino(treino)!,
    situacao: situacaoNaTela(treino, hoje),
  };
}

/**
 * A marca do dia inteiro. Sem resposta ganha das outras, porque pede uma ação; feito e não feito
 * juntos são um dia misto; com algo ainda previsto, o dia não tem marca.
 */
export function marcaDoDia(
  treinos: readonly Treino[],
  hoje: DataISO,
): SituacaoComMarca | undefined {
  const situacoes = new Set(treinos.map((treino) => situacaoNaTela(treino, hoje)));
  if (situacoes.has('semResposta')) return 'semResposta';
  if (situacoes.has('previsto') || situacoes.size === 0) return undefined;
  if (situacoes.size > 1) return 'misto';
  return situacoes.has('feito') ? 'feito' : 'naoFeito';
}
