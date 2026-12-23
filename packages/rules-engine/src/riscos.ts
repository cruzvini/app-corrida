// Riscos das respostas e do plano (RN-32 e RN-33). Avisam e nunca bloqueiam. O RK-7, que nasce de
// replanejar, está em conflitos.ts.
import { ehDePerna } from './alocacao';
import { domingoDe } from './datas';
import { quadrosAte } from './dias';
import { alcancadoNoInicio, estruturarPlano, prazoCurto } from './estrutura';
import { ATIVIDADES, LIMITES, RISCO } from './parametros';
import { cabeDiaLivre, pernaCaiNaVespera, temLongao } from './semana';
import {
  completarRespostas,
  metaPossivel,
  mudarRespostas,
  somaDasAtividades,
  sugerirMeta,
  sugerirPrazo,
  validarResposta,
} from './setup';
import type {
  Alternativa,
  AtividadesPorSemana,
  AvisoDeRisco,
  CampoDoSetup,
  DataISO,
  Respostas,
  RespostasParciais,
  Risco,
  Semana,
  TipoDeAtividade,
} from './tipos';

function nivelBaixo(nivel: string): boolean {
  return nivel === 'naoPraticante' || nivel === 'iniciante';
}

/** A atividade com mais vezes na semana; no empate, a última da lista (P-05). */
function maisFrequente(
  atividades: AtividadesPorSemana,
  serve: (tipo: TipoDeAtividade) => boolean = () => true,
): TipoDeAtividade | null {
  let escolhida: TipoDeAtividade | null = null;
  for (const tipo of ATIVIDADES) {
    const vezes = atividades[tipo] ?? 0;
    if (vezes > 0 && serve(tipo) && vezes >= (escolhida ? (atividades[escolhida] ?? 0) : 0)) {
      escolhida = tipo;
    }
  }
  return escolhida;
}

// --- Riscos que não dependem do prazo ------------------------------------------------------------

type DaDistancia = Pick<Respostas, 'nivel' | 'distanciaKm'>;
type DaSemana = Pick<Respostas, 'nivel' | 'corridasPorSemana' | 'atividades' | 'inicio'>;

function riscoDaDistancia({ nivel, distanciaKm }: DaDistancia): Risco | null {
  if (distanciaKm === null) return null;
  const { nivelBaixoKm, maratonaKm } = RISCO.distancia;
  if (distanciaKm > maratonaKm) {
    return { codigo: 'RK-2', motivo: 'acimaDaMaratona', distanciaKm };
  }
  return nivelBaixo(nivel) && distanciaKm > nivelBaixoKm
    ? { codigo: 'RK-2', motivo: 'acimaDoNivel', distanciaKm }
    : null;
}

function riscoDePoucasCorridas(distanciaKm: number | null, corridas: number): Risco | null {
  const poucas = RISCO.poucasCorridas.some(
    ({ ateCorridas, acimaDeKm }) => corridas <= ateCorridas && (distanciaKm ?? 0) > acimaDeKm,
  );
  return poucas
    ? { codigo: 'RK-3', motivo: 'poucasCorridas', distanciaKm: distanciaKm!, corridas }
    : null;
}

function riscosDaSemanaTipo(respostas: DaSemana, comLongao: boolean): Risco[] {
  const { nivel, corridasPorSemana, atividades } = respostas;
  const riscos: Risco[] = [];
  if (nivelBaixo(nivel) && corridasPorSemana >= RISCO.muitasCorridas.aPartirDe) {
    riscos.push({ codigo: 'RK-4', motivo: 'muitasCorridas', corridas: corridasPorSemana });
  }
  if (!cabeDiaLivre(corridasPorSemana, atividades)) {
    riscos.push({ codigo: 'RK-4', motivo: 'semDiaLivre' });
  }
  if (comLongao && pernaCaiNaVespera(respostas)) {
    const atividade = maisFrequente(atividades, ehDePerna)!;
    riscos.push({ codigo: 'RK-6', motivo: 'pernaNaVesperaDoLongao', atividade });
  }
  return riscos;
}

const ORDEM = ['RK-1', 'RK-2', 'RK-3', 'RK-4', 'RK-5', 'RK-6', 'RK-7'];

function naOrdem<T>(lista: readonly T[], codigo: (item: T) => string): T[] {
  return [...lista].sort((a, b) => ORDEM.indexOf(codigo(a)) - ORDEM.indexOf(codigo(b)));
}

// --- Riscos do plano -----------------------------------------------------------------------------

/** A meta passa do ganho que o prazo permite, e não só do teto do nível (P-13). */
function riscoDeMeta(respostas: Respostas): Risco | null {
  const { nivel, distanciaKm, dataDoObjetivo, tempoRecente, metaSegundos } = respostas;
  // Tempo que mudou com o plano em andamento: só as semanas dali em diante preparam a meta (RN-68).
  const inicio = respostas.tempoInformadoEm ?? respostas.inicio;
  if (!metaSegundos || !distanciaKm || !dataDoObjetivo || !tempoRecente) return null;
  const { previstoS, metaS } = metaPossivel({
    nivel,
    distanciaKm,
    inicio,
    dataDoObjetivo,
    tempoRecente,
  });
  if (metaSegundos >= metaS) return null;
  return {
    codigo: 'RK-5',
    motivo: 'metaAgressiva',
    previstoSegundos: Math.round(previstoS),
    metaSegundos,
    semanas: quadrosAte(1, inicio, dataDoObjetivo).length,
  };
}

export function riscoDePrazo(
  semanas: readonly Semana[],
  respostas: Respostas,
  alcancadoKm: number,
  total: number,
): Risco | null {
  if (!prazoCurto(semanas, respostas, alcancadoKm)) return null;
  return {
    codigo: 'RK-1',
    motivo: 'prazoCurto',
    distanciaKm: respostas.distanciaKm!,
    semanas: total,
    data: respostas.dataDoObjetivo!,
  };
}

/** Os riscos com que o plano segue. `prazo` é o RK-1 já calculado para as semanas que faltam. */
export function riscosDoPlano(respostas: Respostas, prazo: Risco | null): Risco[] {
  const riscos = [
    prazo,
    riscoDaDistancia(respostas),
    riscoDePoucasCorridas(respostas.distanciaKm, respostas.corridasPorSemana),
    ...riscosDaSemanaTipo(respostas, temLongao(respostas)),
    riscoDeMeta(respostas),
  ].filter((risco) => risco !== null);
  return naOrdem(riscos, ({ codigo }) => codigo);
}

// --- Avisos do setup, com alternativas -----------------------------------------------------------

/** A maior distância inteira, menor que a do objetivo, que cabe no prazo. */
function distanciaQueCabe(respostas: Respostas): number | null {
  for (let km = Math.ceil(respostas.distanciaKm!) - 1; km >= LIMITES.distanciaKm.min; km--) {
    const menor = { ...respostas, distanciaKm: km, metaSegundos: null };
    if (!prazoCurto(estruturarPlano(menor), menor, alcancadoNoInicio(menor))) return km;
  }
  return null;
}

function alternativasDePrazo(
  parciais: RespostasParciais,
  respostas: Respostas,
  hoje: DataISO,
): Alternativa[] {
  const alternativas: Alternativa[] = [];
  const atual = respostas.dataDoObjetivo!;
  const distanciaKm = respostas.distanciaKm!;
  const prazo = sugerirPrazo(parciais, hoje);
  if (prazo && prazo.data > atual) {
    const { data } = prazo;
    const comData = mudarRespostas(parciais, { dataDoObjetivo: data });
    alternativas.push({
      tipo: 'data',
      data,
      distanciaKm,
      // Em "Completar", continua sendo a sugerida. Vai com o valor à vista: num plano em andamento, sem
      // data vale a dele (RN-78).
      respostas: respostas.objetivo === 'completar' ? { ...comData, dataSugerida: true } : comData,
    });
  }
  const menor = distanciaQueCabe(respostas);
  if (menor !== null) {
    alternativas.push({
      tipo: 'distancia',
      distanciaKm: menor,
      data: atual,
      // Fixa a data: mudar a distância refaria a sugestão e deixaria de ser esta alternativa.
      respostas: mudarRespostas(parciais, { distanciaKm: menor, dataDoObjetivo: atual }),
    });
  }
  return alternativas;
}

function comCorridas(parciais: RespostasParciais, corridas: number): Alternativa[] {
  const respostas = mudarRespostas(parciais, { corridasPorSemana: corridas });
  const cabe = somaDasAtividades(respostas.atividades) + corridas <= LIMITES.somaPorSemana;
  return cabe ? [{ tipo: 'corridas', corridas, respostas }] : [];
}

function comUmaAMenos(parciais: RespostasParciais, atividade: TipoDeAtividade): Alternativa {
  const vezes = parciais.atividades?.[atividade] ?? 0;
  return {
    tipo: 'atividade',
    atividade,
    respostas: mudarRespostas(parciais, {
      atividades: { ...parciais.atividades, [atividade]: vezes - 1 },
    }),
  };
}

function alternativasDaSemana(risco: Risco, parciais: RespostasParciais): Alternativa[] {
  const corridas = parciais.corridasPorSemana!;
  if (risco.codigo === 'RK-6') return [comUmaAMenos(parciais, risco.atividade)];
  if (risco.motivo === 'muitasCorridas') {
    return comCorridas(parciais, RISCO.muitasCorridas.sugerida);
  }
  // Com 7 corridas, tirar outra atividade não devolve o dia livre.
  const atividade = corridas === 7 ? null : maisFrequente(parciais.atividades ?? {});
  return atividade ? [comUmaAMenos(parciais, atividade)] : comCorridas(parciais, corridas - 1);
}

/**
 * Avisos que as respostas já dadas permitem calcular, na ordem da RN-32. Cada alternativa traz as
 * respostas novas, prontas para trocar pelas atuais.
 */
export function avisosDoSetup(parciais: RespostasParciais, hoje: DataISO): AvisoDeRisco[] {
  const avisos: AvisoDeRisco[] = [];
  const respondeu = (...campos: CampoDoSetup[]) =>
    campos.every((campo) => validarResposta(campo, parciais, hoje) === null);
  const comDistancia = parciais.objetivo !== undefined && parciais.objetivo !== 'semObjetivo';
  const distanciaKm = comDistancia ? (parciais.distanciaKm ?? null) : null;

  if (comDistancia && respondeu('distanciaKm', 'nivel')) {
    const risco = riscoDaDistancia({ nivel: parciais.nivel!, distanciaKm });
    if (risco) {
      const { nivelBaixo: menor, outros } = RISCO.distancia.sugerida;
      const sugerida = nivelBaixo(parciais.nivel!) ? menor : outros;
      const respostas = mudarRespostas(parciais, { distanciaKm: sugerida });
      avisos.push({
        risco,
        alternativas: [
          {
            tipo: 'distancia',
            distanciaKm: sugerida,
            data: respostas.dataDoObjetivo ?? null,
            respostas,
          },
        ],
      });
    }
  }
  if (comDistancia && respondeu('distanciaKm', 'corridasPorSemana')) {
    const corridas = parciais.corridasPorSemana!;
    const risco = riscoDePoucasCorridas(distanciaKm, corridas);
    if (risco) avisos.push({ risco, alternativas: comCorridas(parciais, corridas + 1) });
  }
  if (respondeu('nivel', 'corridasPorSemana', 'atividades')) {
    // Sem início, a conta usa uma semana comum: um dia que não seja segunda.
    const daSemana: DaSemana = {
      nivel: parciais.nivel!,
      corridasPorSemana: parciais.corridasPorSemana!,
      atividades: parciais.atividades ?? {},
      inicio: respondeu('inicio') ? parciais.inicio! : domingoDe(hoje),
    };
    for (const risco of riscosDaSemanaTipo(daSemana, comLongaoNoPlano(parciais))) {
      avisos.push({ risco, alternativas: alternativasDaSemana(risco, parciais) });
    }
  }
  const completas = completarRespostas(parciais, hoje);
  if (completas.ok) avisos.push(...avisosDoPrazo(parciais, completas.valor, hoje));
  return naOrdem(avisos, ({ risco }) => risco.codigo);
}

function comLongaoNoPlano(parciais: RespostasParciais): boolean {
  return temLongao({
    nivel: parciais.nivel!,
    corridaMaisLongaKm: parciais.corridaMaisLongaKm ?? 0,
    corridasPorSemana: parciais.corridasPorSemana!,
    historico: parciais.historico ?? null,
    distanciaKm: parciais.objetivo === 'semObjetivo' ? null : (parciais.distanciaKm ?? null),
  });
}

/** RK-1 e RK-5: precisam de todas as respostas. */
function avisosDoPrazo(
  parciais: RespostasParciais,
  respostas: Respostas,
  hoje: DataISO,
): AvisoDeRisco[] {
  if (respostas.dataDoObjetivo === null) return [];
  const avisos: AvisoDeRisco[] = [];
  const semanas = estruturarPlano(respostas);
  const prazo = riscoDePrazo(semanas, respostas, alcancadoNoInicio(respostas), semanas.length);
  if (prazo) {
    avisos.push({ risco: prazo, alternativas: alternativasDePrazo(parciais, respostas, hoje) });
  }
  const meta = riscoDeMeta(respostas);
  if (meta) {
    // Sem meta escolhida, vale a sugerida.
    const comSugestao = mudarRespostas(parciais, { metaSegundos: undefined });
    const metaSegundos = sugerirMeta(comSugestao, hoje)?.metaSegundos ?? null;
    avisos.push({
      risco: meta,
      alternativas:
        metaSegundos === null
          ? []
          : [
              {
                tipo: 'meta',
                metaSegundos,
                // Com o valor à vista: a sugerida do plano em andamento pode ser outra (RN-78).
                respostas: { ...comSugestao, metaSegundos, metaSugerida: true },
              },
            ],
    });
  }
  return avisos;
}
