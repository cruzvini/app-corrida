// Data do objetivo (RN-46): a semana de hoje fica, e as seguintes continuam dela.
import { montarCaminhada, montarCorrida } from './blocos';
import { comentados } from './comentarios';
import { dataValida, domingoDe, somarDias } from './datas';
import { pertoDoObjetivo, quadrosAte } from './dias';
import { limitesParaMudarAData } from './edicao';
import { estruturarAte, estruturarPlano, type Ponto, pontoDepoisDe } from './estrutura';
import { somarKm } from './numeros';
import { etapasAPartirDe, leveDoLongao } from './partida';
import { riscoDePrazo, riscosDoPlano } from './riscos';
import { detalharSemana, semTetoNaSemana } from './semana';
import { nao, type Resposta, sim, type Simulacao } from './simulacao';
import {
  ehDeCorrida,
  emOrdem,
  iguais,
  indiceDaSemana,
  mudarTreino,
  todosOsTreinos,
  treinosDoPlano,
} from './treinos';
import {
  continuarDe,
  deRetomada,
  garantirDetalhe,
  limiteDaVolta,
  medirHoje,
  naEtapa,
  semanasDentroDosLimites,
} from './virada';
import type { DataISO, Estado, Plano, Respostas, Semana, Treino } from './tipos';

/** O objetivo mudou de data: no dia dele fica uma corrida leve (P-15). */
export function leveNoLugarDoObjetivo(
  treino: Treino,
  semana: Semana,
  respostas: Respostas,
): Treino {
  if (treino.tipo !== 'objetivo') return treino;
  const leve =
    semana.etapa === null
      ? {
          ...montarCorrida({ tipo: 'leve', distanciaKm: semana.leveKm, volumeKm: 0 }, respostas),
          ...semTetoNaSemana({ tipo: 'leve', distanciaKm: semana.leveKm }, semana),
        }
      : montarCaminhada(semana.etapa);
  return mudarTreino(treino, leve);
}

/** A semana de hoje deixa de ter o objetivo. */
function semOObjetivo(semana: Semana, respostas: Respostas): Semana {
  const treinos = (semana.treinos ?? []).map((treino) =>
    leveNoLugarDoObjetivo(treino, semana, respostas),
  );
  const corridas = treinos.filter(ehDeCorrida);
  return {
    ...semana,
    fim: domingoDe(semana.inicio),
    tipo: 'polimento',
    treinos,
    volumeKm: somarKm(corridas.map(({ distanciaKm }) => distanciaKm)),
    replanejada: true,
  };
}

/**
 * O objetivo passa para a semana de hoje ou para os 3 dias depois dela: os dias que faltam viram
 * polimento, com a véspera livre (P-15). O que a pausa tirou continua fora (RN-40).
 */
function comOObjetivoPerto(
  estado: Estado,
  plano: Plano,
  indice: number,
  respostas: Respostas,
  hoje: DataISO,
): Semana[] {
  const antes = plano.semanas.slice(0, indice);
  const semana = plano.semanas[indice]!;
  const [nova, ...seguintes] = estruturarAte(
    quadrosAte(semana.numero, semana.inicio, respostas.dataDoObjetivo!),
    pontoDepoisDe(antes, respostas),
    antes,
    respostas,
  ).map((refeita) => {
    const naDela = naEtapa(refeita, semana.etapa, respostas);
    return semana.retomada ? deRetomada(naDela, respostas) : naDela;
  });
  const daSemana = semana.treinos ?? [];
  const comComentario = comentados(estado);
  // Um treino de hoje com comentário conta como marcado, e fica (RN-85). O objetivo vira leve.
  const fixos = daSemana
    .filter(
      (treino) =>
        !podeFicarDeFora(treino, hoje) || (treino.data === hoje && comComentario.has(treino.id)),
    )
    .map((treino) => leveNoLugarDoObjetivo(treino, semana, respostas));
  const desde = fixos.some(({ data }) => data === hoje) ? somarDias(hoje, 1) : hoje;
  const detalhada = detalharSemana(nova!, [...antes, nova!], respostas, plano.id, desde);
  const novos = detalhada.treinos!.map((treino) => ({
    ...treino,
    id: `${treino.id}d${estado.revisao + 1}`,
  }));
  const refeito = {
    ...plano,
    respostas,
    semanas: [
      ...antes,
      {
        ...detalhada,
        ...(semana.detalhadaEm ? { detalhadaEm: semana.detalhadaEm } : {}),
        treinos: emOrdem([...fixos, ...novos]),
        replanejada: true,
      },
      ...seguintes,
    ],
  };
  const medicao = medirHoje(refeito, todosOsTreinos(estado), estado.emCurso, hoje);
  const semanas = [...semanasDentroDosLimites(medicao)];
  /** Quem não muda continua sendo o mesmo treino, e o que mudou é novo: não tem um "antes". */
  const identificar = (treino: Treino): Treino => {
    if (!novos.some(({ id }) => id === treino.id)) return treino;
    const essencia = (outro: Treino) => ({ ...outro, id: '', antes: null });
    const mesmo = daSemana.find(
      (atual) => podeFicarDeFora(atual, hoje) && iguais(essencia(atual), essencia(treino)),
    );
    return mesmo ?? { ...treino, antes: null };
  };
  semanas[indice] = {
    ...semanas[indice]!,
    treinos: semanas[indice]!.treinos!.map(identificar),
  };
  return semanas;
}

function podeFicarDeFora(treino: Treino, hoje: DataISO): boolean {
  return treino.data >= hoje && treino.situacao !== 'feito';
}

/**
 * De onde o plano continua com a data nova. A carga não recomeça acima da que a virada ou a pausa
 * deixou para as semanas que vêm (RN-39 e RN-40).
 */
function pontoDeContinuar(
  estado: Estado,
  plano: Plano,
  mantidas: readonly Semana[],
  respostas: Respostas,
  hoje: DataISO,
): Ponto {
  const ponto = pontoDepoisDe(mantidas, respostas);
  const { nivel, corridasPorSemana } = respostas;
  const proxima = plano.semanas.slice(mantidas.length).find(({ tipo }) => tipo === 'carga');
  if (ponto.etapas.length > 0) {
    const voltou =
      mantidas.at(-1)!.tipo === 'recuperacao' && (proxima?.etapa ?? Infinity) < ponto.etapas[0]!;
    return voltou
      ? { ...ponto, etapas: etapasAPartirDe(proxima!.etapa!, corridasPorSemana) }
      : ponto;
  }
  if (proxima?.longaoKm != null) {
    return proxima.longaoKm < ponto.longaoKm
      ? {
          ...ponto,
          longaoKm: proxima.longaoKm,
          leveKm: proxima.leveSemTetoKm ?? proxima.leveKm,
          leveComTetoKm: proxima.leveKm,
          comecaNele: true,
        }
      : ponto;
  }
  // Do polimento em diante não há carga para comparar: vale o limite da pausa.
  const { medida } = medirHoje(plano, todosOsTreinos(estado), estado.emCurso, hoje);
  const limite = limiteDaVolta(medida);
  const leveKm = leveDoLongao(limite, nivel, null);
  return limite < ponto.longaoKm
    ? { ...ponto, longaoKm: limite, leveKm, leveComTetoKm: leveKm }
    : ponto;
}

export function mudarData(
  estado: Estado,
  plano: Plano,
  data: DataISO,
  hoje: DataISO,
): Resposta<Simulacao> {
  const atual = plano.respostas.dataDoObjetivo;
  if (atual === null || !dataValida(data)) return nao('dataInvalida');
  if (data === atual) return nao('nadaMudou');
  const { min, max } = limitesParaMudarAData(plano, hoje);
  if (data < min || data > max) return nao('dataInvalida');
  const doObjetivo = treinosDoPlano(plano).find(({ tipo }) => tipo === 'objetivo');
  if (doObjetivo?.situacao === 'feito') return nao('planoConcluido');

  const respostas: Respostas = {
    ...plano.respostas,
    dataDoObjetivo: data,
    dataSugerida: false,
  };
  return sim({
    plano: refazerSemanas(estado, plano, respostas, hoje),
    descricao: { tipo: 'mudarData', de: atual, para: data },
    ajustes: [],
    naoFeito: null,
  });
}

/**
 * O plano com outra data, ou com outro pico na mesma data: a semana de hoje fica, e as seguintes
 * continuam dela até o objetivo (RN-46 e RN-68).
 */
export function refazerSemanas(
  estado: Estado,
  plano: Plano,
  respostas: Respostas,
  hoje: DataISO,
): Plano {
  const atual = plano.respostas.dataDoObjetivo!;
  const data = respostas.dataDoObjetivo!;
  const comecou = hoje >= respostas.inicio;
  const indice = comecou ? indiceDaSemana(plano, hoje) : 0;
  let semanas: Semana[];
  if (!comecou) semanas = estruturarPlano(respostas);
  else if (pertoDoObjetivo(domingoDe(hoje), data) || data <= domingoDe(hoje)) {
    semanas = comOObjetivoPerto(estado, plano, indice, respostas, hoje);
  } else {
    const deHoje = plano.semanas[indice]!;
    // A semana já estava arrumada para o objetivo antigo, e os dias dela ficam.
    const eraPerto = deHoje.tipo === 'objetivo' || pertoDoObjetivo(domingoDe(hoje), atual);
    const semana = deHoje.tipo === 'objetivo' ? semOObjetivo(deHoje, respostas) : deHoje;
    const mantida = eraPerto ? { ...semana, replanejada: true } : semana;
    const mantidas = [...plano.semanas.slice(0, indice), mantida];
    const ponto = pontoDeContinuar(estado, plano, mantidas, respostas, hoje);
    semanas = [...mantidas, ...continuarDe(mantidas, ponto, respostas, hoje)];
  }

  /** Os dias arrumados em volta do objetivo antigo, ou que ficam perto do novo, não servem. */
  const aproveitavel = ({ inicio, treinos }: Semana) => {
    const domingo = domingoDe(inicio);
    return pertoDoObjetivo(domingo, atual) || pertoDoObjetivo(domingo, data) ? null : treinos;
  };
  const mantidas = semanas.slice(0, indice + 1);
  const { etapas, longaoKm } = pontoDepoisDe(comecou ? mantidas : [], respostas);
  const prazo = riscoDePrazo(
    semanas.slice(indice),
    respostas,
    etapas.length > 0 ? 0 : longaoKm,
    semanas.length,
  );
  return garantirDetalhe(
    { ...plano, respostas, semanas, riscos: riscosDoPlano(respostas, prazo) },
    hoje,
    plano.semanas.map((semana) => ({ ...semana, treinos: aproveitavel(semana) })),
  );
}
