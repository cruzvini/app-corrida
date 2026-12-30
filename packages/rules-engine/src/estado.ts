// O estado do app e o que acontece no dia a dia: começar, abrir o app, marcar e desfazer
// (RN-13, RN-35 a RN-41 e RN-47). Toda função devolve um estado novo; quando nada muda, devolve o
// mesmo objeto, para quem guarda saber que não precisa.
import { comBlocosNovos } from './atualizacao';
import { comentados, semRegistroSolto } from './comentarios';
import { diaCheioDemais, novasIncoerencias } from './coerencia';
import { conflitosDosDias } from './conflitos';
import { segundaDe } from './datas';
import { estenderSemData, horizonteSemData } from './estrutura';
import { arquivar, comId } from './plano';
import { mantendoMarcacoes, pontoDeRetorno, restaurar } from './retorno';
import {
  calcularAjuste,
  diasSemCorrer,
  faixaDaPausa,
  garantirDetalhe,
  medirHoje,
  medirPausa,
  medirSemana,
  novaSemanaEmCurso,
  treinoDentroDosLimites,
} from './virada';
import {
  acharTreino,
  comparar,
  iguais,
  indiceDaSemana,
  todosOsTreinos,
  treinosDoPlano,
  trocarSemTeto,
} from './treinos';
import type {
  Contexto,
  DataISO,
  Estado,
  MotivoDeRecusa,
  Mudanca,
  Plano,
  PontoDeRetorno,
  Rascunho,
  Resultado,
  SemanaEmCurso,
  SituacaoGuardada,
  Treino,
} from './tipos';

export const VERSAO_DO_ESTADO = 3;

export function estadoInicial(): Estado {
  return {
    versao: VERSAO_DO_ESTADO,
    revisao: 0,
    rascunho: null,
    plano: null,
    anteriores: [],
    mudancas: [],
    retorno: null,
    emCurso: null,
    registros: [],
    dispensados: [],
    blocosPorAtualizar: false,
  };
}

export function comMudanca(estado: Estado, mudanca: Partial<Estado>): Estado {
  return { ...estado, ...mudanca, revisao: estado.revisao + 1 };
}

const sim = <T>(valor: T): Resultado<T, never> => ({ ok: true, valor });
const nao = <E>(erro: E): Resultado<never, E> => ({ ok: false, erro });

/** RN-01: guarda as respostas e o passo a cada mudança. Nulo apaga. */
export function guardarRascunho(estado: Estado, rascunho: Rascunho | null): Estado {
  return comMudanca(estado, { rascunho });
}

/** "Entendi": o aviso não volta. */
export function dispensarAviso(estado: Estado, aviso: string): Estado {
  if (estado.dispensados.includes(aviso)) return estado;
  return comMudanca(estado, { dispensados: [...estado.dispensados, aviso] });
}

export function planoConcluido({ respostas }: Plano, hoje: DataISO): boolean {
  return respostas.dataDoObjetivo !== null && hoje > respostas.dataDoObjetivo;
}

/** Identidade ainda não usada por nenhum plano guardado. */
export function idDoProximoPlano({ plano, anteriores }: Estado): string {
  const usados = [...anteriores, ...(plano ? [plano] : [])].map(({ id }) => Number(id.slice(1)));
  return `p${Math.max(0, ...usados.filter(Number.isInteger)) + 1}`;
}

/** Ativa o primeiro plano, ou o que vem depois de um concluído (RN-13 e RN-41). */
export function iniciarPlano(estado: Estado, plano: Plano): Estado {
  const anterior = estado.plano && arquivar(estado.plano, plano.respostas.inicio);
  const iniciado = comMudanca(estado, {
    plano: comId(plano, idDoProximoPlano(estado)),
    anteriores: anterior ? [...estado.anteriores, anterior] : estado.anteriores,
    rascunho: null,
    retorno: null,
    emCurso: null,
  });
  return semRegistroSolto(iniciado);
}

// --- Virada (RN-34, RN-39 e RN-40) ---------------------------------------------------------------

/** Plano sem data ganha semanas à frente; a de hoje e a próxima ganham detalhe. */
export function prepararSemanas(plano: Plano, hoje: DataISO): Plano {
  const { respostas, semanas } = plano;
  const completas =
    respostas.dataDoObjetivo === null
      ? { ...plano, semanas: estenderSemData(semanas, respostas, horizonteSemData(hoje)) }
      : plano;
  return garantirDetalhe(completas, hoje);
}

/** O ajuste automático desta semana, se ainda é a mudança mais recente. */
function ajusteEmVigor({ mudancas, retorno }: Estado, emCurso: SemanaEmCurso): Mudanca | null {
  const ultima = mudancas[0];
  const vale =
    ultima?.automatica &&
    retorno?.mudancaId === ultima.id &&
    segundaDe(ultima.data) === emCurso.segunda;
  return vale ? ultima : null;
}

/** O ajuste que a pessoa desfez só volta se ficou mais protetor. */
function passaDaRecusa(
  { recusado }: SemanaEmCurso,
  ajuste: { faixa: number; longaoKm: number | null; etapa: number | null },
): boolean {
  if (!recusado) return true;
  const menor = (novo: number | null, antigo: number | null) =>
    novo !== null && (antigo === null || novo < antigo);
  return (
    ajuste.faixa > recusado.faixa ||
    menor(ajuste.longaoKm, recusado.longaoKm) ||
    menor(ajuste.etapa, recusado.etapa)
  );
}

/**
 * O ajuste pode ter mudado só a distância sem o teto da leve, que não aparece como mudança (RN-122).
 */
function comOSemTetoDe(guardado: Treino, atual: Treino): Treino {
  return guardado.distanciaKm === atual.distanciaKm
    ? trocarSemTeto(atual, guardado.distanciaSemTetoKm)
    : atual;
}

/** Refaz a conta da semana em curso a partir do plano sem o ajuste. */
function reavaliar(estado: Estado, contexto: Contexto): Estado {
  const { hoje, agora } = contexto;
  const { plano } = estado;
  if (!plano || !estado.emCurso || planoConcluido(plano, hoje) || hoje < plano.respostas.inicio) {
    return estado;
  }
  const anterior = ajusteEmVigor(estado, estado.emCurso);
  const mexidos = new Set(anterior?.treinos);
  const semAjuste = anterior
    ? restaurar(estado, estado.retorno!, (guardado, atual) => {
        // Dia passado e treino marcado ficam como estão (RN-42.1).
        if (atual.data < hoje || atual.situacao !== 'previsto') return atual;
        return mexidos.has(atual.id) ? guardado : comOSemTetoDe(guardado, atual);
      })
    : plano;
  const base = prepararSemanas(semAjuste, hoje);

  const treinos = todosOsTreinos({ ...estado, plano: base });
  const pausa = medirPausa(treinos, plano.respostas.inicio, hoje, estado.emCurso.volta);
  const medida = medirSemana(base, treinos, estado.emCurso, pausa);
  const emCurso = { ...estado.emCurso, volta: pausa.referencia, medida };
  // Com as mesmas marcações, a conta já foi feita, e o que a pessoa mudou depois dela fica.
  const jaFeita = iguais(medida, estado.emCurso.medida);
  const calculado = jaFeita ? null : calcularAjuste({ plano: base, medida, emCurso, pausa, hoje });
  const ajuste = calculado && passaDaRecusa(emCurso, calculado) ? calculado : null;

  const novo = jaFeita
    ? prepararSemanas(plano, hoje)
    : ajuste
      ? garantirDetalhe(ajuste.plano, hoje, base.semanas)
      : base;
  const mesmoPlano = iguais(novo, plano);
  if (mesmoPlano) {
    return iguais(emCurso, estado.emCurso) ? estado : comMudanca(estado, { emCurso });
  }

  if (jaFeita) return comMudanca(estado, { plano: novo, emCurso });

  const daqui = (treino: Treino) => treino.data >= hoje;
  const { dias, treinos: mudados } = comparar(
    treinosDoPlano(base).filter(daqui),
    treinosDoPlano(novo).filter(daqui),
  );
  const outras = anterior ? estado.mudancas.slice(1) : estado.mudancas;
  if (!ajuste || dias.length === 0) {
    // A conta deixou de pedir o ajuste, ou ele só alcança semanas que ainda não têm detalhe.
    const desfeita = anterior && !ajuste ? [{ ...anterior, desfeitaEm: agora }] : [];
    return comMudanca(estado, {
      plano: novo,
      emCurso,
      mudancas: anterior && !ajuste ? [...desfeita, ...outras] : estado.mudancas,
      retorno: anterior && !ajuste ? null : estado.retorno,
    });
  }
  const id = anterior?.id ?? `m${estado.revisao + 1}`;
  const mudanca: Mudanca = {
    id,
    quando: agora,
    data: hoje,
    automatica: true,
    descricao: { tipo: 'ajusteDaSemana', motivos: ajuste.motivos },
    ajustes: [],
    dias: [...(anterior?.dias ?? []).filter(({ data }) => data < hoje), ...dias],
    plano: null,
    primeiroDia: dias[0]!.data,
    treinos: mudados,
    naoFeito: null,
    desfeitaEm: null,
  };
  return comMudanca(estado, {
    plano: novo,
    emCurso,
    mudancas: [mudanca, ...outras],
    retorno: pontoDeRetorno(id, { plano: base, emCurso }, novo),
  });
}

/**
 * Dá a conta da semana por feita com as marcações de agora. Refazer um pendente em outro dia o
 * deixa não feito, e a pessoa já viu os riscos disso antes de confirmar.
 */
export function comMedidaDeHoje(estado: Estado, hoje: DataISO): Estado {
  const { plano, emCurso } = estado;
  if (!plano || !emCurso?.medida || hoje < plano.respostas.inicio) return estado;
  const treinos = todosOsTreinos(estado);
  const pausa = medirPausa(treinos, plano.respostas.inicio, hoje, emCurso.volta);
  return {
    ...estado,
    emCurso: { ...emCurso, medida: medirSemana(plano, treinos, emCurso, pausa) },
  };
}

/**
 * Chamar ao abrir o app, ao voltar do fundo e quando o dia vira. Abrir de novo no mesmo dia não
 * muda nada.
 */
export function abrirODia(guardado: Estado, contexto: Contexto): Estado {
  const { hoje } = contexto;
  const segunda = segundaDe(hoje);
  // Relógio do aparelho voltou: esperar, em vez de refazer a semana.
  if (guardado.emCurso && segunda < guardado.emCurso.segunda) return guardado;
  const estado = guardado.blocosPorAtualizar
    ? comMudanca(guardado, comBlocosNovos(guardado, hoje))
    : guardado;
  const { plano, emCurso } = estado;
  if (!plano || planoConcluido(plano, hoje) || hoje < plano.respostas.inicio) return estado;
  const virou = emCurso?.segunda !== segunda;
  return reavaliar(virou ? { ...estado, emCurso: novaSemanaEmCurso(hoje) } : estado, contexto);
}

// --- Marcar (RN-36, RN-37 e RN-43) ---------------------------------------------------------------

function comTreino(estado: Estado, id: string, mudar: (treino: Treino) => Treino): Estado {
  const noPlano = (plano: Plano): Plano => ({
    ...plano,
    semanas: plano.semanas.map((semana) =>
      semana.treinos?.some((treino) => treino.id === id)
        ? {
            ...semana,
            treinos: semana.treinos.map((treino) => (treino.id === id ? mudar(treino) : treino)),
          }
        : semana,
    ),
  });
  return comMudanca(estado, {
    plano: estado.plano && noPlano(estado.plano),
    anteriores: estado.anteriores.map(noPlano),
  });
}

function marcar(
  estado: Estado,
  { id }: Treino,
  situacao: SituacaoGuardada,
  contexto: Contexto,
): Resultado<Estado, MotivoDeRecusa> {
  const marcado = comTreino(estado, id, (treino) => ({
    ...treino,
    situacao,
    // Feito no dia original volta a contar nele.
    passouPara: situacao === 'feito' ? null : treino.passouPara,
  }));
  // Outra corrida pode ter ido para o dia de um treino que não foi feito.
  if (diaCheioDemais(todosOsTreinos(marcado))) return nao('lugarOcupado');
  return sim(reavaliar(marcado, contexto));
}

/**
 * Feito, só de hoje para trás. Se o "não feito" dele gerou a mudança mais recente, ela é desfeita
 * junto (RN-47).
 */
export function marcarFeito(
  estado: Estado,
  id: string,
  contexto: Contexto,
): Resultado<Estado, MotivoDeRecusa> {
  const treino = acharTreino(estado, id);
  if (!treino) return nao('treinoNaoExiste');
  if (treino.data > contexto.hoje) return nao('treinoFuturo');
  if (treino.situacao === 'feito') return sim(estado);
  const gerouAMudanca =
    treino.situacao === 'naoFeito' && estado.retorno && estado.mudancas[0]?.naoFeito === id;
  const desfeita = gerouAMudanca ? desfazer(estado, contexto) : null;
  return marcar(desfeita?.ok ? desfeita.valor : estado, treino, 'feito', contexto);
}

/**
 * O feito volta a previsto hoje, ou a sem resposta num dia passado. O "não fiz" de um dia passado
 * também volta, se ficou só na marcação; se passou para outro dia, vale desfazer (RN-82). O não feito
 * de hoje em diante volta por `voltarParaOPlano`.
 */
export function desmarcar(
  estado: Estado,
  id: string,
  contexto: Contexto,
): Resultado<Estado, MotivoDeRecusa> {
  const treino = acharTreino(estado, id);
  if (!treino) return nao('treinoNaoExiste');
  if (treino.situacao === 'feito') return marcar(estado, treino, 'previsto', contexto);
  const soMarcado =
    treino.situacao === 'naoFeito' && treino.data < contexto.hoje && treino.passouPara === null;
  if (!soMarcado) return nao('treinoNaoMuda');
  return marcar(comTiradaDesfeita(estado, id, contexto), treino, 'previsto', contexto);
}

/** O treino voltou ao plano: a mudança que só o tirou, se houve, deixou de valer. */
function comTiradaDesfeita(estado: Estado, id: string, { agora }: Contexto): Estado {
  const tirou = (mudanca: Mudanca) => mudanca.naoFeito === id && !mudanca.desfeitaEm;
  if (!estado.mudancas.some(tirou)) return estado;
  return {
    ...estado,
    mudancas: estado.mudancas.map((mudanca) =>
      tirou(mudanca) ? { ...mudanca, desfeitaEm: agora } : mudanca,
    ),
    retorno: tirou(estado.mudancas[0]!) ? null : estado.retorno,
  };
}

/**
 * "Não fiz", de um dia passado e sem mais nada mudar. De hoje em diante, é o pedido `tirar`, que
 * fica registrado.
 */
export function marcarNaoFeito(
  estado: Estado,
  id: string,
  contexto: Contexto,
): Resultado<Estado, MotivoDeRecusa> {
  const treino = acharTreino(estado, id);
  if (!treino) return nao('treinoNaoExiste');
  if (treino.data >= contexto.hoje) return nao('treinoNaoMuda');
  if (treino.situacao === 'naoFeito') return sim(estado);
  return marcar(estado, treino, 'naoFeito', contexto);
}

/** P-04: devolve ao plano um treino de hoje ou futuro que foi só tirado. */
export function voltarParaOPlano(
  estado: Estado,
  id: string,
  contexto: Contexto,
): Resultado<Estado, MotivoDeRecusa> {
  const { hoje } = contexto;
  const treino = acharTreino(estado, id);
  if (!treino) return nao('treinoNaoExiste');
  if (treino.situacao !== 'naoFeito' || treino.data < hoje) return nao('treinoNaoMuda');
  if (estado.retorno && estado.mudancas[0]?.naoFeito === id) return desfazer(estado, contexto);

  const { plano, emCurso } = estado;
  const comLimites = (atual: Treino) =>
    plano && emCurso && !emCurso.recusado && hoje >= plano.respostas.inicio
      ? treinoDentroDosLimites(atual, medirHoje(plano, todosOsTreinos(estado), emCurso, hoje))
      : atual;
  const devolvido = comTreino(estado, id, (atual) => ({
    ...comLimites(atual),
    situacao: 'previsto',
  }));
  const antes = todosOsTreinos(estado);
  const depois = todosOsTreinos(devolvido);
  const conflitos = conflitosDosDias(depois, hoje).length > conflitosDosDias(antes, hoje).length;
  // O dia de hoje pode estar num trecho de plano anterior.
  if (diaCheioDemais(todosOsTreinos(devolvido)) || conflitos) return nao('lugarOcupado');
  return sim(reavaliar(comTiradaDesfeita(devolvido, id, contexto), contexto));
}

// --- Desfazer (RN-47) ----------------------------------------------------------------------------

/** Nulo quando dá para desfazer a mudança mais recente. */
export function recusaDeDesfazer(estado: Estado, hoje: DataISO): MotivoDeRecusa | null {
  const { retorno, mudancas } = estado;
  const mudanca = mudancas[0];
  if (!retorno || !mudanca || retorno.mudancaId !== mudanca.id) return 'semMudanca';
  const { descricao, primeiroDia, treinos } = mudanca;
  const parada =
    descricao.tipo === 'ajusteDaSemana' &&
    descricao.motivos.some(({ tipo }) => tipo === 'paradaLonga');
  if (parada) return 'paradaLonga';
  if (primeiroDia < hoje) return 'diaAfetadoPassou';
  const mexidos = new Set(treinos);
  // Um treino com comentário a mudança já pode ter deixado como não feito (RN-85).
  const comoFicou = new Map(
    mudanca.dias.flatMap(({ depois }) => depois.map(({ id, situacao }) => [id, situacao])),
  );
  const marcado = todosOsTreinos(estado).some(
    ({ id, situacao }) =>
      mexidos.has(id) && situacao !== 'previsto' && situacao !== comoFicou.get(id),
  );
  if (marcado) return 'treinoAfetadoMarcado';
  return desfazerPerdeComentario(estado, retorno) ? 'treinoAfetadoComentado' : null;
}

/** Algum treino com comentário só existe por causa da mudança (RN-85)? */
function desfazerPerdeComentario(estado: Estado, retorno: PontoDeRetorno): boolean {
  const comComentario = comentados(estado);
  if (comComentario.size === 0) return false;
  const { plano, anteriores } = estado;
  const ficam = [
    restaurar(estado, retorno, (guardado) => guardado),
    ...anteriores.filter(({ id }) => id !== retorno.plano.id),
  ].flatMap(treinosDoPlano);
  const ids = new Set(ficam.map(({ id }) => id));
  return treinosDoPlano(plano!).some(({ id }) => comComentario.has(id) && !ids.has(id));
}

/** Até onde o ajuste da semana baixou o longão, ou nulo. */
function limiteDoAjuste({ descricao }: Mudanca): number | null {
  if (descricao.tipo !== 'ajusteDaSemana') return null;
  const limites = descricao.motivos.flatMap((motivo) => {
    if (motivo.tipo === 'longaoMenor') return [motivo.paraKm];
    return motivo.tipo === 'voltaAosPoucos' && motivo.longaoKm !== null ? [motivo.longaoKm] : [];
  });
  return limites.length > 0 ? Math.min(...limites) : null;
}

/** O plano volta ao que era, com as marcações feitas depois em outros treinos. Sem refazer. */
export function desfazer(estado: Estado, contexto: Contexto): Resultado<Estado, MotivoDeRecusa> {
  const { hoje, agora } = contexto;
  const recusa = recusaDeDesfazer(estado, hoje);
  if (recusa) return nao(recusa);
  const mudanca = estado.mudancas[0]!;
  const retorno = estado.retorno!;
  const voltou = restaurar(estado, retorno, mantendoMarcacoes(mudanca, hoje));
  const indice = indiceDaSemana(voltou, hoje);

  let emCurso = estado.emCurso;
  let semanas = voltou.semanas;
  if (mudanca.automatica && emCurso) {
    const ajustada = estado.plano!.semanas[indice]!;
    const pausa = medirPausa(todosOsTreinos(estado), voltou.respostas.inicio, hoje, emCurso.volta);
    const limiteRecusadoKm = limiteDoAjuste(mudanca);
    emCurso = {
      ...emCurso,
      recusado: { faixa: pausa.faixa, longaoKm: limiteRecusadoKm, etapa: ajustada.etapa },
    };
    if (limiteRecusadoKm !== null) {
      semanas = semanas.map((semana, i) =>
        i === indice ? { ...semana, limiteRecusadoKm } : semana,
      );
    }
  }
  // Plano novo desfeito: o trecho arquivado volta a fazer parte do plano.
  const eraPlanoNovo = estado.plano?.id !== voltou.id;
  const plano = prepararSemanas({ ...voltou, semanas }, hoje);
  const original = restaurar(estado, retorno, (guardado) => guardado);
  if (
    diaCheioDemais(treinosDoPlano(plano)) ||
    novasIncoerencias(original, plano, hoje).length > 0
  ) {
    return nao('lugarOcupado');
  }
  // A semana virou ou a pausa cresceu depois da mudança: o plano que voltou ainda não passou pela
  // conta dela, e desfazer não devolve o que a pausa tirou (RN-40).
  const outraSemana = emCurso?.segunda !== retorno.emCurso?.segunda;
  const outraPausa = (emCurso?.medida?.faixa ?? 0) > (retorno.emCurso?.medida?.faixa ?? 0);
  if (emCurso && (outraSemana || (!mudanca.automatica && outraPausa))) {
    emCurso = { ...emCurso, medida: null };
  }
  const desfeito = comMudanca(estado, {
    plano,
    anteriores: eraPlanoNovo
      ? estado.anteriores.filter(({ id }) => id !== voltou.id)
      : estado.anteriores,
    mudancas: [{ ...mudanca, desfeitaEm: agora }, ...estado.mudancas.slice(1)],
    retorno: null,
    emCurso: eraPlanoNovo ? retorno.emCurso : emCurso,
  });
  // O próximo plano novo repete o id deste, e não herda os grupos que ficaram num treino desmarcado.
  const limpo = semRegistroSolto(desfeito);
  if (eraPlanoNovo) return sim(abrirODia(limpo, contexto));
  return sim(reavaliar(comMedidaDeHoje(limpo, hoje), contexto));
}

/**
 * Dias desde a última corrida feita e a faixa da RN-40, agora: 1 a partir de 7 dias, 2 de 14 e 3
 * de 28. Correr zera na hora, mesmo que a semana continue aliviada.
 */
export function pausaDeHoje(estado: Estado, hoje: DataISO): { dias: number; faixa: number } {
  const inicio = estado.plano?.respostas.inicio;
  if (inicio === undefined || hoje < inicio) return { dias: 0, faixa: 0 };
  const dias = diasSemCorrer(todosOsTreinos(estado), inicio, hoje, true);
  return { dias, faixa: faixaDaPausa(dias) };
}
