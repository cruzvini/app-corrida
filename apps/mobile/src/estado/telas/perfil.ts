// O que o Perfil mostra (2-ux.md, "Perfil"; RN-50).
import { planoConcluido, type Contexto, type Estado } from '@app-corrida/rules-engine';

import * as textos from '../../textos';

export interface DadoDoPerfil {
  readonly rotulo: string;
  readonly valor: string;
}

export interface TelaPerfil {
  readonly dados: readonly DadoDoPerfil[];
  /** Sempre visível, com ou sem tempo (P-204). */
  readonly tempoRecente: DadoDoPerfil & {
    /** "Informar" ou "Editar". Nula no plano concluído, em que não há corrida para mudar. */
    readonly acao: {
      readonly rotulo: string;
      readonly rotuloDeAcessibilidade: string;
    } | null;
  };
  /** Do dia seguinte ao objetivo em diante, o plano não se muda: monta-se outro (RN-80). */
  readonly concluido: boolean;
  /** O mesmo da aba Plano. */
  readonly botao: string;
}

/** Nulo sem plano: a tela é o setup. */
export function montarPerfil({ plano }: Estado, { hoje }: Contexto): TelaPerfil | null {
  if (!plano) return null;
  const { nivel, idade, corridasPorSemana, atividades, tempoRecente } = plano.respostas;
  const concluido = planoConcluido(plano, hoje);
  const acao = tempoRecente ? textos.PERFIL.editar : textos.PERFIL.informar;
  return {
    concluido,
    botao: textos.botaoDoPlano(concluido),
    dados: [
      { rotulo: 'Nível', valor: textos.NOME_DO_NIVEL[nivel] },
      { rotulo: 'Idade', valor: textos.contar(idade, 'ano') },
      { rotulo: 'Corridas por semana', valor: String(corridasPorSemana) },
      { rotulo: 'Outras atividades', valor: textos.atividadesEmTexto(atividades) },
    ],
    tempoRecente: {
      rotulo: textos.PERFIL.tempoRecente,
      valor: tempoRecente ? textos.tempoEmTexto(tempoRecente) : textos.PERFIL.semTempo,
      acao: concluido ? null : { rotulo: acao, rotuloDeAcessibilidade: `${acao} tempo recente` },
    },
  };
}
