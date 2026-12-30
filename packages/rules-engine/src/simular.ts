// De um pedido ao plano simulado e conferido, e o que ele muda. Nada é guardado aqui.
import { incoerencias, mexeNoPassado, novasIncoerencias } from './coerencia';
import { comentados } from './comentarios';
import { riscosDeReplanejar } from './conflitos';
import { inicioDoPlanoNovo } from './edicao';
import { idDoProximoPlano } from './estado';
import { leveNoLugarDoObjetivo, mudarData } from './mudarData';
import { mudarRitmo } from './mudarRitmo';
import { arquivar, comId, medidaDoPlano } from './plano';
import { semanaMaisLeve } from './semanaMaisLeve';
import { nao, planoAtivo, type Resposta, sim, type Simulacao } from './simulacao';
import {
  acharTreino,
  comparar,
  emOrdem,
  iguais,
  indiceDaSemana,
  mudarTreino,
  todosOsTreinos,
  treinosDoPlano,
} from './treinos';
import { mover, tirar } from './umTreino';
import type { DataISO, Estado, Pedido, Plano, Previa, Risco, Treino } from './tipos';

function planoNovo(estado: Estado, novo: Plano, hoje: DataISO): Resposta<Simulacao> {
  const antigo = estado.plano!;
  const { respostas } = novo;
  const { inicio } = respostas;
  const comecou = hoje >= antigo.respostas.inicio;
  const vale = comecou ? inicio === inicioDoPlanoNovo(estado, hoje) : inicio >= hoje;
  if (!vale) return nao('dataInvalida');
  return sim({
    plano: comId(novo, idDoProximoPlano(estado)),
    descricao: {
      tipo: 'planoNovo',
      objetivo: respostas.objetivo,
      distanciaKm: respostas.distanciaKm,
      data: respostas.dataDoObjetivo,
      metaSegundos: respostas.metaSegundos,
    },
    ajustes: [],
    naoFeito: null,
    arquivado: arquivar(antigo, inicio),
  });
}

export function simular(estado: Estado, pedido: Pedido, hoje: DataISO): Resposta<Simulacao> {
  const simulada = simularPedido(estado, pedido, hoje);
  return simulada.ok ? sim(comOsComentados(estado, simulada.valor, hoje)) : simulada;
}

/**
 * RN-85: o treino com comentário que um plano refeito tiraria fica no dia de hoje, como não feito. Só
 * acontece com um que a pessoa comentou, desmarcou e levou para depois de hoje.
 */
function comOsComentados(estado: Estado, simulacao: Simulacao, hoje: DataISO): Simulacao {
  const comComentario = comentados(estado);
  if (comComentario.size === 0) return simulacao;
  const { plano, arquivado } = simulacao;
  const ficaram = new Set(
    [plano, ...(arquivado ? [arquivado] : [])].flatMap(treinosDoPlano).map(({ id }) => id),
  );
  const deHoje = estado.plano!.semanas[indiceDaSemana(estado.plano!, hoje)]!;
  const perdidos = treinosDoPlano(estado.plano!)
    .filter(({ id }) => comComentario.has(id) && !ficaram.has(id))
    .map((treino): Treino => ({
      ...mudarTreino(leveNoLugarDoObjetivo(treino, deHoje, plano.respostas), { data: hoje }),
      situacao: 'naoFeito',
      passouPara: null,
    }));
  if (perdidos.length === 0) return simulacao;
  const comEles = (onde: Plano): Plano => {
    const indice = indiceDaSemana(onde, hoje);
    return {
      ...onde,
      semanas: onde.semanas.map((semana, i) =>
        i === indice
          ? {
              ...semana,
              treinos: emOrdem([...(semana.treinos ?? []), ...perdidos]),
              replanejada: true,
            }
          : semana,
      ),
    };
  };
  return arquivado
    ? { ...simulacao, arquivado: comEles(arquivado) }
    : { ...simulacao, plano: comEles(plano) };
}

function simularPedido(estado: Estado, pedido: Pedido, hoje: DataISO): Resposta<Simulacao> {
  const vigente = planoAtivo(estado, hoje);
  if (!vigente.ok) return vigente;
  const plano = vigente.valor;
  if (pedido.tipo === 'semanaMaisLeve') return semanaMaisLeve(plano, hoje);
  if (pedido.tipo === 'mudarData') return mudarData(estado, plano, pedido.data, hoje);
  if (pedido.tipo === 'mudarRitmo') return mudarRitmo(estado, plano, pedido, hoje);
  if (pedido.tipo === 'planoNovo') return planoNovo(estado, pedido.plano, hoje);

  const treino = treinosDoPlano(plano).find(({ id }) => id === pedido.treinoId);
  // Treino de um plano anterior só se marca.
  if (!treino)
    return nao(acharTreino(estado, pedido.treinoId) ? 'treinoNaoMuda' : 'treinoNaoExiste');
  return pedido.tipo === 'mover'
    ? mover(estado, plano, treino, pedido.para, hoje)
    : tirar(estado, plano, treino, pedido.encaixar, hoje);
}

/** A última barreira: nada incoerente é mostrado nem guardado (RN-31). */
export function conferir(estado: Estado, simulacao: Simulacao, hoje: DataISO): Resposta<Simulacao> {
  const { plano, arquivado, naoFeito, descricao } = simulacao;
  const antes = todosOsTreinos(estado);
  const depois = [...(arquivado ? treinosDoPlano(arquivado) : []), ...treinosDoPlano(plano)];
  const doPassado = [...estado.anteriores.flatMap(treinosDoPlano), ...depois];
  const falhas =
    descricao.tipo === 'planoNovo'
      ? incoerencias(plano, hoje)
      : novasIncoerencias(estado.plano!, plano, hoje);
  // O treino de hoje com comentário conta como marcado, e pode ser maior que o longão que a semana ganhou.
  const comComentario = comentados(estado);
  const deHojeFica = antes.some(({ id, data }) => data === hoje && comComentario.has(id));
  const valem = falhas.filter(({ item, data }) => !(deHojeFica && item === 5 && data === hoje));
  return valem.length > 0 || mexeNoPassado(antes, doPassado, naoFeito, hoje)
    ? nao('incoerente')
    : sim(simulacao);
}

export function diferencaDe(estado: Estado, { plano, arquivado, descricao }: Simulacao) {
  const depois = [...(arquivado ? treinosDoPlano(arquivado) : []), ...treinosDoPlano(plano)];
  const continua = descricao.tipo === 'mudarData' || descricao.tipo === 'mudarRitmo';
  return comparar(treinosDoPlano(estado.plano!), depois, {
    refeito: continua || descricao.tipo === 'planoNovo',
    // Dia que só mudou de pace não é dia que muda (RN-68).
    semEstimativa: continua,
  });
}

export function riscosNovos(estado: Estado, simulacao: Simulacao, hoje: DataISO): Risco[] {
  const { plano, descricao } = simulacao;
  if (descricao.tipo === 'planoNovo') return [...plano.riscos];
  const { anteriores } = estado;
  const antes = estado.plano!;
  const jaHavia = [...antes.riscos, ...riscosDeReplanejar(antes, hoje, anteriores)];
  const agora = [...plano.riscos, ...riscosDeReplanejar(plano, hoje, anteriores)];
  return agora.filter(
    (risco) =>
      (risco.codigo === 'RK-1' && descricao.tipo !== 'mudarRitmo') ||
      !jaHavia.some((outro) => iguais(outro, risco)),
  );
}

/**
 * O maior longão da prévia é outro por causa do ritmo? Com a data nova junto, só se ele seria diferente
 * do que a data, com o tempo antigo, já daria (P-242).
 */
export function ritmoMudaOLongao(
  estado: Estado,
  { descricao, plano, hoje }: Pick<Previa, 'descricao' | 'plano' | 'hoje'>,
): boolean {
  if (descricao.tipo !== 'mudarRitmo' || !descricao.tempo || !plano) return false;
  const { antes, depois } = plano;
  if (antes.maiorLongaoKm === depois.maiorLongaoKm) return false;
  if (!descricao.data) return true;
  const soAData = simular(estado, { tipo: 'mudarData', data: descricao.data.para }, hoje);
  return !soAData.ok || medidaDoPlano(soAData.valor.plano).maiorLongaoKm !== depois.maiorLongaoKm;
}
