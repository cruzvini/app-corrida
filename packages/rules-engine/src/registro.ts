// O que a pessoa conta de um treino: comentário e grupos musculares (RN-83 a RN-86). Nada aqui muda o
// plano, e nenhum resultado carrega o texto além do próprio estado.
import { comentarioLimpo } from './comentarios';
import { comMudanca } from './estado';
import { GRUPOS, LIMITES } from './parametros';
import { acharTreino, iguais } from './treinos';
import type {
  Contexto,
  DataISO,
  Estado,
  GrupoMuscular,
  MotivoDeNaoRegistrar,
  OQueRegistrar,
  Registro,
  Resultado,
  Treino,
} from './tipos';

const VAZIO: Registro = { comentario: null, grupos: [] };

/** Os caracteres que contam para o limite: um emoji simples vale um. É a conta do contador da tela. */
export function tamanhoDoComentario(texto: string): number {
  return [...comentarioLimpo(texto)].length;
}

function guardado({ registros }: Estado, id: string): Registro {
  return registros.find(({ treinoId }) => treinoId === id) ?? VAZIO;
}

function aceitaGrupos({ tipo, situacao }: Treino): boolean {
  return situacao === 'feito' && (tipo === 'superiores' || tipo === 'inferiores');
}

/** O que mostrar. Os grupos de quem foi desmarcado ficam guardados, e voltam se marcar de novo. */
export function registroDoTreino(estado: Estado, treinoId: string): Registro {
  const treino = acharTreino(estado, treinoId);
  if (!treino) return VAZIO;
  const { comentario, grupos } = guardado(estado, treinoId);
  return { comentario, grupos: aceitaGrupos(treino) ? grupos : [] };
}

/**
 * Comentário: feito ou não feito, de hoje para trás, e qualquer treino que já tenha um. Grupos: só
 * superiores ou inferiores feitos.
 */
export function oQueRegistrar(estado: Estado, treinoId: string, hoje: DataISO): OQueRegistrar {
  const treino = acharTreino(estado, treinoId);
  if (!treino) return { comentario: false, grupos: false };
  const respondido = treino.situacao !== 'previsto' && treino.data <= hoje;
  return {
    comentario: respondido || guardado(estado, treinoId).comentario !== null,
    grupos: aceitaGrupos(treino),
  };
}

/** Na ordem da lista e sem repetir. */
function emOrdemDaLista(grupos: readonly GrupoMuscular[]): GrupoMuscular[] {
  return GRUPOS.filter((grupo) => grupos.includes(grupo));
}

/**
 * Salva o que a folha mudou, tudo ou nada: campo ausente fica como está, comentário nulo apaga, e
 * grupos vazios tiram todos. Nada diferente devolve o mesmo estado.
 */
export function salvarRegistro(
  estado: Estado,
  treinoId: string,
  { comentario: texto, grupos: marcados }: Partial<Registro>,
  { hoje }: Contexto,
): Resultado<Estado, MotivoDeNaoRegistrar> {
  const nao = (erro: MotivoDeNaoRegistrar) => ({ ok: false, erro }) as const;
  if (!acharTreino(estado, treinoId)) return nao('treinoNaoExiste');
  const pode = oQueRegistrar(estado, treinoId, hoje);
  const antes = guardado(estado, treinoId);
  let { comentario, grupos } = antes;
  if (texto !== undefined) {
    if (texto !== null) {
      if (!pode.comentario) return nao('semResposta');
      const tamanho = tamanhoDoComentario(texto);
      if (tamanho === 0) return nao('comentarioVazio');
      if (tamanho > LIMITES.comentario) return nao('comentarioLongo');
    }
    comentario = texto === null ? null : comentarioLimpo(texto);
  }
  if (marcados !== undefined) {
    if (!pode.grupos) return nao('semGrupos');
    grupos = emOrdemDaLista(marcados);
  }
  if (comentario === antes.comentario && iguais(grupos, antes.grupos)) {
    return { ok: true, valor: estado };
  }
  const outros = estado.registros.filter((registro) => registro.treinoId !== treinoId);
  const vazio = comentario === null && grupos.length === 0;
  const registros = vazio ? outros : [...outros, { treinoId, comentario, grupos }];
  return { ok: true, valor: comMudanca(estado, { registros }) };
}
