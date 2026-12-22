// O que o Perfil mostra (2-ux.md, "Perfil"; RN-50).
import type { Estado } from '@app-corrida/rules-engine';

import * as textos from '../../textos';

export interface DadoDoPerfil {
  readonly rotulo: string;
  readonly valor: string;
}

/** Nulo sem plano: a tela é o setup. */
export function montarPerfil({ plano }: Estado): readonly DadoDoPerfil[] | null {
  if (!plano) return null;
  const { nivel, idade, corridasPorSemana, atividades, tempoRecente } = plano.respostas;
  return [
    { rotulo: 'Nível', valor: textos.NOME_DO_NIVEL[nivel] },
    { rotulo: 'Idade', valor: textos.contar(idade, 'ano') },
    { rotulo: 'Corridas por semana', valor: String(corridasPorSemana) },
    { rotulo: 'Outras atividades', valor: textos.atividadesEmTexto(atividades) },
    ...(tempoRecente
      ? [{ rotulo: 'Tempo recente', valor: textos.tempoEmTexto(tempoRecente) }]
      : []),
  ];
}
