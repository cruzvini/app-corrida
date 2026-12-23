// O comentário como dado: como é guardado e que treinos têm um, para nenhuma mudança o fazer sumir
// (RN-84 e RN-85).
import { todosOsTreinos, treinosDoPlano } from './treinos';
import type { Estado, RegistroGuardado } from './tipos';

/** O texto como é guardado: sem espaço nas pontas, com um jeito só de quebrar linha. */
export function comentarioLimpo(texto: string): string {
  return texto.replace(/\r\n?/g, '\n').trim();
}

/** Os treinos com comentário. Desmarcado, um deles vale como marcado se a mudança o tiraria. */
export function comentados({ registros }: Pick<Estado, 'registros'>): ReadonlySet<string> {
  return new Set(
    registros.filter(({ comentario }) => comentario !== null).map(({ treinoId }) => treinoId),
  );
}

/**
 * Sem os registros de treinos que não existem mais, nem para desfazer: o próximo plano pode repetir o
 * id deles. Só alcança grupos de treino desmarcado, porque comentário nenhuma mudança tira.
 */
export function registrosEmUso(estado: Estado): readonly RegistroGuardado[] {
  const { registros, retorno } = estado;
  if (registros.length === 0) return registros;
  const treinos = [...todosOsTreinos(estado), ...(retorno ? treinosDoPlano(retorno.plano) : [])];
  const ids = new Set(treinos.map(({ id }) => id));
  const emUso = registros.filter(({ treinoId }) => ids.has(treinoId));
  return emUso.length === registros.length ? registros : emUso;
}

export function semRegistroSolto(estado: Estado): Estado {
  const registros = registrosEmUso(estado);
  return registros === estado.registros ? estado : { ...estado, registros };
}
