// Ler é validar (ADR 0245): todo dado que vem do disco ou de um provedor passa por aqui. Só os
// campos conhecidos são copiados, e nenhum erro carrega o valor lido (requisitos 2 e 7 de
// Segurança).
import { comentarioLimpo, registrosEmUso } from './comentarios';
import { dataValida } from './datas';
import { ATIVIDADES, GRUPOS, LIMITES, NIVEIS } from './parametros';
import { lembrandoOObjetivo } from './recuperacao';
import type {
  Ajuste,
  AtividadesPorSemana,
  Bloco,
  DataISO,
  Descricao,
  DiaMudado,
  Estado,
  FaixaDePace,
  GrupoMuscular,
  Historico,
  MedidaDaSemana,
  MedidaDoPlano,
  ObjetivoFeito,
  MotivoDoAjuste,
  Mudanca,
  Plano,
  PontoDeRetorno,
  PropostaDePlano,
  Rascunho,
  Recuperacao,
  RegistroGuardado,
  Respostas,
  RespostasParciais,
  Resultado,
  ResumoDoTreino,
  Risco,
  Semana,
  SemanaEmCurso,
  TempoRecente,
  TipoDeAtividade,
  TipoDeTreino,
  Treino,
  TreinoNoDia,
  Zona,
} from './tipos';

/** Só circula dentro deste arquivo: quem chama recebe nulo ou um código. */
class ForaDoFormato extends Error {}

type Leitor<T> = (valor: unknown) => T;
type Campos<T> = { [C in keyof T]-?: Leitor<T[C]> };

const TAMANHO_DO_TEXTO = 200;
const TAMANHO_DA_LISTA = 5000;

function recusar(): never {
  throw new ForaDoFormato();
}

const texto: Leitor<string> = (valor) =>
  typeof valor === 'string' && valor.length <= TAMANHO_DO_TEXTO ? valor : recusar();

const booleano: Leitor<boolean> = (valor) => (typeof valor === 'boolean' ? valor : recusar());

const data: Leitor<DataISO> = (valor) => (dataValida(valor) ? valor : recusar());

const instante: Leitor<string> = (valor) =>
  typeof valor === 'string' && valor.length <= 40 && !Number.isNaN(Date.parse(valor))
    ? valor
    : recusar();

function numero(min: number, max: number, inteiro = false): Leitor<number> {
  return (valor) =>
    typeof valor === 'number' &&
    Number.isFinite(valor) &&
    valor >= min &&
    valor <= max &&
    (!inteiro || Number.isInteger(valor))
      ? valor
      : recusar();
}

const inteiro = (min: number, max: number) => numero(min, max, true);
const revisao = inteiro(0, Number.MAX_SAFE_INTEGER);

function umDe<const T extends string | number>(...opcoes: readonly T[]): Leitor<T> {
  return (valor) => opcoes.find((opcao) => opcao === valor) ?? recusar();
}

function nulo<T>(leitor: Leitor<T>): Leitor<T | null> {
  return (valor) => (valor === null ? null : leitor(valor));
}

function lista<T>(leitor: Leitor<T>): Leitor<T[]> {
  return (valor) =>
    Array.isArray(valor) && valor.length <= TAMANHO_DA_LISTA ? valor.map(leitor) : recusar();
}

function registro(valor: unknown): Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor)
    ? (valor as Record<string, unknown>)
    : recusar();
}

function campo(origem: Record<string, unknown>, nome: string): unknown {
  return Object.hasOwn(origem, nome) ? origem[nome] : undefined;
}

function objeto<T>(campos: Campos<T>): Leitor<T> {
  const nomes = Object.keys(campos) as (keyof T & string)[];
  return (valor) => {
    const origem = registro(valor);
    return Object.fromEntries(nomes.map((nome) => [nome, campos[nome](campo(origem, nome))])) as T;
  };
}

/** Campo ausente continua ausente. */
function parcial<T>(campos: Campos<T>): Leitor<T> {
  const nomes = Object.keys(campos) as (keyof T & string)[];
  return (valor) => {
    const origem = registro(valor);
    return Object.fromEntries(
      nomes
        .filter((nome) => campo(origem, nome) !== undefined)
        .map((nome) => [nome, (campos[nome] as Leitor<unknown>)(origem[nome])]),
    ) as T;
  };
}

/** Campo que a versão 1 ganhou depois: quem gravou antes não o tem. */
function novo<T>(leitor: Leitor<T>, padrao: T): Leitor<T> {
  return (valor) => (valor === undefined ? padrao : leitor(valor));
}

/** Junta campos obrigatórios e opcionais do mesmo objeto. */
function comOpcionais<T, O>(obrigatorios: Leitor<T>, opcionais: Leitor<O>): Leitor<T & O> {
  return (valor) => ({ ...obrigatorios(valor), ...opcionais(valor) });
}

/** Escolhe o leitor pelo campo que distingue os tipos. */
function variante<C extends string, T extends Record<C, string>>(
  chave: C,
  leitores: { [V in T[C]]: Leitor<Extract<T, Record<C, V>>> },
): Leitor<T> {
  return (valor) => {
    const qual = campo(registro(valor), chave);
    if (typeof qual !== 'string' || !Object.hasOwn(leitores, qual)) recusar();
    return leitores[qual as T[C]](valor) as T;
  };
}

// --- Respostas -----------------------------------------------------------------------------------

const km = numero(0, 1000);
const segundos = inteiro(1, 1_000_000);
const nivel = umDe(...NIVEIS);
const objetivo = umDe('completar', 'melhorarTempo', 'semObjetivo');
const atividade = umDe(...ATIVIDADES);
const corridas = inteiro(LIMITES.corridasPorSemana.min, LIMITES.corridasPorSemana.max);
const idade = inteiro(LIMITES.idade.min, LIMITES.idade.max);
const distancia = numero(LIMITES.distanciaKm.min, LIMITES.distanciaKm.max);
const maisLonga = numero(LIMITES.corridaMaisLongaKm.min, LIMITES.corridaMaisLongaKm.max);
const vezes = inteiro(LIMITES.vezesPorAtividade.min, LIMITES.vezesPorAtividade.max);

const atividades: Leitor<AtividadesPorSemana> = parcial<AtividadesPorSemana>(
  Object.fromEntries(ATIVIDADES.map((tipo) => [tipo, vezes])) as Record<
    TipoDeAtividade,
    Leitor<number>
  >,
);

const tempoRecente = objeto<TempoRecente>({
  distanciaKm: numero(LIMITES.tempoRecenteKm.min, LIMITES.tempoRecenteKm.max),
  segundos,
});

const objetivoFeito = objeto<ObjetivoFeito>({ data, distanciaKm: km });

const historico: Leitor<Historico> = comOpcionais(
  objeto<Pick<Historico, 'maiorCorridaKm' | 'etapa'>>({
    maiorCorridaKm: km,
    etapa: nulo(inteiro(1, 10)),
  }),
  parcial<Omit<Historico, 'maiorCorridaKm' | 'etapa'>>({
    maiorSemTetoKm: km,
    partidaSemTetoKm: km,
    maiorNaVoltaKm: km,
    pausa: objeto<NonNullable<Historico['pausa']>>({
      dias: inteiro(0, 100_000),
      km: nulo(km),
      voltouEtapa: booleano,
    }),
    objetivo: objetivoFeito,
    objetivoLongo: objetivoFeito,
  }),
);

/**
 * Rascunho: só o tipo de cada campo é conferido. Um número fora da faixa é resposta por corrigir,
 * e quem diz isso à pessoa é `validarResposta`.
 */
const digitado = numero(-1e6, 1e6);
const respostasParciais = parcial<RespostasParciais>({
  objetivo,
  distanciaKm: digitado,
  nivel,
  corridaMaisLongaKm: digitado,
  idade: digitado,
  corridasPorSemana: digitado,
  atividades,
  inicio: data,
  dataDoObjetivo: data,
  dataSugerida: booleano,
  tempoRecente: objeto<TempoRecente>({ distanciaKm: digitado, segundos: digitado }),
  metaSegundos: digitado,
  metaSugerida: booleano,
  historico,
});

const respostasDoPlano = objeto<Omit<Respostas, 'tempoInformadoEm'>>({
  objetivo,
  distanciaKm: nulo(distancia),
  nivel,
  corridaMaisLongaKm: nulo(maisLonga),
  idade,
  corridasPorSemana: corridas,
  atividades,
  inicio: data,
  dataDoObjetivo: nulo(data),
  dataSugerida: booleano,
  tempoRecente: nulo(tempoRecente),
  metaSegundos: nulo(segundos),
  metaSugerida: booleano,
  historico: nulo(historico),
});
const respostas: Leitor<Respostas> = comOpcionais(
  respostasDoPlano,
  parcial<Pick<Respostas, 'tempoInformadoEm'>>({ tempoInformadoEm: data }),
);

/** Objetivo com data tem distância e data; sem objetivo, nenhuma das duas. */
const respostasCoerentes: Leitor<Respostas> = (valor) => {
  const lidas = respostas(valor);
  const temObjetivo = lidas.objetivo !== 'semObjetivo';
  const certas =
    (lidas.distanciaKm !== null) === temObjetivo &&
    (lidas.dataDoObjetivo !== null) === temObjetivo &&
    (lidas.nivel === 'naoPraticante' || lidas.corridaMaisLongaKm !== null) &&
    (lidas.dataDoObjetivo === null || lidas.dataDoObjetivo > lidas.inicio);
  return certas ? lidas : recusar();
};

// --- Plano ---------------------------------------------------------------------------------------

const tipoDeTreino: Leitor<TipoDeTreino> = umDe(
  'leve',
  'longao',
  'progressivo',
  'limiar',
  'intervalado',
  'ritmoDoObjetivo',
  'corridaECaminhada',
  'objetivo',
  ...ATIVIDADES,
);
const minutos = numero(0, 10_000);
const situacao = umDe('previsto', 'feito', 'naoFeito');
const etapa = nulo(inteiro(1, 9));

const pace = objeto<FaixaDePace>({ rapido: numero(1, 10_000), lento: numero(1, 10_000) });

const intensidade = umDe('bemLeve', 'leve', 'moderado', 'forte', 'muitoForte');
const numeroDaZona = umDe(1, 2, 3, 4, 5);
const zona = objeto<Zona>({ de: numeroDaZona, ate: numeroDaZona });

const recuperacao = objeto<Recuperacao>({
  tipo: umDe('trote', 'caminhada'),
  vezes: inteiro(1, 100),
  distanciaKm: nulo(km),
  duracaoMin: nulo(minutos),
  intensidade,
  zona: nulo(zona),
  pace: nulo(pace),
});

const bloco = objeto<Bloco>({
  papel: umDe('corrida', 'aquecimento', 'repeticoes', 'desaquecimento', 'caminhada'),
  vezes: inteiro(1, 100),
  distanciaKm: nulo(km),
  duracaoMin: nulo(minutos),
  intensidade,
  zona: nulo(zona),
  pace: nulo(pace),
  recuperacao: nulo(recuperacao),
});

const camposDoResumo: Campos<ResumoDoTreino> = {
  id: texto,
  tipo: tipoDeTreino,
  distanciaKm: nulo(km),
  duracaoMin: nulo(minutos),
};
const resumo = objeto<ResumoDoTreino>(camposDoResumo);

const treinoProposto: Leitor<Treino> = objeto<Omit<Treino, 'distanciaSemTetoKm'>>({
  ...camposDoResumo,
  data,
  etapa,
  blocos: lista(bloco),
  situacao,
  antes: nulo(objeto<ResumoDoTreino & { readonly data: DataISO }>({ ...camposDoResumo, data })),
  passouPara: nulo(data),
});

const treino: Leitor<Treino> = comOpcionais(
  treinoProposto,
  parcial<Pick<Treino, 'distanciaSemTetoKm'>>({ distanciaSemTetoKm: km }),
);

const camposDaSemana: Campos<Omit<Semana, 'detalhadaEm' | 'leveSemTetoKm'>> = {
  numero: inteiro(1, 10_000),
  inicio: data,
  fim: data,
  tipo: umDe('entrada', 'recuperacao', 'carga', 'descarga', 'polimento', 'objetivo'),
  fase: nulo(umDe('base', 'construcao', 'especifica', 'polimento')),
  etapa,
  longaoKm: nulo(km),
  leveKm: km,
  corridas: inteiro(0, 7),
  volumeKm: km,
  treinos: nulo(lista(treino)),
  replanejada: booleano,
  maisLeve: booleano,
  retomada: booleano,
  limiteRecusadoKm: nulo(km),
};
/** O que o app põe sozinho num treino ou numa semana não entra pela proposta. */
const semanaProposta: Leitor<Omit<Semana, 'detalhadaEm'>> = comOpcionais(
  objeto({ ...camposDaSemana, treinos: nulo(lista(treinoProposto)) }),
  parcial<Pick<Semana, 'leveSemTetoKm'>>({ leveSemTetoKm: km }),
);
const semana: Leitor<Semana> = comOpcionais(
  objeto(camposDaSemana),
  parcial<Pick<Semana, 'leveSemTetoKm' | 'detalhadaEm'>>({ leveSemTetoKm: km, detalhadaEm: data }),
);

const risco = variante<'motivo', Risco>('motivo', {
  prazoCurto: objeto({
    codigo: umDe('RK-1'),
    motivo: umDe('prazoCurto'),
    distanciaKm: km,
    semanas: inteiro(0, 10_000),
    data,
  }),
  acimaDoNivel: objeto({
    codigo: umDe('RK-2'),
    motivo: umDe('acimaDoNivel'),
    distanciaKm: km,
  }),
  acimaDaMaratona: objeto({
    codigo: umDe('RK-2'),
    motivo: umDe('acimaDaMaratona'),
    distanciaKm: km,
  }),
  poucasCorridas: objeto({
    codigo: umDe('RK-3'),
    motivo: umDe('poucasCorridas'),
    distanciaKm: km,
    corridas,
  }),
  muitasCorridas: objeto({ codigo: umDe('RK-4'), motivo: umDe('muitasCorridas'), corridas }),
  semDiaLivre: objeto({ codigo: umDe('RK-4'), motivo: umDe('semDiaLivre') }),
  metaAgressiva: objeto({
    codigo: umDe('RK-5'),
    motivo: umDe('metaAgressiva'),
    previstoSegundos: segundos,
    metaSegundos: segundos,
    semanas: inteiro(0, 10_000),
  }),
  pernaNaVesperaDoLongao: objeto({
    codigo: umDe('RK-6'),
    motivo: umDe('pernaNaVesperaDoLongao'),
    atividade,
  }),
  puxadosSeguidos: objeto({
    codigo: umDe('RK-7'),
    motivo: umDe('puxadosSeguidos'),
    dias: (valor) => {
      const [de, ate, ...resto] = lista(data)(valor);
      return de && ate && resto.length === 0 ? ([de, ate] as const) : recusar();
    },
  }),
  pernaNaVespera: objeto({
    codigo: umDe('RK-7'),
    motivo: umDe('pernaNaVespera'),
    data,
    atividade,
    puxado: tipoDeTreino,
  }),
  longaoAcimaDoPasso: objeto({
    codigo: umDe('RK-7'),
    motivo: umDe('longaoAcimaDoPasso'),
    data,
    diferencaKm: km,
  }),
});

const camposDoPlano: Campos<Plano> = {
  id: texto,
  criadoEm: instante,
  respostas: respostasCoerentes,
  semanas: lista(semana),
  riscos: lista(risco),
};
const plano = objeto<Plano>(camposDoPlano);

/** Plano em uso: a primeira semana começa no início e já tem treinos, e nenhum id se repete. */
const planoAtivo: Leitor<Plano> = (valor) => {
  const lido = plano(valor);
  const ids = lido.semanas.flatMap(({ treinos }) => (treinos ?? []).map(({ id }) => id));
  const certo =
    lido.semanas.length > 0 &&
    lido.semanas[0]!.inicio === lido.respostas.inicio &&
    lido.semanas.every(({ numero: n }, i) => n === i + 1) &&
    new Set(ids).size === ids.length;
  return certo ? lido : recusar();
};

// --- Mudanças ------------------------------------------------------------------------------------

const treinoNoDia = objeto<TreinoNoDia>({ ...camposDoResumo, situacao });

const diaMudado = objeto<DiaMudado>({
  data,
  antes: lista(treinoNoDia),
  depois: lista(treinoNoDia),
});

const ajuste = variante<'tipo', Ajuste>('tipo', {
  pernaMudouDeDia: objeto({
    tipo: umDe('pernaMudouDeDia'),
    treino: resumo,
    de: data,
    para: data,
    antesDe: resumo,
  }),
  qualidadeVirouLeve: objeto({
    tipo: umDe('qualidadeVirouLeve'),
    treino: resumo,
    data,
    motivo: umDe('puxadosSeguidos', 'pernaNaVespera'),
  }),
});

type LongaoMenor = Extract<MotivoDoAjuste, { tipo: 'longaoMenor' }>;
const motivo = variante<'tipo', MotivoDoAjuste>('tipo', {
  paradaLonga: objeto({ tipo: umDe('paradaLonga'), dias: inteiro(0, 100_000) }),
  voltaAosPoucos: objeto({
    tipo: umDe('voltaAosPoucos'),
    dias: inteiro(0, 100_000),
    longaoKm: nulo(km),
    etapa: novo(etapa, null),
  }),
  longaoMenor: comOpcionais(
    objeto({ tipo: umDe('longaoMenor'), data, deKm: km, paraKm: km, maiorCorridaKm: km }),
    parcial<Pick<LongaoMenor, 'pelaLeveSemTeto'>>({ pelaLeveSemTeto: booleano }),
  ),
  etapaRepetida: objeto({
    tipo: umDe('etapaRepetida'),
    feitas: inteiro(0, 100),
    total: inteiro(0, 100),
  }),
  prazoCurto: objeto({ tipo: umDe('prazoCurto'), data }),
});

const descricao = variante<'tipo', Descricao>('tipo', {
  mover: objeto({ tipo: umDe('mover'), treino: resumo, de: data, para: data }),
  trocar: objeto({ tipo: umDe('trocar'), treino: resumo, com: resumo, de: data, para: data }),
  tirar: objeto({ tipo: umDe('tirar'), treino: resumo, data }),
  encaixar: objeto({
    tipo: umDe('encaixar'),
    treino: resumo,
    de: data,
    para: data,
    noLugarDe: resumo,
  }),
  semanaMaisLeve: objeto({ tipo: umDe('semanaMaisLeve'), semana: inteiro(1, 10_000) }),
  mudarData: objeto({ tipo: umDe('mudarData'), de: data, para: data }),
  mudarRitmo: objeto({
    tipo: umDe('mudarRitmo'),
    tempo: nulo(objeto({ de: nulo(tempoRecente), para: nulo(tempoRecente) })),
    meta: nulo(objeto({ de: nulo(segundos), para: segundos })),
    data: nulo(objeto({ de: data, para: data })),
  }),
  planoNovo: objeto({
    tipo: umDe('planoNovo'),
    objetivo,
    distanciaKm: nulo(distancia),
    data: nulo(data),
    metaSegundos: nulo(segundos),
  }),
  ajusteDaSemana: objeto({ tipo: umDe('ajusteDaSemana'), motivos: lista(motivo) }),
});

const medidas = objeto<MedidaDoPlano>({
  objetivo,
  distanciaKm: nulo(distancia),
  data: nulo(data),
  metaSegundos: nulo(segundos),
  tempoRecente: nulo(tempoRecente),
  paceDoLeve: nulo(pace),
  semanas: nulo(inteiro(0, 10_000)),
  maiorLongaoKm: nulo(km),
});

const mudanca = objeto<Mudanca>({
  id: texto,
  quando: instante,
  data,
  automatica: booleano,
  descricao,
  ajustes: lista(ajuste),
  dias: lista(diaMudado),
  plano: nulo(
    objeto<{ readonly antes: MedidaDoPlano; readonly depois: MedidaDoPlano }>({
      antes: medidas,
      depois: medidas,
    }),
  ),
  primeiroDia: data,
  treinos: lista(texto),
  naoFeito: nulo(texto),
  desfeitaEm: nulo(instante),
});

const emCurso = objeto<SemanaEmCurso>({
  segunda: data,
  virada: data,
  volta: nulo(data),
  medida: nulo(
    comOpcionais(
      objeto<Omit<MedidaDaSemana, 'maiorSemTetoKm'>>({
        faixa: inteiro(0, 3),
        maiorCorridaKm: km,
        maiorAntesDaPausaKm: nulo(km),
        etapa: nulo(inteiro(1, 10)),
      }),
      parcial<Pick<MedidaDaSemana, 'maiorSemTetoKm'>>({ maiorSemTetoKm: km }),
    ),
  ),
  recusado: nulo(
    objeto<NonNullable<SemanaEmCurso['recusado']>>({
      faixa: inteiro(0, 3),
      longaoKm: nulo(km),
      etapa,
    }),
  ),
});

const retorno = objeto<PontoDeRetorno>({
  mudancaId: texto,
  semanasIntactas: inteiro(0, 10_000),
  plano,
  emCurso: nulo(emCurso),
});

const rascunho = objeto<Rascunho>({ respostas: respostasParciais, passo: nulo(texto) });

/**
 * O contrário do resto: o que não se consegue ler sai, e o plano abre mesmo assim (RN-93). Um comentário
 * maior que o limite fica inteiro, porque nada é cortado sem a pessoa saber.
 */
const registros: Leitor<RegistroGuardado[]> = (valor) => {
  const lidos = new Map<string, RegistroGuardado>();
  for (const item of Array.isArray(valor) ? (valor as unknown[]) : []) {
    const doItem = <T>(nome: string, leitor: Leitor<T>) =>
      ler((bruto) => leitor(campo(registro(bruto), nome)), item);
    const treinoId = doItem('treinoId', texto);
    const comentario = doItem('comentario', textoLivre);
    const marcados = doItem('grupos', lista(oGrupo)) ?? [];
    const grupos = GRUPOS.filter((grupo) => marcados.includes(grupo));
    if (treinoId === null || lidos.has(treinoId)) continue;
    if (comentario !== null || grupos.length > 0) {
      lidos.set(treinoId, { treinoId, comentario, grupos });
    }
  }
  return [...lidos.values()];
};
const textoLivre: Leitor<string> = (valor) =>
  (typeof valor === 'string' && comentarioLimpo(valor)) || recusar();
/** Um grupo que esta versão não conhece sai sozinho. */
const oGrupo: Leitor<GrupoMuscular | null> = (valor) =>
  GRUPOS.find((grupo) => grupo === valor) ?? null;

const camposDoEstado = objeto<Estado>({
  versao: umDe(3),
  revisao,
  rascunho: nulo(rascunho),
  plano: nulo(planoAtivo),
  anteriores: lista(plano),
  mudancas: lista(mudanca),
  retorno: nulo(retorno),
  emCurso: nulo(emCurso),
  registros,
  dispensados: lista(texto),
  blocosPorAtualizar: booleano,
});
const estado: Leitor<Estado> = (valor) => {
  const lido = camposDoEstado(valor);
  const { plano: doEstado, anteriores, retorno: volta } = lido;
  return {
    ...lido,
    plano: doEstado && lembrandoOObjetivo(doEstado, anteriores),
    retorno: volta && { ...volta, plano: lembrandoOObjetivo(volta.plano, anteriores) },
    registros: registrosEmUso(lido),
  };
};

/** Quando a semana ganhou treinos é o app que sabe, e não o provedor. */
const proposta = objeto<PropostaDePlano>({ versao: umDe(1), semanas: lista(semanaProposta) });

// --- Migração ------------------------------------------------------------------------------------

const mapear = (valor: unknown, mudar: (item: Record<string, unknown>) => unknown): unknown[] =>
  lista((item) => mudar(registro(item)))(valor);

const seHouver = (valor: unknown, mudar: (item: Record<string, unknown>) => unknown): unknown =>
  valor === null ? null : mudar(registro(valor));

/** Blocos de antes da entrega 002: não tinham zona, e o trote era leve. */
function planoDaVersao1(antigo: Record<string, unknown>): unknown {
  const doBloco = (bloco: Record<string, unknown>) => ({
    ...bloco,
    zona: null,
    recuperacao: seHouver(bloco.recuperacao, (recuperacao) => ({
      ...recuperacao,
      intensidade: 'leve',
      zona: null,
    })),
  });
  const doTreino = (treino: Record<string, unknown>) => ({
    ...treino,
    blocos: mapear(treino.blocos, doBloco),
  });
  const daSemana = (semana: Record<string, unknown>) => ({
    ...semana,
    treinos: semana.treinos === null ? null : mapear(semana.treinos, doTreino),
  });
  return { ...antigo, semanas: mapear(antigo.semanas, daSemana) };
}

/**
 * RN-69: só o formato muda aqui, e tudo continua como estava. As corridas que faltam ganham os blocos
 * novos ao abrir o dia, porque só então se sabe que dia é (`blocosPorAtualizar`).
 */
function daVersao1(antigo: Record<string, unknown>): unknown {
  const daMedida = (medida: unknown) => ({
    ...registro(medida),
    tempoRecente: null,
    paceDoLeve: null,
  });
  return {
    ...antigo,
    versao: 2,
    plano: seHouver(antigo.plano, planoDaVersao1),
    anteriores: mapear(antigo.anteriores, planoDaVersao1),
    retorno: seHouver(antigo.retorno, (retorno) => ({
      ...retorno,
      plano: planoDaVersao1(registro(retorno.plano)),
    })),
    mudancas: mapear(antigo.mudancas, (mudanca) => ({
      ...mudanca,
      plano: seHouver(mudanca.plano, ({ antes, depois }) => ({
        antes: daMedida(antes),
        depois: daMedida(depois),
      })),
    })),
    blocosPorAtualizar: true,
  };
}

/** RN-93: comentários e grupos passam a existir, e ninguém os tinha. */
function daVersao2(antigo: Record<string, unknown>): unknown {
  return { ...antigo, versao: 3, registros: [] };
}

// --- Entradas públicas ---------------------------------------------------------------------------

function ler<T>(leitor: Leitor<T>, valor: unknown): T | null {
  try {
    return leitor(valor);
  } catch {
    // Dado de fora pode falhar de qualquer jeito, como um getter que lança: é sempre recusa.
    return null;
  }
}

export function lerProposta(valor: unknown): PropostaDePlano | null {
  return ler(proposta, valor);
}

/**
 * Da versão N para a N + 1. Ao mudar o formato do estado, subir `versao` em `Estado` e acrescentar
 * o passo aqui.
 */
export type Migracoes = Readonly<Record<number, (antigo: Record<string, unknown>) => unknown>>;
const MIGRACOES: Migracoes = { 1: daVersao1, 2: daVersao2 };
const VERSAO_ATUAL = 3;

/**
 * Lê o estado guardado, em texto ou já convertido. Nunca lança: devolve o estado ou por que não
 * deu. `json` é texto quebrado; `versao`, um app mais novo gravou; `formato`, o resto.
 */
export function lerEstado(
  json: unknown,
  migracoes: Migracoes = MIGRACOES,
): Resultado<Estado, 'json' | 'versao' | 'formato'> {
  let bruto = json;
  if (typeof json === 'string') {
    try {
      bruto = JSON.parse(json);
    } catch {
      return { ok: false, erro: 'json' };
    }
  }
  let atual = ler(registro, bruto);
  let versao = ler((valor) => revisao(campo(registro(valor), 'versao')), atual);
  if (versao !== null && versao > VERSAO_ATUAL) return { ok: false, erro: 'versao' };
  while (atual && versao !== null && versao < VERSAO_ATUAL) {
    const migrar = Object.hasOwn(migracoes, versao) ? migracoes[versao]! : recusar;
    const anterior = atual;
    atual = ler((valor) => registro(migrar(valor as Record<string, unknown>)), anterior);
    versao += 1;
  }
  const lido = atual && ler(estado, atual);
  return lido ? { ok: true, valor: lido } : { ok: false, erro: 'formato' };
}
