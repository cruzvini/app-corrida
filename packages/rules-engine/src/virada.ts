// O que o plano muda sozinho quando a semana vira ou a pessoa volta de uma pausa (RN-39 e RN-40).
// A conta parte sempre do plano sem o ajuste, então responder a um pendente a refaz por inteiro.
import {
  acabaModerado,
  corridaSeguidaDaEtapaKm,
  montarCaminhada,
  montarCorrida,
  type PedidoDeCorrida,
} from './blocos';
import { diasEntre, segundaDe } from './datas';
import {
  distanciaDaEtapaKm,
  etapasDepoisDe,
  montarSemana,
  passoMaximo,
  pontoDepoisDe,
  reestruturar,
  type Ponto,
} from './estrutura';
import { kmParaBaixo } from './numeros';
import { CORRIDA_MINIMA_KM, DIA_A_DIA, ETAPAS, CAMINHADA } from './parametros';
import { leveDoLongao, partidaReal, pontoDePartida, semanasPorEtapa } from './partida';
import { riscoDePrazo, riscosDoPlano } from './riscos';
import { conteudoDaCorrida, detalharSemana, ehQualidade, type Qualidade } from './semana';
import {
  acompanhaASemana,
  ativo,
  distanciaQueLimita,
  ehDeCorrida,
  iguais,
  indiceDaSemana,
  mudarTreino,
  podeMudar,
  semTeto,
  treinosDoPlano,
} from './treinos';
import type {
  DataISO,
  MedidaDaSemana,
  MotivoDoAjuste,
  Plano,
  Respostas,
  Semana,
  SemanaEmCurso,
  Treino,
} from './tipos';

/** 0: sem pausa. 1: sem qualidade. 2: longão menor também. 3: recomeçar. */
export type Faixa = 0 | 1 | 2 | 3;

export interface Pausa {
  readonly faixa: Faixa;
  readonly dias: number;
  /** Dia em que a pausa entrou na faixa que vale para a semana. */
  readonly referencia: DataISO | null;
}

export function faixaDaPausa(dias: number): Faixa {
  const { semQualidade, longaoMenor, recomecar } = DIA_A_DIA.volta;
  if (dias >= recomecar) return 3;
  if (dias >= longaoMenor) return 2;
  return dias >= semQualidade ? 1 : 0;
}

/**
 * Dias desde a última corrida feita antes de `dia`, ou desde o início do plano (P-03). `incluir`
 * conta também a corrida do próprio dia.
 */
export function diasSemCorrer(
  treinos: readonly Treino[],
  inicio: DataISO,
  dia: DataISO,
  incluir: boolean,
): number {
  const ultima = treinos.reduce(
    (maior, { data, tipo, situacao }) =>
      situacao === 'feito' &&
      ehDeCorrida({ tipo }) &&
      (incluir ? data <= dia : data < dia) &&
      data > maior
        ? data
        : maior,
    inicio,
  );
  return diasEntre(ultima, dia);
}

/**
 * A faixa vale a semana toda: correr hoje não devolve o treino forte de quinta. Responder "fiz" a
 * um dia anterior à pausa refaz a conta.
 */
export function medirPausa(
  treinos: readonly Treino[],
  inicio: DataISO,
  hoje: DataISO,
  referencia: DataISO | null,
): Pausa {
  const agora = diasSemCorrer(treinos, inicio, hoje, true);
  const antes = referencia ? diasSemCorrer(treinos, inicio, referencia, false) : 0;
  const [faixa, faixaDeAntes] = [faixaDaPausa(agora), faixaDaPausa(antes)];
  if (faixa > faixaDeAntes) return { faixa, dias: agora, referencia: hoje };
  return { faixa: faixaDeAntes, dias: antes, referencia };
}

function contaComoFeita({ data, situacao }: Treino, virada: DataISO): boolean {
  if (situacao === 'feito') return true;
  return situacao === 'previsto' && diasEntre(data, virada) <= DIA_A_DIA.pendenteRecente;
}

export interface MaiorCorrida {
  /** A que a pessoa correu. É a que os textos citam. */
  readonly feitaKm: number;
  /** Com a leve da volta contada sem o teto. É a que as regras usam (RN-122). */
  readonly queLimitaKm: number;
}

/** RN-39: a maior corrida das 4 semanas antes de `dia`. A do objetivo é exceção, e não base (RN-15). */
export function maiorCorrida(
  treinos: readonly Treino[],
  respostas: Respostas | null,
  dia: DataISO,
  { comPendentes }: { comPendentes: boolean },
): MaiorCorrida {
  const janela = DIA_A_DIA.janelaDaMaiorCorrida;
  let [feitaKm, queLimitaKm] = [0, 0];
  for (const treino of treinos) {
    const dias = diasEntre(treino.data, dia);
    if (dias <= 0 || dias > janela || !ehDeCorrida(treino)) continue;
    if (treino.tipo === 'objetivo') continue;
    if (comPendentes ? !contaComoFeita(treino, dia) : treino.situacao !== 'feito') continue;
    const daEtapa = treino.etapa === null ? null : corridaSeguidaDaEtapaKm(treino.etapa);
    feitaKm = Math.max(feitaKm, daEtapa ?? treino.distanciaKm!);
    queLimitaKm = Math.max(queLimitaKm, daEtapa ?? distanciaQueLimita(treino));
  }
  if (respostas && diasEntre(respostas.inicio, dia) < janela) {
    const partida = pontoDePartida(respostas);
    feitaKm = Math.max(feitaKm, partidaReal(respostas));
    if (partida.etapa === null) queLimitaKm = Math.max(queLimitaKm, partida.longaoKm);
  }
  return { feitaKm, queLimitaKm };
}

// --- Etapas da corrida e caminhada ---------------------------------------------------------------

function feitasNaSemana(
  semana: Semana,
  virada: DataISO,
  comPendentes: boolean,
): { feitas: number; total: number } {
  const corridas = (semana.treinos ?? []).filter(
    (treino) => ehDeCorrida(treino) && treino.passouPara === null,
  );
  return {
    feitas: corridas.filter((treino) =>
      comPendentes ? contaComoFeita(treino, virada) : treino.situacao === 'feito',
    ).length,
    total: semana.treinos ? corridas.length : semana.corridas,
  };
}

function semanasCumpridas(
  semanas: readonly Semana[],
  virada: DataISO,
  comPendentes: boolean,
): Map<number, number> {
  const cumpridas = new Map<number, number>();
  for (const semana of semanas) {
    if (semana.etapa === null || semana.tipo !== 'carga') continue;
    const { feitas, total } = feitasNaSemana(semana, virada, comPendentes);
    if (total > 0 && feitas / total >= DIA_A_DIA.fracaoParaPassarDeEtapa) {
      cumpridas.set(semana.etapa, (cumpridas.get(semana.etapa) ?? 0) + 1);
    }
  }
  return cumpridas;
}

/**
 * A etapa em que a pessoa está, pelo que ela cumpriu. Depois da última, `ETAPAS.length + 1`. Nula
 * em quem não passa por etapas.
 */
export function etapaAtual(
  { respostas, semanas }: Pick<Plano, 'respostas' | 'semanas'>,
  virada: DataISO,
  { comPendentes }: { comPendentes: boolean },
): number | null {
  const { etapa } = pontoDePartida(respostas);
  if (etapa === null) return null;
  const cumpridas = semanasCumpridas(
    semanas.filter(({ fim }) => fim < virada),
    virada,
    comPendentes,
  );
  if (cumpridas.size === 0) return etapa;
  const ultima = Math.max(...cumpridas.keys());
  const completa = cumpridas.get(ultima)! >= semanasPorEtapa(respostas.corridasPorSemana);
  return completa ? ultima + 1 : ultima;
}

// --- Mudar as distâncias sem mudar os dias -------------------------------------------------------

/** Até onde cada treino da semana em curso pode ir. Só reduz. */
interface Limites {
  readonly longaoKm: number;
  readonly leveKm: number;
  /** O mesmo para a distância que a leve teria sem o teto da volta (RN-122). */
  readonly leveSemTetoKm: number;
  readonly semQualidade: boolean;
  /** Depois de 28 dias parada, tudo vira leve (RN-40). */
  readonly soLeves: boolean;
}

function aliviarTreino(
  treino: Treino,
  semana: Semana,
  respostas: Respostas,
  { longaoKm, leveKm, leveSemTetoKm, semQualidade, soLeves }: Limites,
): Treino {
  if (semana.etapa !== null) {
    const jaCabe = treino.etapa !== null && treino.etapa <= semana.etapa;
    return jaCabe ? treino : mudarTreino(treino, montarCaminhada(semana.etapa));
  }
  const unica = respostas.corridasPorSemana === 1;
  const teto = treino.tipo === 'longao' || (unica && !soLeves) ? longaoKm : leveKm;
  const distanciaKm = Math.min(treino.distanciaKm!, teto);
  const tipo =
    soLeves || (semQualidade && ehQualidade(treino.tipo)) ? 'leve' : (treino.tipo as Qualidade);
  const comFinal = acabaModerado(treino);
  const semTetoKm = treino.distanciaSemTetoKm && Math.min(treino.distanciaSemTetoKm, leveSemTetoKm);
  if (
    semTetoKm === treino.distanciaSemTetoKm &&
    distanciaKm === treino.distanciaKm &&
    tipo === treino.tipo &&
    !(semQualidade && comFinal)
  ) {
    return treino;
  }
  const corrida: PedidoDeCorrida = {
    tipo,
    distanciaKm,
    volumeKm: semana.volumeKm,
    finalModerado: comFinal && !semQualidade,
    polimento: semana.tipo === 'polimento',
  };
  return mudarTreino(treino, {
    ...montarCorrida(corrida, respostas),
    ...semTeto(semTetoKm, distanciaKm),
  });
}

function aliviarSemana(
  semana: Semana,
  respostas: Respostas,
  hoje: DataISO,
  limites: Limites,
): Semana {
  return {
    ...semana,
    treinos: semana.treinos!.map((treino) =>
      ehDeCorrida(treino) && acompanhaASemana(treino, hoje)
        ? aliviarTreino(treino, semana, respostas, limites)
        : treino,
    ),
  };
}

function veioDeOutraSemana({ antes, data }: Treino): boolean {
  return antes !== null && segundaDe(antes.data) !== segundaDe(data);
}

/** A estrutura mudou numa semana que a pessoa já tinha arrumado: ficam os dias, mudam as medidas. */
function vestirSemana(
  semana: Semana,
  semanas: readonly Semana[],
  respostas: Respostas,
  hoje: DataISO,
): Semana {
  const mudaveis = semana.treinos!.filter(
    (treino) => ehDeCorrida(treino) && acompanhaASemana(treino, hoje),
  );
  const vestir = (treino: Treino): Treino => {
    if (!mudaveis.includes(treino)) return treino;
    if (semana.etapa !== null) return mudarTreino(treino, montarCaminhada(semana.etapa));
    const viraLongao =
      treino.etapa !== null &&
      treino === mudaveis.at(-1) &&
      semana.longaoKm !== null &&
      respostas.corridasPorSemana > 1;
    const ehLongao = treino.tipo === 'longao' || viraLongao;
    // Longão que veio de outra semana mantém a distância dele, até a do longão desta.
    if (ehLongao && semana.longaoKm === null) return treino;
    if (ehLongao && veioDeOutraSemana(treino)) {
      return treino.distanciaKm! <= semana.longaoKm!
        ? treino
        : mudarTreino(
            treino,
            montarCorrida(
              { tipo: 'longao', distanciaKm: semana.longaoKm!, volumeKm: semana.volumeKm },
              respostas,
            ),
          );
    }
    const tipo = semana.retomada
      ? 'leve'
      : ehLongao
        ? 'longao'
        : ehQualidade(treino.tipo)
          ? treino.tipo
          : 'leve';
    return mudarTreino(
      treino,
      conteudoDaCorrida({ tipo, data: treino.data }, semana, semanas, respostas),
    );
  };
  return { ...semana, treinos: semana.treinos!.map(vestir) };
}

/** Um treino desta semana pode ter ido para a outra e levado o id. */
function semRepetirId(semana: Semana, semanas: readonly Semana[], indice: number): Semana {
  const usados = new Set(
    semanas.flatMap(({ treinos }, i) => (i === indice ? [] : (treinos ?? []).map(({ id }) => id))),
  );
  const treinos = semana.treinos!.map((treino) => {
    let { id } = treino;
    while (usados.has(id)) id += 'n';
    usados.add(id);
    return id === treino.id ? treino : { ...treino, id };
  });
  return { ...semana, treinos };
}

function mesmaEstrutura(a: Semana, b: Semana): boolean {
  const essencia = (semana: Semana) => ({
    ...semana,
    treinos: null,
    detalhadaEm: null,
    replanejada: false,
    maisLeve: false,
    limiteRecusadoKm: null,
  });
  return iguais(essencia(a), essencia(b));
}

/**
 * Detalha a semana em curso e a seguinte (RN-30). Semana que a pessoa replanejou mantém os dias
 * dela e recebe só as distâncias novas.
 */
export function garantirDetalhe(
  plano: Plano,
  hoje: DataISO,
  anteriores: readonly Semana[] = plano.semanas,
): Plano {
  const indice = Math.max(0, indiceDaSemana(plano, hoje));
  const semanas = [...plano.semanas];
  for (let i = indice; i <= indice + 1 && i < semanas.length; i++) {
    const semana = semanas[i]!;
    if (semana.treinos !== null) continue;
    const antiga = anteriores[i];
    if (antiga?.treinos && mesmaEstrutura(antiga, semana)) {
      semanas[i] = antiga;
      continue;
    }
    const mantemDias =
      antiga?.treinos != null &&
      antiga.replanejada &&
      (antiga.tipo === 'objetivo') === (semana.tipo === 'objetivo') &&
      antiga.fim === semana.fim;
    semanas[i] = mantemDias
      ? vestirSemana(
          { ...semana, treinos: antiga.treinos, replanejada: true },
          semanas,
          plano.respostas,
          hoje,
        )
      : detalharSemana(
          semana,
          semanas,
          plano.respostas,
          plano.id,
          semana.inicio < hoje ? hoje : undefined,
        );
    // Refeita, continua contando de quando ganhou treinos pela primeira vez.
    const detalhadaEm =
      antiga?.detalhadaEm ?? (antiga?.treinos == null && semana.inicio < hoje ? hoje : undefined);
    semanas[i] = {
      ...semRepetirId(semanas[i]!, semanas, i),
      ...(detalhadaEm === undefined ? {} : { detalhadaEm }),
    };
  }
  return { ...plano, semanas };
}

// --- O ajuste ------------------------------------------------------------------------------------

export interface AjusteDaSemana {
  readonly plano: Plano;
  readonly motivos: readonly MotivoDoAjuste[];
  readonly faixa: Faixa;
  /** Longão novo, ou nulo quando ele não mudou. */
  readonly longaoKm: number | null;
  /** Etapa nova, ou nula quando ela não mudou. */
  readonly etapa: number | null;
}

function comMedidas(
  semana: Semana,
  medidas: Partial<Pick<Semana, 'etapa' | 'longaoKm' | 'leveKm' | 'leveSemTetoKm' | 'tipo'>>,
  respostas: Respostas,
): Semana {
  const nova = montarSemana(semana, { ...semana, ...medidas }, respostas);
  // A leve sem o teto da volta não vale para outra leve.
  const { leveSemTetoKm: deAntes, ...outras } = semana;
  const daMesma = nova.leveKm === semana.leveKm ? deAntes : undefined;
  const semTetoKm = medidas.leveSemTetoKm ?? daMesma ?? nova.leveKm;
  return {
    ...outras,
    ...(semTetoKm > nova.leveKm ? { leveSemTetoKm: semTetoKm } : {}),
    tipo: nova.tipo,
    etapa: nova.etapa,
    longaoKm: nova.longaoKm,
    leveKm: nova.leveKm,
    volumeKm: nova.volumeKm,
  };
}

/**
 * Os longões desta semana que ainda não aconteceram, inclusive o que veio de outra (RN-39). Com 1
 * corrida por semana, ela faz o papel do longão.
 */
function longoesPorVir({ treinos }: Semana, respostas: Respostas, hoje: DataISO): Treino[] {
  const unica = respostas.corridasPorSemana === 1;
  return (treinos ?? []).filter(
    (treino) =>
      podeMudar(treino, hoje) && (treino.tipo === 'longao' || (unica && treino.tipo === 'leve')),
  );
}

export interface Medicao {
  readonly plano: Plano;
  readonly medida: MedidaDaSemana;
  readonly emCurso: SemanaEmCurso;
  readonly pausa: Pausa;
  readonly hoje: DataISO;
}

/** Junta tudo o que a conta da semana usa. `treinos` inclui os dos trechos anteriores. */
export function medirSemana(
  plano: Plano,
  treinos: readonly Treino[],
  { virada }: SemanaEmCurso,
  { faixa, referencia }: Pausa,
): MedidaDaSemana {
  const { respostas } = plano;
  const { feitaKm, queLimitaKm } = maiorCorrida(treinos, respostas, virada, { comPendentes: true });
  return {
    faixa,
    maiorCorridaKm: feitaKm,
    ...(queLimitaKm > feitaKm ? { maiorSemTetoKm: queLimitaKm } : {}),
    maiorAntesDaPausaKm:
      faixa === 2
        ? maiorCorrida(treinos, respostas, referencia!, { comPendentes: false }).queLimitaKm
        : null,
    // Duas semanas sem nenhuma corrida marcada: pendente deixa de valer como feito (P-03).
    etapa: etapaAtual(plano, virada, { comPendentes: faixa < 2 }),
  };
}

const SEM_LIMITES: Limites = {
  longaoKm: Infinity,
  leveKm: Infinity,
  leveSemTetoKm: Infinity,
  semQualidade: false,
  soLeves: false,
};

/** Já passou das etapas de verdade, e não só no papel. */
export function jaCorreSeguido(plano: Plano, virada: DataISO): boolean {
  return treinosDoPlano(plano).some(
    (treino) =>
      treino.data < virada &&
      ehDeCorrida(treino) &&
      treino.etapa === null &&
      contaComoFeita(treino, virada),
  );
}

/** O que a conta da semana muda, antes de vestir os treinos. */
interface Efeito {
  readonly nova: Semana;
  readonly limites: Limites;
  /** De onde as semanas seguintes continuam. Nulo quando elas não mudam. */
  readonly ponto: Ponto | null;
  readonly motivos: readonly MotivoDoAjuste[];
  readonly longaoKm: number | null;
  readonly etapa: number | null;
  /** O maior longão que a pessoa já faz, para o RK-1. */
  readonly alcancadoKm: number;
}

/** Corrida e caminhada: repete, volta uma etapa ou recomeça. */
function ajustarEtapa({ plano, medida, emCurso, pausa }: Medicao, indice: number): Efeito | null {
  const { respostas, semanas } = plano;
  const semana = semanas[indice]!;
  const prevista = semana.etapa ?? ETAPAS.length + 1;
  const cumprida = medida.etapa;
  if (cumprida === null || (semana.etapa === null && jaCorreSeguido(plano, emCurso.virada))) {
    return null;
  }
  const anterior = semanas[indice - 1];
  const alvo = Math.min(prevista, cumprida);
  const etapa =
    pausa.faixa === 3
      ? Math.min(CAMINHADA.etapaDoIniciante, alvo)
      : pausa.faixa === 2
        ? Math.max(1, alvo - 1)
        : alvo;
  if (etapa > ETAPAS.length || etapa === prevista) return null;

  const retomada = pausa.faixa === 3;
  const nova = {
    ...comMedidas(
      semana,
      {
        etapa,
        longaoKm: null,
        leveKm: distanciaDaEtapaKm(etapa),
        tipo: semana.tipo === 'descarga' ? 'carga' : semana.tipo,
      },
      respostas,
    ),
    retomada,
  };
  const nestaEtapa = semanas.filter(
    (s, i) => i < indice && s.tipo === 'carga' && s.etapa === etapa,
  ).length;
  // A de recuperação não conta como carga: a etapa dela ainda está por cumprir (RN-41).
  const esta = semana.tipo === 'recuperacao' ? 0 : 1;
  const seguintes = etapasDepoisDe(etapa, nestaEtapa + esta, respostas.corridasPorSemana);
  const ponto: Ponto = {
    etapas: retomada ? [etapa, ...seguintes] : seguintes,
    longaoKm: CAMINHADA.longaoDepoisKm,
    leveKm: null,
    leveComTetoKm: null,
    cargasSeguidas: 0,
    comecaNele: true,
  };
  const motivo: MotivoDoAjuste =
    pausa.faixa === 3
      ? { tipo: 'paradaLonga', dias: pausa.dias }
      : pausa.faixa === 2
        ? { tipo: 'voltaAosPoucos', dias: pausa.dias, longaoKm: null, etapa }
        : {
            tipo: 'etapaRepetida',
            ...(anterior
              ? feitasNaSemana(anterior, emCurso.virada, true)
              : { feitas: 0, total: semana.corridas }),
          };
  return {
    nova,
    limites: SEM_LIMITES,
    ponto,
    motivos: [motivo],
    longaoKm: null,
    etapa,
    alcancadoKm: 0,
  };
}

/** Até onde um longão pode ir na semana em que a pessoa volta de 14 a 27 dias parada (RN-40). */
export function limiteDaVolta({ maiorAntesDaPausaKm }: MedidaDaSemana): number {
  return maiorAntesDaPausaKm === null
    ? Infinity
    : Math.max(CORRIDA_MINIMA_KM, kmParaBaixo(maiorAntesDaPausaKm * DIA_A_DIA.longaoDaVolta));
}

/** A maior que conta nas regras. */
function maiorQueLimita({ maiorCorridaKm, maiorSemTetoKm }: MedidaDaSemana): number {
  return maiorSemTetoKm ?? maiorCorridaKm;
}

function umPassoAcima(corridaKm: number): number {
  return Math.max(CORRIDA_MINIMA_KM, passoMaximo(corridaKm));
}

/** RN-39: até 10% ou 0,5 km acima da maior feita. A primeira semana do plano ainda não virou. */
function limiteDaVirada(medida: MedidaDaSemana, indice: number): number {
  return indice > 0 ? umPassoAcima(maiorQueLimita(medida)) : Infinity;
}

function limiteDoLongao(medida: MedidaDaSemana, indice: number): number {
  return Math.min(limiteDaVirada(medida, indice), limiteDaVolta(medida));
}

/** Corrida contínua: longões no limite do que foi feito, sem qualidade depois de uma pausa. */
function ajustarLongao({ plano, medida, pausa, hoje }: Medicao, indice: number): Efeito | null {
  const { respostas, semanas } = plano;
  const semana = semanas[indice]!;
  const { maiorCorridaKm } = medida;
  const retomada = pausa.faixa === 3;

  const daVirada = limiteDaVirada(medida, indice);
  const daVolta = limiteDaVolta(medida);
  const limite = retomada ? DIA_A_DIA.leveDaRetomadaKm : limiteDoLongao(medida, indice);
  const acima = longoesPorVir(semana, respostas, hoje).filter(
    ({ distanciaKm }) => distanciaKm! > limite,
  );
  const baixa = acima.length > 0;
  if (!baixa && pausa.faixa === 0) return null;
  // Pode ter passado do limite só um longão que veio de outra semana.
  const longaoKm =
    baixa && semana.longaoKm !== null ? Math.min(semana.longaoKm, limite) : semana.longaoKm;
  const alcanca = (km: number) =>
    retomada
      ? DIA_A_DIA.leveDaRetomadaKm
      : baixa
        ? Math.min(km, leveDoLongao(limite, respostas.nivel, null))
        : km;
  const leveKm = alcanca(semana.leveKm);
  const leveSemTetoKm = alcanca(semana.leveSemTetoKm ?? semana.leveKm);

  const nova = { ...comMedidas(semana, { longaoKm, leveKm, leveSemTetoKm }, respostas), retomada };
  const motivos: MotivoDoAjuste[] = [];
  if (retomada) motivos.push({ tipo: 'paradaLonga', dias: pausa.dias });
  else if (pausa.faixa > 0) {
    const pelaVolta = baixa && daVolta <= daVirada;
    motivos.push({
      tipo: 'voltaAosPoucos',
      dias: pausa.dias,
      longaoKm: pelaVolta ? limite : null,
      etapa: null,
    });
  }
  if (!retomada && daVirada < daVolta) {
    const pelaLeveSemTeto = umPassoAcima(maiorCorridaKm) < limite;
    motivos.push(
      ...acima.map(({ data, distanciaKm }) => ({
        tipo: 'longaoMenor' as const,
        data,
        deKm: distanciaKm!,
        paraKm: limite,
        maiorCorridaKm,
        ...(pelaLeveSemTeto ? { pelaLeveSemTeto } : {}),
      })),
    );
  }
  const daqui = pontoDepoisDe(semanas.slice(0, indice + 1), respostas);
  const ponto: Ponto = {
    etapas: [],
    longaoKm: baixa ? limite : (longaoKm ?? daqui.longaoKm),
    leveKm: leveSemTetoKm,
    leveComTetoKm: leveKm,
    cargasSeguidas: retomada ? 0 : daqui.cargasSeguidas,
    // Sem data, o longão novo se repete antes de subir (RN-29).
    comecaNele: respostas.dataDoObjetivo === null,
  };
  return {
    nova,
    limites: {
      longaoKm: baixa ? limite : Infinity,
      leveKm: baixa || retomada ? leveKm : Infinity,
      leveSemTetoKm: baixa || retomada ? leveSemTetoKm : Infinity,
      semQualidade: pausa.faixa > 0,
      soLeves: retomada,
    },
    ponto: baixa || retomada ? ponto : null,
    motivos,
    longaoKm: baixa ? limite : null,
    etapa: null,
    alcancadoKm: baixa ? limite : (longaoKm ?? maiorQueLimita(medida)),
  };
}

/** Depois de 28 dias sem correr, a semana só tem leves de 3 km ou a etapa dela (RN-40). */
export function deRetomada(semana: Semana, respostas: Respostas): Semana {
  if (semana.etapa !== null) return { ...semana, retomada: true };
  const leveKm = DIA_A_DIA.leveDaRetomadaKm;
  const longaoKm = semana.longaoKm === null ? null : leveKm;
  return { ...comMedidas(semana, { longaoKm, leveKm }, respostas), retomada: true };
}

/**
 * As semanas depois das mantidas, a partir de um ponto. Depois de uma parada longa, a que vem
 * também é de retomada, até a pessoa mudar o plano (RN-40).
 */
export function continuarDe(
  mantidas: readonly Semana[],
  ponto: Ponto,
  respostas: Respostas,
  hoje: DataISO,
): Semana[] {
  const ultima = mantidas.at(-1)!;
  const seguintes = reestruturar(mantidas, respostas, hoje, ponto).slice(mantidas.length);
  const proxima = seguintes[0];
  if (!ultima.retomada || !proxima) return seguintes;
  if (proxima.etapa !== null || proxima.tipo === 'objetivo') {
    return [deRetomada(proxima, respostas), ...seguintes.slice(1)];
  }
  const leve = DIA_A_DIA.leveDaRetomadaKm;
  const retomada = deRetomada({ ...proxima, tipo: 'carga' }, respostas);
  const daRetomada = {
    ...ponto,
    longaoKm: leve,
    leveKm: leve,
    leveComTetoKm: leve,
    cargasSeguidas: 1,
  };
  return [
    retomada,
    ...reestruturar([...mantidas, retomada], respostas, hoje, daRetomada).slice(
      mantidas.length + 1,
    ),
  ];
}

/** As semanas depois da que baixou: carga recalculada, ou polimento sem passar do limite. */
function semanasSeguintes(
  mantidas: readonly Semana[],
  antigas: readonly Semana[],
  ponto: Ponto,
  respostas: Respostas,
  hoje: DataISO,
): Semana[] {
  const ultima = mantidas.at(-1)!;
  if (ultima.tipo === 'polimento' && ultima.etapa === null) {
    return antigas.slice(mantidas.length).map((semana) => ({
      ...comMedidas(
        semana,
        {
          longaoKm: semana.longaoKm === null ? null : Math.min(semana.longaoKm, ponto.longaoKm),
          leveKm: Math.min(semana.leveKm, ponto.leveKm ?? semana.leveKm),
        },
        respostas,
      ),
      treinos: null,
    }));
  }
  return continuarDe(mantidas, ponto, respostas, hoje);
}

/** A semana com o efeito, e as seguintes refeitas quando ele muda de onde o plano continua. */
function comEfeito({ plano, hoje }: Medicao, indice: number, efeito: Efeito): Semana[] {
  const { respostas, semanas } = plano;
  const vestida = aliviarSemana(efeito.nova, respostas, hoje, efeito.limites);
  const base = [...semanas.slice(0, indice), vestida];
  return efeito.ponto
    ? [...base, ...semanasSeguintes(base, semanas, efeito.ponto, respostas, hoje)]
    : [...base, ...semanas.slice(indice + 1)];
}

/** RN-39 e RN-40 sobre a semana de hoje. Nulo quando nada muda. */
export function calcularAjuste(medicao: Medicao): AjusteDaSemana | null {
  const { plano, pausa, hoje } = medicao;
  const { respostas, semanas } = plano;
  const indice = indiceDaSemana(plano, hoje);
  if (indice < 0) return null;
  const efeito =
    ajustarEtapa(medicao, indice) ??
    (semanas[indice]!.etapa === null ? ajustarLongao(medicao, indice) : null);
  if (!efeito) return null;

  const { nova, ponto } = efeito;
  const novas = comEfeito(medicao, indice, efeito);
  const treinosMudaram = novas[indice]!.treinos!.some(
    (treino, i) => ativo(treino) && treino !== nova.treinos![i],
  );
  if (!treinosMudaram && ponto === null) return null;

  const prazo = ponto
    ? riscoDePrazo(novas.slice(indice), respostas, efeito.alcancadoKm, novas.length)
    : null;
  const riscos = ponto ? riscosDoPlano(respostas, prazo) : plano.riscos;
  const ficouCurto = prazo !== null && !plano.riscos.some(({ codigo }) => codigo === 'RK-1');
  return {
    plano: { ...plano, semanas: novas, riscos },
    motivos: [
      ...efeito.motivos,
      ...(ficouCurto ? ([{ tipo: 'prazoCurto', data: respostas.dataDoObjetivo! }] as const) : []),
    ],
    faixa: pausa.faixa,
    longaoKm: efeito.longaoKm,
    etapa: efeito.etapa,
  };
}

/**
 * As semanas de um plano que uma mudança refez a partir de hoje, sem passar do que a pausa e as
 * corridas feitas permitem: nenhuma mudança devolve o que elas tiraram (RN-39 e RN-40).
 */
export function semanasDentroDosLimites(medicao: Medicao): readonly Semana[] {
  const { plano, hoje } = medicao;
  const indice = indiceDaSemana(plano, hoje);
  if (plano.semanas[indice]!.etapa !== null) return plano.semanas;
  const efeito = ajustarLongao(medicao, indice);
  return efeito ? comEfeito(medicao, indice, efeito) : plano.semanas;
}

/**
 * Um treino que volta para a semana de hoje depois de a conta dela ter sido feita: quem estava fora
 * não foi ajustado com os outros (RN-39 e RN-40).
 */
export function treinoDentroDosLimites(
  treino: Treino,
  { plano, medida, pausa, hoje }: Medicao,
): Treino {
  const indice = indiceDaSemana(plano, hoje);
  const semana = plano.semanas[indice]!;
  if (indiceDaSemana(plano, treino.data) !== indice || !ehDeCorrida(treino)) return treino;
  const soLeves = pausa.faixa === 3;
  return aliviarTreino(treino, semana, plano.respostas, {
    longaoKm: soLeves ? DIA_A_DIA.leveDaRetomadaKm : limiteDoLongao(medida, indice),
    leveKm: soLeves ? DIA_A_DIA.leveDaRetomadaKm : Infinity,
    leveSemTetoKm: soLeves ? DIA_A_DIA.leveDaRetomadaKm : Infinity,
    semQualidade: pausa.faixa > 0,
    soLeves,
  });
}

/** Corrida e caminhada: a semana refeita não passa da etapa em que ela estava. */
export function naEtapa(semana: Semana, etapa: number | null, respostas: Respostas): Semana {
  if (etapa === null || (semana.etapa !== null && semana.etapa <= etapa)) return semana;
  return comMedidas(
    semana,
    { etapa, longaoKm: null, leveKm: distanciaDaEtapaKm(etapa) },
    respostas,
  );
}

export function novaSemanaEmCurso(hoje: DataISO): SemanaEmCurso {
  return { segunda: segundaDe(hoje), virada: hoje, volta: null, medida: null, recusado: null };
}

/** A medida da semana com o estado de agora, para uma mudança respeitar a pausa (RN-40). */
export function medirHoje(
  plano: Plano,
  treinos: readonly Treino[],
  guardada: SemanaEmCurso | null,
  hoje: DataISO,
): Medicao {
  const deHoje = guardada?.segunda === segundaDe(hoje) ? guardada : novaSemanaEmCurso(hoje);
  const pausa = medirPausa(treinos, plano.respostas.inicio, hoje, deHoje.volta);
  return {
    plano,
    medida: medirSemana(plano, treinos, deHoje, pausa),
    emCurso: deHoje,
    pausa,
    hoje,
  };
}
