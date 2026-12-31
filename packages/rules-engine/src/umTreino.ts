// Um treino por vez (RN-43 e RN-44): mudar de dia, trocar, pôr no lugar de uma leve e tirar.
import { ehDePerna } from './alocacao';
import { comBlocosDeAgora, semZona } from './atualizacao';
import { comentados } from './comentarios';
import { reorganizar, riscosDeReplanejar } from './conflitos';
import { maiorData, segundaDe, somarDias } from './datas';
import { ehVespera, pertoDoObjetivo } from './dias';
import { DIA_A_DIA, ETAPAS, REPLANEJAR, SEMANA } from './parametros';
import { emRecuperacao } from './recuperacao';
import { ehPuxado, ehQualidade } from './semana';
import { nao, type Resposta, sim, type Simulacao } from './simulacao';
import {
  ativo,
  comTreinos,
  ehDeCorrida,
  emOrdem,
  indiceDaSemana,
  mudarTreino,
  podeMudar,
  resumoDe,
  todosOsTreinos,
  treinosDoPlano,
} from './treinos';
import { limiteDaVolta, medirHoje } from './virada';
import type { DataISO, Descricao, Estado, Plano, Respostas, Treino } from './tipos';

/** Pendente: o dia passou sem resposta. Pode ser refeito em outro dia. */
function ehPendente({ situacao, data }: Treino, hoje: DataISO): boolean {
  return situacao === 'previsto' && data < hoje;
}

/** Dia protegido pelo objetivo, para este treino. */
function objetivoImpede(treino: Treino, dia: DataISO, objetivo: DataISO | null): boolean {
  if (objetivo === null) return false;
  if (dia >= objetivo || ehVespera(dia, objetivo)) return true;
  return (ehPuxado(treino.tipo) || ehDePerna(treino.tipo)) && pertoDoObjetivo(dia, objetivo);
}

/**
 * Nenhuma mudança devolve o que a pausa ou a recuperação tiraram (RN-40 e RN-41): a semana de volta
 * não recebe treino mais puxado que o dela. Mudar de dia o que já está previsto nela, pode.
 */
function semanaNaoRecebe(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  para: DataISO,
  hoje: DataISO,
): boolean {
  const mesmaSemana = segundaDe(treino.data) === segundaDe(para);
  if (!ehDeCorrida(treino) || (mesmaSemana && !ehPendente(treino, hoje))) return false;
  const destino = plano.semanas[indiceDaSemana(plano, para)]!;
  const forte = ehQualidade(treino.tipo);
  if (emRecuperacao(destino.inicio, plano.respostas)) return forte || treino.tipo === 'longao';
  const maisDificil = treino.etapa !== null && treino.etapa > (destino.etapa ?? ETAPAS.length);
  const maisLonga = treino.etapa === null && treino.distanciaKm! > DIA_A_DIA.leveDaRetomadaKm;
  if (destino.retomada) return forte || maisDificil || maisLonga;
  if (segundaDe(para) !== segundaDe(hoje)) return false;

  const { pausa, medida } = medirHoje(plano, todosOsTreinos(estado), estado.emCurso, hoje);
  if (pausa.faixa === 0) return false;
  const longaoDemais = treino.tipo === 'longao' && treino.distanciaKm! > limiteDaVolta(medida);
  return forte || longaoDemais || (pausa.faixa > 1 && maisDificil);
}

/**
 * Uma cópia do pendente em outro dia, com os blocos e o pace de hoje. O original fica não feito no
 * dia dele.
 */
function refazer(
  treino: Treino,
  para: DataISO,
  usados: readonly Treino[],
  respostas: Respostas,
): Treino {
  const ids = new Set(usados.map(({ id }) => id));
  let id = `${treino.id}r`;
  while (ids.has(id)) id += 'r';
  return {
    ...comBlocosDeAgora(treino, respostas),
    id,
    data: para,
    antes: treino.antes ?? { ...resumoDe(treino), data: treino.data },
  };
}

interface Movimento {
  readonly treinos: Treino[];
  /** Id do treino no dia novo. */
  readonly movidoId: string;
  readonly naoFeito: string | null;
}

/** Leva o treino ao dia, tirando `sai` ou pondo `troca` no lugar dele. */
function levar(
  treino: Treino,
  para: DataISO,
  { respostas, semanas }: Plano,
  hoje: DataISO,
  { sai, troca }: { sai?: Treino; troca?: Treino } = {},
): Movimento {
  const treinos = treinosDoPlano({ semanas });
  const pendente = ehPendente(treino, hoje);
  const movido = pendente
    ? refazer(treino, para, treinos, respostas)
    : mudarTreino(semZona(treino) ? comBlocosDeAgora(treino, respostas) : treino, { data: para });
  const novos = treinos
    .filter(({ id }) => id !== sai?.id)
    .map((atual) => {
      if (atual.id === troca?.id) return mudarTreino(atual, { data: treino.data });
      if (atual.id !== treino.id) return atual;
      return pendente ? { ...atual, situacao: 'naoFeito' as const, passouPara: para } : movido;
    });
  if (pendente) novos.push(movido);
  return {
    treinos: emOrdem(novos),
    movidoId: movido.id,
    naoFeito: pendente ? treino.id : null,
  };
}

/** Reorganiza a semana depois do movimento e monta o plano (RN-42.3). */
function acomodar(
  { anteriores }: Estado,
  plano: Plano,
  { treinos, movidoId, naoFeito }: Movimento,
  datas: readonly DataISO[],
  descricao: Descricao,
  hoje: DataISO,
): Simulacao {
  const antes = treinosDoPlano(plano);
  const vizinhos = anteriores.flatMap(treinosDoPlano);
  const reorganizado = reorganizar(antes, treinos, movidoId, plano, hoje, vizinhos);
  // Um ajuste pode cair na semana vizinha, como a perna de domingo antes de um longão na segunda.
  const mexidas = reorganizado.ajustes.map((ajuste) =>
    ajuste.tipo === 'pernaMudouDeDia' ? ajuste.de : ajuste.data,
  );
  const semanas = comTreinos(
    plano.semanas,
    reorganizado.treinos,
    new Set([...datas, ...mexidas].map(segundaDe)),
  );
  return { plano: { ...plano, semanas }, descricao, ajustes: reorganizado.ajustes, naoFeito };
}

export function mover(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  para: DataISO,
  hoje: DataISO,
): Resposta<Simulacao> {
  const { inicio, dataDoObjetivo } = plano.respostas;
  if (treino.situacao !== 'previsto' || treino.tipo === 'objetivo') return nao('treinoNaoMuda');
  if (para === treino.data) return nao('mesmoDia');
  const semana = plano.semanas[indiceDaSemana(plano, para)];
  const limite = somarDias(treino.data, REPLANEJAR.diasParaMover);
  if (para < maiorData(hoje, inicio) || para > limite || !semana?.treinos) {
    return nao('foraDoPrazo');
  }
  if (objetivoImpede(treino, para, dataDoObjetivo)) return nao('pertoDoObjetivo');
  if (semanaNaoRecebe(estado, plano, treino, para, hoje)) return nao('semanaDeVolta');

  const treinos = treinosDoPlano(plano);
  const noDia = treinos.filter((outro) => outro.data === para && ativo(outro));
  const cheio = noDia.length >= SEMANA.atividadesPorDia;
  const de = treino.data;
  const resumo = resumoDe(treino);
  const simples = () =>
    sim(
      acomodar(
        estado,
        plano,
        levar(treino, para, plano, hoje),
        [de, para],
        { tipo: 'mover', treino: resumo, de, para },
        hoje,
      ),
    );

  if (!ehDeCorrida(treino)) {
    if (noDia.some(({ tipo }) => tipo === treino.tipo)) return nao('temMesmaAtividade');
    return cheio ? nao('temDuasAtividades') : simples();
  }
  const corrida = noDia.find(ehDeCorrida);
  const mesmaSemana = segundaDe(de) === segundaDe(para);
  if (corrida?.situacao === 'feito') return nao('jaTreinou');
  if (!corrida) {
    if (!mesmaSemana) return nao('soNoLugarDeLeve');
    return cheio ? nao('temDuasAtividades') : simples();
  }
  if (ehPendente(treino, hoje) || !mesmaSemana) {
    if (ehPuxado(corrida.tipo)) return nao('temPuxado');
    if (comentados(estado).has(corrida.id)) return nao('corridaComentada');
    return sim(
      acomodar(
        estado,
        plano,
        levar(treino, para, plano, hoje, { sai: corrida }),
        [de, para],
        { tipo: 'encaixar', treino: resumo, de, para, noLugarDe: resumoDe(corrida) },
        hoje,
      ),
    );
  }
  if (objetivoImpede(corrida, de, dataDoObjetivo)) return nao('pertoDoObjetivo');
  return sim(
    acomodar(
      estado,
      plano,
      levar(treino, para, plano, hoje, { troca: corrida }),
      [de, para],
      { tipo: 'trocar', treino: resumo, com: resumoDe(corrida), de, para },
      hoje,
    ),
  );
}

/** RN-43: o primeiro dia da semana em que o puxado cabe no lugar de uma leve, sem conflito. */
function encaixar(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  hoje: DataISO,
): Resposta<Simulacao> {
  if (treino.tipo !== 'longao' && !ehQualidade(treino.tipo)) return nao('treinoNaoMuda');
  const { dataDoObjetivo } = plano.respostas;
  const treinos = treinosDoPlano(plano);
  const comComentario = comentados(estado);
  const leves = treinos.filter(
    (leve) =>
      leve.tipo === 'leve' &&
      !comComentario.has(leve.id) &&
      podeMudar(leve, hoje) &&
      segundaDe(leve.data) === segundaDe(treino.data) &&
      !objetivoImpede(treino, leve.data, dataDoObjetivo),
  );
  if (semanaNaoRecebe(estado, plano, treino, treino.data, hoje)) return nao('semanaDeVolta');
  const { anteriores } = estado;
  const conflitos = riscosDeReplanejar(plano, hoje, anteriores).length;
  for (const leve of leves) {
    const { data: de } = treino;
    const { data: para } = leve;
    const simulacao = acomodar(
      estado,
      plano,
      levar(treino, para, plano, hoje, { sai: leve }),
      [de, para],
      { tipo: 'encaixar', treino: resumoDe(treino), de, para, noLugarDe: resumoDe(leve) },
      hoje,
    );
    const limpo =
      simulacao.ajustes.every(({ tipo }) => tipo === 'pernaMudouDeDia') &&
      riscosDeReplanejar(simulacao.plano, hoje, anteriores).length <= conflitos;
    if (limpo) return sim(simulacao);
  }
  return nao('soNoLugarDeLeve');
}

export function tirar(
  estado: Estado,
  plano: Plano,
  treino: Treino,
  querEncaixar: boolean,
  hoje: DataISO,
): Resposta<Simulacao> {
  if (treino.situacao !== 'previsto' || treino.tipo === 'objetivo') return nao('treinoNaoMuda');
  if (querEncaixar) return encaixar(estado, plano, treino, hoje);
  // "Não fiz" sem mais nada mudar é marcação, e não mudança: ver `marcarNaoFeito`.
  if (treino.data < hoje) return nao('treinoNaoMuda');
  const semanas = plano.semanas.map((semana) => ({
    ...semana,
    treinos:
      semana.treinos?.map((atual) =>
        atual.id === treino.id ? { ...atual, situacao: 'naoFeito' as const } : atual,
      ) ?? null,
  }));
  return sim({
    plano: { ...plano, semanas },
    descricao: { tipo: 'tirar', treino: resumoDe(treino), data: treino.data },
    ajustes: [],
    naoFeito: treino.id,
  });
}
