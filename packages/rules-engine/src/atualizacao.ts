// Treinos salvos que ganham os blocos de agora sem mudar de dia, tipo, distância nem repetições: o
// plano da versão 1 (RN-69) e o pendente refeito em outro dia.
import { refazerBlocos } from './blocos';
import { conteudoErrado } from './coerencia';
import { ehDeCorrida, todosOsTreinos } from './treinos';
import type { DataISO, Estado, Plano, Respostas, Treino } from './tipos';

/**
 * O mesmo treino, com os blocos, as zonas e os paces que ele teria hoje. A duração estimada muda
 * junto. Se a conta não sair, ou não fechar com a distância salva, fica como estava: nenhum treino se
 * perde, e um estragado não segura os outros (P-250).
 */
export function comBlocosDeAgora(treino: Treino, respostas: Respostas): Treino {
  if (!ehDeCorrida(treino)) return treino;
  try {
    const novo = { ...treino, ...refazerBlocos(treino, respostas) };
    return novo.tipo !== treino.tipo || conteudoErrado(novo) ? treino : novo;
  } catch {
    return treino;
  }
}

/** Corrida com os blocos de antes da entrega 002. */
export function semZona({ blocos }: Pick<Treino, 'blocos'>): boolean {
  return blocos.some(({ zona }) => zona === null);
}

/**
 * RN-69: as corridas de hoje em diante não marcadas como feitas ganham os blocos novos, no plano, nos
 * trechos anteriores e no que falta para desfazer. Não é mudança: nada entra no registro.
 */
export function comBlocosNovos(estado: Estado, hoje: DataISO): Partial<Estado> {
  const { plano, anteriores, retorno } = estado;
  // A cópia guardada para desfazer pode ter como previsto um treino que já foi feito.
  const feitos = new Set(
    todosOsTreinos(estado)
      .filter(({ situacao }) => situacao === 'feito')
      .map(({ id }) => id),
  );
  const atualizar = (antigo: Plano): Plano => ({
    ...antigo,
    semanas: antigo.semanas.map((semana) => ({
      ...semana,
      treinos:
        semana.treinos?.map((treino) =>
          treino.data >= hoje && semZona(treino) && !feitos.has(treino.id)
            ? comBlocosDeAgora(treino, antigo.respostas)
            : treino,
        ) ?? null,
    })),
  });
  return {
    plano: plano && atualizar(plano),
    anteriores: anteriores.map(atualizar),
    retorno: retorno && { ...retorno, plano: atualizar(retorno.plano) },
    blocosPorAtualizar: false,
  };
}
