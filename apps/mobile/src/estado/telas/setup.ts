// Os passos do setup, que servem também a "Mudar o plano" (2-ux.md, "Setup" e "Mudar o plano").
// Cada função recebe as respostas em construção e devolve o que o passo mostra.
import {
  ATIVIDADES,
  avisosDoSetup,
  classificarMudanca,
  completarRespostas,
  diasEntre,
  leveFicaSemPace,
  LIMITES,
  limitesDaData,
  limitesDoInicio,
  mudarRespostas,
  primeiroLongao,
  recuperacaoInicial,
  respostasParaMudar,
  sugerirMeta,
  sugerirPrazo,
  validarResposta,
  type AtividadesPorSemana,
  type CampoDoSetup,
  type Contexto,
  type DataISO,
  type Estado,
  type Respostas,
  type RespostasParciais,
  type Risco,
  type TipoDeAtividade,
  type TipoDeObjetivo,
} from '@app-corrida/rules-engine';

import * as textos from '../../textos';
import { caminhaAgora } from './consultas';

export type Passo = 'objetivo' | 'corrida' | 'semana' | 'datas' | 'tempo' | 'resumo';

const CAMPOS: Readonly<Record<Passo, readonly CampoDoSetup[]>> = {
  objetivo: ['objetivo', 'distanciaKm'],
  corrida: ['nivel', 'corridaMaisLongaKm', 'idade'],
  semana: ['corridasPorSemana', 'atividades'],
  datas: ['inicio', 'dataDoObjetivo'],
  tempo: ['tempoRecente', 'metaSegundos'],
  resumo: [],
};

/** Em que passo se responde a cada campo. */
export function passoDoCampo(campo: CampoDoSetup): Exclude<Passo, 'resumo'> {
  const passos = ['objetivo', 'corrida', 'semana', 'datas', 'tempo'] as const;
  return passos.find((passo) => CAMPOS[passo].includes(campo)) ?? 'objetivo';
}

/**
 * 5 passos, ou 6 em "Melhorar o tempo". Só depende do primeiro (UX-04). No plano novo depois do
 * concluído, quem corre e a semana já estão respondidos: vão direto para o resumo (RN-41).
 */
export function passosDoSetup(
  objetivo: TipoDeObjetivo | undefined,
  planoNovo = false,
): readonly Passo[] {
  const jaRespondidos: readonly Passo[] = planoNovo ? [] : ['corrida', 'semana'];
  const tempo: readonly Passo[] = objetivo === 'melhorarTempo' ? ['tempo'] : [];
  return ['objetivo', ...jaRespondidos, 'datas', ...tempo, 'resumo'];
}

/** Sem plano, ou com um plano novo em construção depois do concluído. */
export function precisaDoSetup({ plano, rascunho }: Estado): boolean {
  return plano === null || rascunho !== null;
}

/** O setup em andamento é o de um plano novo, com as respostas do que terminou. */
export function ehPlanoNovo({ plano, rascunho }: Estado): boolean {
  return plano !== null && rascunho !== null;
}

/** O passo guardado, ou o primeiro se ele não existe mais neste objetivo. */
export function passoAtual(estado: Estado): Passo {
  const { rascunho } = estado;
  const passos = passosDoSetup(rascunho?.respostas.objetivo, ehPlanoNovo(estado));
  // Fora de "Melhorar o tempo", o tempo recente só se edita pelo resumo: é para lá que volta.
  if (rascunho?.passo === 'tempo' && !passos.includes('tempo')) return 'resumo';
  return passos.find((passo) => passo === rascunho?.passo) ?? 'objetivo';
}

/**
 * O passo a mostrar. O resumo só existe com tudo respondido: se uma resposta deixou de valer, como a
 * data do objetivo depois de dias com o app fechado, volta ao passo dela.
 */
export function passoNaTela(estado: Estado, hoje: DataISO): Passo {
  const passo = passoAtual(estado);
  if (passo !== 'resumo') return passo;
  const respostas = respostasDoSetup(estado, hoje);
  return passosQueFaltam(respostas, respostas, hoje)[0] ?? passo;
}

const CORRIDAS_NO_COMECO = 3;

/**
 * O que já vem marcado: 3 corridas e começar hoje. Começo que passou enquanto o setup estava pela
 * metade vira hoje (RN-11).
 */
export function comPadroes(respostas: RespostasParciais, hoje: DataISO): RespostasParciais {
  const { corridasPorSemana = CORRIDAS_NO_COMECO, inicio = hoje } = respostas;
  return mudarRespostas(respostas, {
    corridasPorSemana,
    inicio: inicio < hoje ? hoje : inicio,
  });
}

/** As respostas do setup em andamento, prontas para as telas. */
export function respostasDoSetup({ rascunho }: Estado, hoje: DataISO): RespostasParciais {
  return comPadroes(rascunho?.respostas ?? {}, hoje);
}

// --- Erros ---------------------------------------------------------------------------------------

export interface ErroDoCampo {
  readonly campo: CampoDoSetup;
  readonly texto: string;
}

/** Na ordem da tela: "Continuar" rola até o primeiro. */
export function errosDoPasso(
  passo: Passo,
  respostas: RespostasParciais,
  hoje: DataISO,
): ErroDoCampo[] {
  return CAMPOS[passo].flatMap((campo) => {
    const erro = validarResposta(campo, respostas, hoje);
    return erro ? [{ campo, texto: textos.erroDoSetup(erro) }] : [];
  });
}

/**
 * S5: a distância e o tempo só viram resposta juntos. Nulo quando os dois valem, e aí eles entram
 * em `tempoRecente`.
 */
export function erroDoTempo(
  distanciaKm: number | null,
  segundos: number | null,
  hoje: DataISO,
): { readonly campo: 'distancia' | 'tempo'; readonly texto: string } | null {
  if (distanciaKm === null) {
    return { campo: 'distancia', texto: textos.ERROS_DO_TEMPO.semDistancia };
  }
  const erro = validarResposta(
    'tempoRecente',
    { objetivo: 'melhorarTempo', tempoRecente: { distanciaKm, segundos: segundos ?? 0 } },
    hoje,
  );
  if (!erro) return null;
  const campo = erro.codigo === 'foraDaFaixa' ? 'distancia' : 'tempo';
  return { campo, texto: textos.erroDoSetup(erro) };
}

/**
 * Depois de editar pelo resumo: os passos que ainda pedem algo, na ordem. Passar para "Melhorar o
 * tempo" pede também o tempo recente, que é opcional mas nunca foi perguntado.
 */
export function passosQueFaltam(
  antes: RespostasParciais,
  depois: RespostasParciais,
  hoje: DataISO,
): Passo[] {
  const tempoNovo =
    depois.objetivo === 'melhorarTempo' &&
    antes.objetivo !== 'melhorarTempo' &&
    depois.tempoRecente === undefined;
  return passosDoSetup(depois.objetivo).filter(
    (passo) => errosDoPasso(passo, depois, hoje).length > 0 || (passo === 'tempo' && tempoNovo),
  );
}

// --- Riscos --------------------------------------------------------------------------------------

const PASSO_DO_RISCO: Readonly<Record<Risco['codigo'], Passo>> = {
  'RK-1': 'datas',
  'RK-2': 'corrida',
  'RK-3': 'semana',
  'RK-4': 'semana',
  'RK-5': 'tempo',
  'RK-6': 'semana',
  'RK-7': 'semana',
};

export interface AvisoDoPasso {
  readonly chave: string;
  readonly passo: Passo;
  readonly titulo: string;
  readonly frase: string;
  /** Tocar troca as respostas inteiras: `trocarRespostas(respostas)`. */
  readonly botoes: readonly { readonly rotulo: string; readonly respostas: RespostasParciais }[];
}

/** Todos os riscos das respostas atuais. O passo mostra os dele; o resumo, todos. */
export function avisosDasRespostas(respostas: RespostasParciais, hoje: DataISO): AvisoDoPasso[] {
  return avisosDoSetup(respostas, hoje).map(({ risco, alternativas }) => ({
    chave: `${risco.codigo}-${risco.motivo}`,
    passo: PASSO_DO_RISCO[risco.codigo],
    titulo: textos.tituloDoRisco(risco),
    frase: textos.fraseDoRisco(risco, hoje),
    botoes: alternativas.map((alternativa) => ({
      rotulo: textos.botaoDaAlternativa(alternativa, risco, hoje),
      respostas: alternativa.respostas,
    })),
  }));
}

// --- Distâncias ----------------------------------------------------------------------------------

export interface AtalhoDeDistancia {
  readonly km: number;
  readonly rotulo: string;
}

const comRotulo = (km: number): AtalhoDeDistancia => ({ km, rotulo: textos.distancia(km) });

/** As distâncias de prova mais comuns. Qualquer outra entra pelo campo. */
export const DISTANCIAS_DO_OBJETIVO = [5, 10, 21.1, 42.2].map(comRotulo);
export const DISTANCIAS_DO_TEMPO = [5, 10, 21.1].map(comRotulo);

// --- S2: corrida mais longa ----------------------------------------------------------------------

/** O objetivo depois do qual o longão volta bem menor, e o app diz por quê (2-ux.md, S2 e S4). */
const OBJETIVO_LONGO_KM = 10;

function vemDeObjetivoLongo(respostas: RespostasParciais, hoje: DataISO): boolean {
  const { inicio = hoje } = respostas;
  const recuperacao = recuperacaoInicial({ ...respostas, inicio }, hoje);
  return recuperacao !== null && recuperacao.distanciaKm > OBJETIVO_LONGO_KM;
}

/** Embaixo do campo. Se o número passa do teto, diz de quanto é o primeiro longão (RN-15). */
export function ajudaDaMaisLonga(
  respostas: RespostasParciais,
  hoje: DataISO,
  /** "Corri e não marquei", com semanas sem treinos para marcar. */
  semMarcar = false,
): string {
  return (
    textos.notaDoPrimeiroLongao(
      respostas.corridaMaisLongaKm,
      primeiroLongao(respostas),
      vemDeObjetivoLongo(respostas, hoje),
    ) ?? textos.PASSO_CORRIDA[semMarcar ? 'ajudaSemMarcar' : 'ajudaDaMaisLonga']
  );
}

// --- S3: semana ----------------------------------------------------------------------------------

type OutraAtividade = Exclude<TipoDeAtividade, 'superiores' | 'inferiores'>;

export interface ContadorDaSemana {
  readonly tipo: TipoDeAtividade;
  readonly nome: string;
  readonly valor: number;
  /** "+" para em 7 por atividade e em 14 no total. */
  readonly maximo: number;
}

/** Os sete botões de corridas por semana (RN-06). */
export const CORRIDAS_POSSIVEIS = Array.from(
  { length: LIMITES.corridasPorSemana.max },
  (_, i) => i + LIMITES.corridasPorSemana.min,
);

export interface PassoDaSemana {
  /** Atividades que ainda não estão na lista. Tocar põe `atividades` nas respostas. */
  readonly botoes: readonly { readonly rotulo: string; readonly atividades: AtividadesPorSemana }[];
  /** Superiores e inferiores, juntos, ou vazio. */
  readonly musculacao: readonly ContadorDaSemana[];
  readonly outras: readonly ContadorDaSemana[];
  /** "São 8 atividades por semana, então algum dia pode ter duas." Nula com menos de 7. */
  readonly nota: string | null;
}

/** As atividades com uma delas mudada. Chegar a 0 tira da lista. */
export function comAtividade(
  atividades: AtividadesPorSemana = {},
  tipo: TipoDeAtividade,
  vezes: number,
): AtividadesPorSemana {
  const outras = Object.entries(atividades).filter(([outro, valor]) => outro !== tipo && valor > 0);
  return Object.fromEntries(vezes > 0 ? [...outras, [tipo, vezes]] : outras);
}

export function montarSemana({
  corridasPorSemana = CORRIDAS_NO_COMECO,
  atividades = {},
}: RespostasParciais): PassoDaSemana {
  const vezes = (tipo: TipoDeAtividade) => atividades[tipo] ?? 0;
  const total = ATIVIDADES.reduce((soma, tipo) => soma + vezes(tipo), corridasPorSemana);
  const sobra = Math.max(0, LIMITES.somaPorSemana - total);
  const contador = (tipo: TipoDeAtividade): ContadorDaSemana => ({
    tipo,
    nome: textos.NOME_DA_ATIVIDADE[tipo],
    valor: vezes(tipo),
    maximo: Math.min(LIMITES.vezesPorAtividade.max, vezes(tipo) + sobra),
  });
  const temMusculacao = vezes('superiores') + vezes('inferiores') > 0;
  const outras = ATIVIDADES.filter(
    (tipo): tipo is OutraAtividade => tipo !== 'superiores' && tipo !== 'inferiores',
  );
  return {
    botoes: [
      ...(temMusculacao
        ? []
        : [{ rotulo: 'Musculação', atividades: comAtividade(atividades, 'superiores', 1) }]),
      ...outras
        .filter((tipo) => vezes(tipo) === 0)
        .map((tipo) => ({
          rotulo: textos.NOME_DA_ATIVIDADE[tipo],
          atividades: comAtividade(atividades, tipo, 1),
        })),
    ],
    musculacao: temMusculacao ? [contador('superiores'), contador('inferiores')] : [],
    outras: outras.filter((tipo) => vezes(tipo) > 0).map(contador),
    nota: textos.notaDasAtividades(total),
  };
}

// --- S4: datas -----------------------------------------------------------------------------------

interface Limites {
  readonly min: DataISO;
  readonly max: DataISO;
}

export interface PassoDasDatas {
  readonly botoes: readonly (textos.BotaoDeInicio & { readonly marcado: boolean })[];
  /** Escolhida em "Outra data": "Segunda, 11 jan". Nula quando é um dos botões. */
  readonly outraData: string | null;
  readonly inicio: DataISO;
  readonly limitesDoInicio: Limites;
  readonly nota: string | null;
  /** Nulo sem objetivo definido. */
  readonly final: {
    /** "Domingo, 28 mar 2027". Nula em "Melhorar o tempo" sem data escolhida. */
    readonly escrita: string | null;
    readonly data: DataISO | null;
    readonly limites: Limites;
    /** Só em "Completar": a data marcada é a sugerida, com o motivo. */
    readonly sugestao: {
      readonly data: DataISO;
      readonly escrita: string;
      readonly motivo: string;
      /** É a data marcada, por não ter sido trocada ou por ser a mesma. */
      readonly emUso: boolean;
    } | null;
  } | null;
}

export function montarDatas(respostas: RespostasParciais, hoje: DataISO): PassoDasDatas {
  const { inicio = hoje, objetivo, dataDoObjetivo, dataSugerida } = respostas;
  const escrever = (data: DataISO) => textos.maiuscula(textos.dataCompleta(data, hoje));
  const botoes = textos
    .botoesDeInicio(hoje)
    .map((botao) => ({ ...botao, marcado: botao.data === inicio }));
  const prazo = objetivo === 'completar' ? sugerirPrazo(respostas, hoje) : null;
  const emUso = prazo !== null && (dataDoObjetivo === undefined || dataSugerida === true);
  const data = emUso ? prazo.data : (dataDoObjetivo ?? null);
  return {
    botoes,
    outraData: botoes.some(({ marcado }) => marcado) ? null : escrever(inicio),
    inicio,
    limitesDoInicio: limitesDoInicio(hoje),
    nota: textos.notaDoInicio(inicio, recuperacaoInicial(respostas, hoje)),
    final:
      objetivo === 'semObjetivo'
        ? null
        : {
            data,
            escrita: data && escrever(data),
            limites: limitesDaData(inicio),
            sugestao: prazo && {
              data: prazo.data,
              escrita: escrever(prazo.data),
              motivo: textos.motivoDoPrazo(prazo, {
                distanciaKm: respostas.distanciaKm!,
                corridasPorSemana: respostas.corridasPorSemana!,
                nivel: respostas.nivel!,
                corridaMaisLongaKm: respostas.corridaMaisLongaKm ?? null,
                depoisDaRecuperacao: vemDeObjetivoLongo(respostas, hoje),
              }),
              emUso: emUso || data === prazo.data,
            },
          },
  };
}

// --- Tempo recente (S2, S5 e com o plano em andamento) -------------------------------------------

/** No S2, o tempo é uma oferta, menos para quem começa do zero e onde o S5 já pergunta (RN-67). */
export function ofereceOTempo({ objetivo, nivel }: RespostasParciais): boolean {
  return objetivo !== 'melhorarTempo' && nivel !== undefined && nivel !== 'naoPraticante';
}

/** O tempo vale, e nem o leve tem pace: o app diz por quê, embaixo do campo (RN-66). */
export function tempoSemPace({ tempoRecente }: RespostasParciais): boolean {
  return tempoRecente !== undefined && leveFicaSemPace(tempoRecente);
}

/**
 * A meta sugerida do plano, enquanto o tempo é o mesmo: mexer no campo e voltar, ou pedir a sugestão de
 * novo, não a refaz (RN-68). Nula quando a sugestão é a que se calcula agora.
 */
export function metaQueFica(
  estado: Estado,
  respostas: RespostasParciais,
  { hoje }: Contexto,
): number | null {
  const { metaSegundos: _, metaSugerida: __, ...semMeta } = respostas;
  const { metaSegundos = null, metaSugerida = false } = estado.plano?.respostas ?? {};
  const tipo = classificarMudanca(estado, semMeta, hoje);
  return metaSugerida && (tipo === 'nada' || tipo === 'data') ? metaSegundos : null;
}

/**
 * O tempo ou a meta em edição já não são os do plano. Antes disso, não há risco a avisar: a conta do
 * setup mediria o prazo de hoje até o objetivo com um tempo que é do começo do plano.
 */
export function mudouOTempo(
  estado: Estado,
  respostas: RespostasParciais,
  contexto: Contexto,
): boolean {
  const { plano } = estado;
  const { tempoRecente = null, metaSegundos = metaQueFica(estado, respostas, contexto) } =
    respostas;
  return (
    metaSegundos !== (plano?.respostas.metaSegundos ?? null) ||
    JSON.stringify(tempoRecente) !== JSON.stringify(plano?.respostas.tempoRecente ?? null)
  );
}

/** Embaixo da ajuda do campo, com o plano na corrida e caminhada: o pace só vem depois. */
export function notaDoTempo(estado: Estado, { hoje }: Contexto): string | null {
  return caminhaAgora(estado, hoje) ? textos.PASSO_TEMPO.notaDaCaminhada : null;
}

// --- S5: tempo e meta ----------------------------------------------------------------------------

export interface PassoDaMeta {
  /** "Sua meta para 10 km". */
  readonly rotulo: string;
  readonly segundos: number | null;
  /** "Sugestão: hoje você faria em cerca de 58:23." */
  readonly nota: string;
  /** A pessoa trocou: mostra "Voltar à sugestão" (`metaSegundos: undefined`). */
  readonly trocada: boolean;
  readonly previsaoLonge: string | null;
}

/** Nula até o tempo recente valer. `doPlano` é a de `metaQueFica`, com o plano em andamento. */
export function montarMeta(
  respostas: RespostasParciais,
  hoje: DataISO,
  doPlano: number | null = null,
): PassoDaMeta | null {
  const sugestao = sugerirMeta(respostas, hoje);
  if (!sugestao || respostas.distanciaKm === undefined) return null;
  const sugerida = doPlano ?? sugestao.metaSegundos;
  const { metaSegundos, metaSugerida } = respostas;
  const trocada = metaSegundos !== undefined && metaSugerida !== true;
  return {
    rotulo: textos.rotuloDaMeta(respostas.distanciaKm),
    // Com o plano em andamento, a sugerida de antes vale até o tempo mudar, e é ela que se vê.
    segundos: metaSegundos ?? sugerida,
    nota: textos.notaDaMeta(sugestao),
    trocada: trocada && metaSegundos !== sugerida,
    previsaoLonge: sugestao.menosPrecisa ? textos.NOTA_DA_PREVISAO_LONGE : null,
  };
}

// --- Resumo --------------------------------------------------------------------------------------

export interface LinhaDoResumo {
  readonly passo: Passo;
  readonly rotulo: string;
  readonly valor: string;
  /** O objetivo, que é a maior coisa da tela. */
  readonly destaque: boolean;
  /** "Mudar o plano": o que valia antes. Nulo se não mudou. */
  readonly antes: string | null;
  readonly nota: string | null;
}

export interface Resumo {
  readonly linhas: readonly LinhaDoResumo[];
  readonly atencao: readonly AvisoDoPasso[];
}

type Linha = Omit<LinhaDoResumo, 'antes' | 'nota'>;

function linhasDe(
  respostas: Respostas,
  hoje: DataISO,
  { comInicio, comTempo }: { comInicio: boolean; comTempo: boolean },
): Linha[] {
  const linha = (passo: Passo, rotulo: string, valor: string): Linha => ({
    passo,
    rotulo,
    valor,
    destaque: passo === 'objetivo',
  });
  const linhas = [
    linha('objetivo', 'Objetivo', textos.objetivoEmTexto(respostas)),
    linha('corrida', 'Sua corrida hoje', textos.corridaDeHoje(respostas)),
    linha('semana', 'Semana', textos.semanaEmTexto(respostas)),
  ];
  if (comInicio) linhas.push(linha('datas', 'Datas', textos.datasEmTexto(respostas, hoje)));
  else if (respostas.objetivo !== 'semObjetivo') {
    linhas.push(linha('datas', 'Data', textos.dataFinalEmTexto(respostas.dataDoObjetivo, hoje)));
  }
  if (comTempo || respostas.objetivo === 'melhorarTempo' || respostas.tempoRecente) {
    linhas.push(linha('tempo', 'Tempo recente', textos.tempoNoResumo(respostas.tempoRecente)));
  }
  return linhas;
}

const JANELA_DO_OBJETIVO_DIAS = 28;

/** Embaixo de "Sua corrida hoje": de onde veio o número e de onde o plano parte. */
function notaDaCorridaDe(
  { plano, anteriores }: Pick<Estado, 'plano' | 'anteriores'>,
  respostas: RespostasParciais,
  hoje: DataISO,
): string | null {
  const { corridaMaisLongaKm = null, historico = null, nivel } = respostas;
  const informadaKm = nivel === 'naoPraticante' ? null : corridaMaisLongaKm;
  const comObjetivoFeito = [...anteriores, ...(plano ? [plano] : [])].some(({ semanas }) =>
    semanas.some(({ treinos }) =>
      treinos?.some(
        ({ tipo, situacao, data }) =>
          tipo === 'objetivo' &&
          situacao === 'feito' &&
          diasEntre(data, hoje) <= JANELA_DO_OBJETIVO_DIAS,
      ),
    ),
  );
  return textos.notaDaCorrida({
    informadaKm,
    primeiroKm: primeiroLongao(respostas),
    historico,
    // A que a pessoa informou no setup também pode ser a maior: aí não foi ela que marcou.
    marcada:
      informadaKm !== null &&
      informadaKm > 0 &&
      informadaKm === historico?.maiorCorridaKm &&
      informadaKm !== plano?.respostas.corridaMaisLongaKm,
    comObjetivoFeito,
    depoisDaRecuperacao: vemDeObjetivoLongo(respostas, hoje),
  });
}

/** Nulo se ainda falta uma resposta: `passosQueFaltam` diz qual passo abrir. */
export function montarResumo(
  respostas: RespostasParciais,
  hoje: DataISO,
  /** Num plano novo depois do concluído, o que já foi feito. */
  estado: Pick<Estado, 'plano' | 'anteriores'> = { plano: null, anteriores: [] },
): Resumo | null {
  const completas = completarRespostas(respostas, hoje);
  if (!completas.ok) return null;
  // O plano novo depois do concluído não passa pelo S2, onde o tempo recente é oferecido.
  const comTempo = estado.plano !== null;
  return {
    linhas: linhasDe(completas.valor, hoje, { comInicio: true, comTempo }).map((linha) => ({
      ...linha,
      antes: null,
      nota: linha.passo === 'corrida' ? notaDaCorridaDe(estado, respostas, hoje) : null,
    })),
    atencao: avisosDasRespostas(respostas, hoje),
  };
}

/** "Mudar o plano": as mesmas linhas, com o que valia antes riscado (RN-46). */
export function montarRespostasDoPlano(
  estado: Estado,
  { hoje }: Contexto,
  emEdicao: RespostasParciais,
  /** Sem mudança não há plano novo, e o prazo dele não é um risco. */
  haPlanoNovo = true,
): Resumo | null {
  const { plano } = estado;
  if (!plano) return null;
  const quais = { comInicio: hoje < plano.respostas.inicio, comTempo: true };
  const completar = (respostas: RespostasParciais): Respostas => {
    const completas = completarRespostas(respostas, hoje);
    // Uma resposta que deixou de valer (o objetivo é hoje) ainda aparece, para poder ser trocada.
    const valem = completas.ok ? completas.valor : { ...plano.respostas, ...respostas };
    return { ...valem, tempoRecente: respostas.tempoRecente ?? null };
  };
  const antes = linhasDe(completar(respostasParaMudar(estado, hoje) ?? {}), hoje, quais);
  return {
    linhas: linhasDe(completar(emEdicao), hoje, quais).map((linha) => {
      const valiaAntes = antes.find(({ passo }) => passo === linha.passo)?.valor ?? null;
      return {
        ...linha,
        antes: valiaAntes === linha.valor ? null : valiaAntes,
        nota: linha.passo === 'corrida' ? notaDaCorridaDe(estado, emEdicao, hoje) : null,
      };
    }),
    atencao: haPlanoNovo ? avisosDasRespostas(emEdicao, hoje) : [],
  };
}
