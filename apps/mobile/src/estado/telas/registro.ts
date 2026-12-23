// O que a pessoa contou de um treino, à vista no Hoje e no detalhe, e a folha "Como foi?" (RN-83 a
// RN-85). Nada daqui muda o plano.
import {
  oQueRegistrar,
  registroDoTreino,
  type DataISO,
  type Estado,
  type GrupoMuscular,
  type Registro,
  type Treino,
} from '@app-corrida/rules-engine';

import * as textos from '../../textos';
import { acharTreino } from './consultas';

export interface RegistroDaTela {
  /** "Costas e posterior". */
  readonly grupos: string | null;
  readonly comentario: string | null;
  /** O botão que abre a folha: "Dizer o que treinei", "Editar comentário". */
  readonly acao: { readonly rotulo: string; readonly rotuloDeAcessibilidade: string };
}

/** Nulo onde não há o que mostrar nem registrar: previsto, sem resposta ou futuro, sem comentário. */
export function registroDaTela(
  estado: Estado,
  treino: Treino,
  hoje: DataISO,
): RegistroDaTela | null {
  const pode = oQueRegistrar(estado, treino.id, hoje);
  if (!pode.comentario && !pode.grupos) return null;
  const { comentario, grupos } = registroDoTreino(estado, treino.id);
  const tem = comentario !== null || grupos.length > 0;
  const { REGISTRO } = textos;
  const rotulo = pode.grupos
    ? tem
      ? REGISTRO.editar
      : REGISTRO.dizerOQueTreinei
    : tem
      ? REGISTRO.editarComentario
      : REGISTRO.comentar;
  return {
    grupos: textos.gruposEmTexto(grupos),
    comentario,
    acao: { rotulo, rotuloDeAcessibilidade: textos.registrarFalado(rotulo, treino, hoje) },
  };
}

export interface ComoFoi {
  /** "Superiores, hoje". */
  readonly treino: string;
  readonly salvo: Registro;
  /** Nulos fora de musculação feita. */
  readonly grupos: readonly { readonly valor: GrupoMuscular; readonly rotulo: string }[] | null;
}

export function montarComoFoi(estado: Estado, id: string, hoje: DataISO): ComoFoi | null {
  const treino = acharTreino(estado, id)?.treino;
  if (!treino) return null;
  return {
    treino: textos.treinoDaFolha(treino, hoje),
    salvo: registroDoTreino(estado, id),
    grupos: oQueRegistrar(estado, id, hoje).grupos ? textos.gruposParaMarcar(treino.tipo) : null,
  };
}

/** Feito, ou "Não fiz" de um dia que passou e ficou só na marcação (RN-82). */
export function podeDesmarcar({ situacao, data, passouPara }: Treino, hoje: DataISO): boolean {
  return situacao === 'feito' || (situacao === 'naoFeito' && data < hoje && passouPara === null);
}
