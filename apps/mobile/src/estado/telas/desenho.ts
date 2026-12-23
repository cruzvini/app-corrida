// Do treino do motor para o desenho dos componentes: a linha, o ícone e a marca.
import {
  situacaoDoTreino,
  type Bloco,
  type DataISO,
  type Situacao as SituacaoDoMotor,
  type TipoDeAtividade,
  type Treino,
} from '@app-corrida/rules-engine';

import type { Atividade, Situacao, SituacaoComMarca, Trecho } from '../../componentes/tipos';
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

const SITUACAO: Readonly<Record<SituacaoDoMotor, Situacao>> = {
  previsto: 'previsto',
  feito: 'feito',
  naoFeito: 'naoFeito',
  pendente: 'semResposta',
};

const trecho = (
  { intensidade, zona, distanciaKm, duracaoMin }: Trechavel,
  resto: Partial<Trecho> = {},
): Trecho => ({
  esforco: intensidade,
  tamanho: distanciaKm ?? duracaoMin ?? 0,
  zona,
  ...resto,
});

type Trechavel = Pick<Bloco, 'intensidade' | 'zona' | 'distanciaKm' | 'duracaoMin'>;

const CAMINHANDO: Partial<Trecho> = { esforco: 'caminhada' };

/** O bloco com as repetições abertas uma a uma, e o que há entre elas. */
function trechosDoBloco(bloco: Bloco): Trecho[] {
  const { papel, vezes, recuperacao } = bloco;
  if (papel === 'caminhada') return [trecho(bloco, CAMINHANDO)];
  if (papel !== 'repeticoes') return [trecho(bloco)];
  const principal = trecho(bloco, { papel: 'repeticao' });
  const pausa =
    recuperacao &&
    trecho(
      recuperacao,
      recuperacao.tipo === 'caminhada'
        ? { ...CAMINHANDO, papel: 'repeticao' }
        : { papel: 'trote', zona: null },
    );
  return Array.from({ length: vezes }, (_, i) =>
    pausa && i < recuperacao!.vezes ? [principal, pausa] : [principal],
  ).flat();
}

/** O treino para a linha e as raias, na ordem em que se corre. Vazio em outra atividade. */
export function trechosDoTreino({ tipo, blocos }: Pick<Treino, 'tipo' | 'blocos'>): Trecho[] {
  return ehAtividade(tipo) ? [] : blocos.flatMap(trechosDoBloco);
}

/** O ícone da outra atividade. Nulo em corrida, que mostra a medida (ADR 0252). */
export function atividadeDoTreino({ tipo }: Pick<Treino, 'tipo'>): Atividade | null {
  return ehAtividade(tipo) ? ATIVIDADE[tipo] : null;
}

export function situacaoNaTela(treino: Treino, hoje: DataISO): Situacao {
  return SITUACAO[situacaoDoTreino(treino, hoje)];
}

/** Previsto não tem marca. */
export function marcaDoTreino(treino: Treino, hoje: DataISO): SituacaoComMarca | undefined {
  const situacao = situacaoNaTela(treino, hoje);
  return situacao === 'previsto' ? undefined : situacao;
}

/**
 * A marca do dia inteiro. Sem resposta ganha das outras, porque pede uma ação. Um feito com outro não
 * feito, ou ainda previsto, é um dia misto (P-260). Sem nada feito e com algo previsto, não há marca: o
 * dia não acabou.
 */
export function marcaDoDia(
  treinos: readonly Treino[],
  hoje: DataISO,
): SituacaoComMarca | undefined {
  const situacoes = new Set(treinos.map((treino) => situacaoNaTela(treino, hoje)));
  if (situacoes.has('semResposta')) return 'semResposta';
  if (situacoes.has('feito')) return situacoes.size > 1 ? 'misto' : 'feito';
  return situacoes.has('previsto') || situacoes.size === 0 ? undefined : 'naoFeito';
}
