// "Mudar o plano" (2-ux.md da entrega 003, seção 1): a tela única, a do objetivo e a prévia. O motor
// diz o que cada troca faz com as outras e se o plano continua; aqui, só o que cada tela mostra.
import {
  completarRespostas,
  dataNaEdicao,
  efeitoDaEdicao,
  limitesNaEdicao,
  paraEditar,
  parteDeLeveSemTeto,
  pausaDeHoje,
  respostasParaMudar,
  type CampoDoSetup,
  type Contexto,
  type DataISO,
  type EfeitoDaEdicao,
  type Estado,
  type Previa,
  type Respostas,
  type RespostasParciais,
  type Risco,
} from '@app-corrida/rules-engine';

import * as textos from '../../textos';
import type { Edicao } from '../loja';
import { caminhaAgora, FAIXA_DA_PAUSA } from './consultas';
import { montarPrevia, type FolhaDaPrevia } from './mudancas';
import { opcaoDaSemanaMaisLeve } from './mudarTreino';
import {
  avisosDasRespostas,
  metaQueFica,
  montarMeta,
  notaDaCorridaDe,
  notaDoPrazo,
  passoDoCampo,
  type AvisoDoPasso,
  type ErroDoCampo,
  type Passo,
  type PassoDaMeta,
} from './setup';

/** As telas que a tela única abre. `datas` só existe antes do início do plano. */
export type Assunto = Exclude<Passo, 'resumo'>;

const jaComecou = ({ plano }: Estado, hoje: DataISO) => hoje >= plano!.respostas.inicio;

/** Com o plano em curso, a data do objetivo se resolve na tela do objetivo, junto com a causa. */
export function assuntoDoCampo(campo: CampoDoSetup, estado: Estado, hoje: DataISO): Assunto {
  const passo = passoDoCampo(campo);
  return passo === 'datas' && jaComecou(estado, hoje) ? 'objetivo' : passo;
}

/** Onde estão as opções de cada risco. */
function assuntoDoRisco(
  { codigo }: Risco,
  estado: Estado,
  { objetivo }: Respostas,
  hoje: DataISO,
): Assunto {
  switch (codigo) {
    case 'RK-1':
      return jaComecou(estado, hoje) ? 'objetivo' : 'datas';
    case 'RK-2':
      return 'objetivo';
    case 'RK-5':
      return objetivo === 'melhorarTempo' ? 'objetivo' : 'tempo';
    default:
      return 'semana';
  }
}

// --- O rodapé ------------------------------------------------------------------------------------

/**
 * - `nada`: nem mexeu. `voltou`: mexeu, e está como era.
 * - `falta`: só a distância. `errada`: alguma resposta não vale.
 */
export type TipoDoEfeito = 'nada' | 'voltou' | 'continua' | 'recomeca' | 'falta' | 'errada';

export interface EfeitoNaTela {
  readonly tipo: TipoDoEfeito;
  /** Acima do botão. */
  readonly linha: string | null;
}

export const efeitoDa = (estado: Estado, { hoje }: Contexto, edicao: Edicao): EfeitoDaEdicao =>
  efeitoDaEdicao(estado, edicao.respostas, hoje, edicao);

export function montarEfeito(estado: Estado, contexto: Contexto, edicao: Edicao): EfeitoNaTela {
  const efeito = efeitoDa(estado, contexto, edicao);
  switch (efeito.tipo) {
    case 'nada':
      return edicao.mexeu
        ? { tipo: 'voltou', linha: textos.MUDAR_O_PLANO.nadaMuda }
        : { tipo: 'nada', linha: null };
    case 'incompleta': {
      const semDistancia = efeito.erros.some(
        ({ campo, codigo }) => campo === 'distanciaKm' && codigo === 'obrigatorio',
      );
      return semDistancia
        ? { tipo: 'falta', linha: textos.MUDAR_O_PLANO.faltaDistancia }
        : { tipo: 'errada', linha: null };
    }
    default:
      return { tipo: efeito.tipo, linha: textos.linhaDoEfeito(efeito, contexto.hoje) };
  }
}

// --- A tela única --------------------------------------------------------------------------------

export interface LinhaDeAssuntoDoPlano {
  readonly assunto: Assunto | 'data';
  readonly rotulo: string;
  readonly valor: string;
  /** O que valia antes, só no que mudou. */
  readonly antes: string | null;
  readonly nota: string | null;
  readonly destaque: boolean;
  readonly rotuloDeAcessibilidade: string;
}

export interface TelaMudarOPlano {
  readonly linhas: readonly LinhaDeAssuntoDoPlano[];
  readonly semanaMaisLeve: {
    readonly nome: string;
    readonly nota: string;
    readonly inativa: boolean;
  };
}

/** As respostas inteiras, para escrever. Uma que deixou de valer ainda aparece, para ser trocada. */
function paraEscrever(estado: Estado, parciais: RespostasParciais, hoje: DataISO): Respostas {
  const completas = completarRespostas(parciais, hoje);
  const doPlano = estado.plano!.respostas;
  return completas.ok
    ? completas.valor
    : {
        ...doPlano,
        ...parciais,
        distanciaKm: parciais.distanciaKm ?? null,
        dataDoObjetivo: parciais.dataDoObjetivo ?? null,
        tempoRecente: parciais.tempoRecente ?? null,
        metaSegundos: parciais.metaSegundos ?? null,
      };
}

type Escrita = Pick<LinhaDeAssuntoDoPlano, 'assunto' | 'rotulo' | 'valor'>;

function escrever(respostas: Respostas, hoje: DataISO, comInicio: boolean): Escrita[] {
  const { objetivo, distanciaKm, dataDoObjetivo } = respostas;
  const { ASSUNTOS } = textos;
  const comData = objetivo !== 'semObjetivo';
  const semDistancia = comData && distanciaKm === null;
  return [
    {
      assunto: 'objetivo',
      rotulo: ASSUNTOS.objetivo,
      valor: semDistancia
        ? textos.OPCOES_DE_OBJETIVO.find(({ valor }) => valor === objetivo)!.titulo
        : textos.objetivoSemMeta(respostas),
    },
    ...(comInicio
      ? [
          {
            assunto: 'datas' as const,
            rotulo: ASSUNTOS.datas,
            valor: textos.datasEmTexto(respostas, hoje),
          },
        ]
      : comData && dataDoObjetivo !== null
        ? [
            {
              assunto: 'data' as const,
              rotulo: ASSUNTOS.data,
              valor: textos.maiuscula(textos.dataCompleta(dataDoObjetivo, hoje)),
            },
          ]
        : []),
    {
      assunto: 'tempo',
      rotulo: objetivo === 'melhorarTempo' ? ASSUNTOS.tempoEMeta : ASSUNTOS.tempo,
      valor: textos.tempoEMeta(respostas),
    },
    { assunto: 'semana', rotulo: ASSUNTOS.semana, valor: textos.corridasEAtividades(respostas) },
    { assunto: 'corrida', rotulo: ASSUNTOS.corrida, valor: textos.corridaDeHoje(respostas) },
  ];
}

/**
 * A data de antes não cabe mais, e entrou a sugerida: o motivo vai com ela onde ela aparecer, qualquer que
 * seja a resposta que a trocou (RN-78).
 */
function porQueADataMudou(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
): string | null {
  const data = dataNaEdicao(estado, respostas, hoje);
  return data.tipo === 'naoCabe' ? textos.notaDaData(data, hoje) : null;
}

/** Nula sem plano: a tela é o setup. */
export function montarMudarOPlano(
  estado: Estado,
  contexto: Contexto,
  edicao: Edicao,
): TelaMudarOPlano | null {
  const { hoje } = contexto;
  const deAgora = respostasParaMudar(estado, hoje);
  if (!deAgora) return null;
  const { respostas } = edicao;
  const comInicio = !jaComecou(estado, hoje);
  const efeito = efeitoDa(estado, contexto, edicao);
  const doPlano = paraEscrever(estado, deAgora, hoje);
  const antes = escrever(
    { ...doPlano, metaSegundos: estado.plano!.respostas.metaSegundos },
    hoje,
    comInicio,
  );
  const agora = paraEscrever(estado, respostas, hoje);
  // A meta à vista é a que será gravada (P-270 da 002).
  const metaSegundos =
    efeito.tipo === 'nada'
      ? estado.plano!.respostas.metaSegundos
      : efeito.tipo === 'incompleta'
        ? // Sem uma distância que valha, não há de que ser a meta.
          efeito.erros.some(({ campo }) => campo === 'distanciaKm')
          ? null
          : agora.metaSegundos
        : efeito.depois.metaSegundos;
  const semanaMaisLeve = opcaoDaSemanaMaisLeve(estado, hoje);
  return {
    linhas: escrever({ ...agora, metaSegundos }, hoje, comInicio).map((linha) => {
      const valia = antes.find(({ assunto }) => assunto === linha.assunto)?.valor ?? null;
      const comum = {
        ...linha,
        antes: valia === linha.valor ? null : valia,
        nota:
          linha.assunto === 'corrida'
            ? notaDaCorridaDe(estado, respostas, hoje)
            : linha.assunto === 'data' || linha.assunto === 'datas'
              ? porQueADataMudou(estado, respostas, hoje)
              : null,
      };
      return {
        ...comum,
        destaque: linha.assunto === 'objetivo',
        rotuloDeAcessibilidade: textos.linhaFalada(comum),
      };
    }),
    semanaMaisLeve: {
      nome: semanaMaisLeve.nome,
      nota: edicao.mudou ? textos.MUDAR_O_PLANO.confirmeAntes : semanaMaisLeve.apoio,
      inativa: edicao.mudou || semanaMaisLeve.inativa,
    },
  };
}

// --- A tela do objetivo --------------------------------------------------------------------------

export interface TelaDoObjetivo {
  /** Falta a distância num plano que nunca teve uma. */
  readonly pedeDistancia: boolean;
  /** Nula em "Sem objetivo" e antes do início, em que as datas têm a tela delas. */
  readonly data: {
    /** "Domingo, 11 abr". Nulo enquanto falta a distância. */
    readonly escrita: string | null;
    readonly nota: string | null;
    readonly voltarPara: { readonly rotulo: string; readonly data: DataISO | undefined } | null;
    readonly valor: DataISO;
    readonly limites: { readonly min: DataISO; readonly max: DataISO };
  } | null;
  /** Nulo fora de "Melhorar o tempo". `escrito` nulo: não há tempo, e o app oferece. */
  readonly tempo: { readonly escrito: string | null; readonly meta: PassoDaMeta | null } | null;
  /** Os que a mudança criou e o prazo do objetivo, com as saídas. */
  readonly riscos: readonly AvisoDoPasso[];
  readonly erros: readonly ErroDoCampo[];
}

export function montarObjetivo(
  estado: Estado,
  contexto: Contexto,
  edicao: Edicao,
  metaDoPlano: number | null,
): TelaDoObjetivo {
  const { hoje } = contexto;
  const { respostas } = edicao;
  const efeito = efeitoDa(estado, contexto, edicao);
  const erros = efeito.tipo === 'incompleta' ? efeito.erros : [];
  const semDistancia = respostas.objetivo !== 'semObjetivo' && respostas.distanciaKm === undefined;
  const { tempoRecente } = respostas;
  return {
    pedeDistancia: semDistancia,
    data: jaComecou(estado, hoje) ? dataDoObjetivoNaTela(estado, hoje, edicao) : null,
    tempo:
      respostas.objetivo === 'melhorarTempo'
        ? {
            escrito: tempoRecente ? textos.tempoEmTexto(tempoRecente) : null,
            meta: montarMeta(respostas, hoje, metaDoPlano),
          }
        : null,
    riscos: efeito.tipo === 'nada' ? [] : riscosDaMudanca(estado, respostas, hoje),
    erros: erros
      .filter(({ campo }) => assuntoDoCampo(campo, estado, hoje) !== 'datas')
      // Sem distância não há data a sugerir: o que falta é uma coisa só.
      .filter(({ campo }) => !(semDistancia && campo === 'dataDoObjetivo'))
      .map((erro) => ({ campo: erro.campo, texto: textos.erroDoSetup(erro) })),
  };
}

/**
 * "Sua meta para 21,1 quilômetros, 2 horas, 6 minutos e 10 segundos.": a que a distância nova trouxe, para o
 * leitor de tela. Nula se não há meta à vista.
 */
export function metaFalada(
  { estado, contexto }: { readonly estado: Estado; readonly contexto: Contexto },
  { respostas }: Edicao,
): string | null {
  const doPlano = metaQueFica(estado, respostas, contexto);
  const meta = montarMeta(respostas, contexto.hoje, doPlano);
  return meta?.segundos == null
    ? null
    : textos.falar(`${meta.rotulo}, ${textos.tempo(meta.segundos)}.`);
}

function dataDoObjetivoNaTela(
  estado: Estado,
  hoje: DataISO,
  edicao: Edicao,
): TelaDoObjetivo['data'] {
  const { respostas } = edicao;
  const data = dataNaEdicao(estado, respostas, hoje);
  if (data.tipo === 'semData') return null;
  const limites = limitesNaEdicao(estado, respostas, hoje, edicao);
  const nota = textos.notaDaData(data, hoje);
  if (data.tipo === 'faltaDistancia') {
    return { escrita: null, nota, voltarPara: null, valor: limites.min, limites };
  }
  return {
    escrita: textos.maiuscula(textos.dataCompleta(data.data, hoje)),
    nota: data.tipo === 'sugerida' ? notaDoPrazo(data.prazo, respostas, hoje) : nota,
    voltarPara:
      data.tipo !== 'trocada'
        ? null
        : data.antes === null
          ? { rotulo: textos.PASSO_TEMPO.voltarASugestao, data: undefined }
          : { rotulo: textos.voltarParaAData(data.antes, hoje), data: data.antes },
    valor: data.data,
    limites,
  };
}

/** Risco que já havia com as respostas do plano não é notícia. O prazo é: a causa e a saída estão aqui. */
function riscosDaMudanca(
  estado: Estado,
  respostas: RespostasParciais,
  hoje: DataISO,
): AvisoDoPasso[] {
  const jaHavia = new Set(
    avisosDasRespostas(respostasParaMudar(estado, hoje) ?? {}, hoje).map(({ chave }) => chave),
  );
  return avisosDasRespostas(respostas, hoje).filter(
    ({ chave, passo }) => passo === 'datas' || !jaHavia.has(chave),
  );
}

// --- A prévia ------------------------------------------------------------------------------------

export interface TelaDaPrevia {
  readonly titulo: string;
  readonly apoio: readonly string[];
  readonly linhas: readonly (textos.LinhaDaPrevia & { readonly rotuloDeAcessibilidade: string })[];
  /** "Não muda: a data e as corridas por semana." Só quando recomeça. */
  readonly naoMuda: string | null;
  readonly riscos: readonly (textos.TextoDoRisco & { readonly assunto: Assunto })[];
  readonly dias: FolhaDaPrevia['dias'];
  /** Já havia pace, e ele muda: o que foi para o Apple Watch fica como estava (RN-68). */
  readonly copiaNoRelogio: string | null;
  readonly botao: string;
}

/** Nula em mudança de um treino só, que tem a folha dela. */
export function montarPreviaDoPlano(estado: Estado, previa: Previa): TelaDaPrevia | null {
  const { efeito, plano, hoje } = previa;
  if (!efeito || !plano) return null;
  const folha = montarPrevia(estado, previa);
  const recomeca = efeito.tipo === 'recomeca';
  const linhas: textos.LinhaDaPrevia[] = [
    ...efeito.mudou.map((campo) => ({
      ...textos.linhaDaResposta(campo, efeito.antes, efeito.depois, hoje),
      ...(campo === 'data'
        ? { nota: porQueADataMudou(estado, paraEditar(efeito.depois), hoje) }
        : null),
    })),
    ...textos.oQueATrocaCausa(plano).map(({ rotulo, antes, depois }) => ({
      rotulo,
      antes,
      valor: depois!,
      nota: rotulo === 'Maior longão' ? folha.notaDoLongao : null,
    })),
  ];
  return {
    titulo: textos.tituloDaPrevia(efeito, hoje),
    apoio: [
      recomeca ? apoioDoRecomeco(estado, efeito, hoje) : folha.apoio,
      folha.recuperacao,
      folha.pausa,
    ].filter((texto) => texto !== null),
    linhas: linhas.map((linha) => ({
      ...linha,
      rotuloDeAcessibilidade: textos.linhaFalada(linha),
    })),
    naoMuda: recomeca ? textos.oQueNaoMuda(efeito.naoMuda) : null,
    riscos: textos.juntarRiscos(previa.riscos, hoje).map((risco) => ({
      ...risco,
      assunto: assuntoDoRisco(
        previa.riscos.find((outro) => textos.tituloDoRisco(outro) === risco.titulo)!,
        estado,
        efeito.depois,
        hoje,
      ),
    })),
    dias: folha.dias,
    copiaNoRelogio: folha.copiaNoRelogio,
    botao: recomeca ? textos.botaoDoRecomeco(efeito) : folha.botao,
  };
}

function apoioDoRecomeco(
  estado: Estado,
  efeito: NonNullable<Previa['efeito']>,
  hoje: DataISO,
): string {
  const { faixa, dias } = pausaDeHoje(estado, hoje);
  // Quem disse que correu na pausa não ouve que não corre: o plano parte do que ela informou.
  const parou = faixa === FAIXA_DA_PAUSA.parada && !efeito.depois.corridaMaisLongaKm;
  return textos.apoioDoRecomeco(efeito, hoje, {
    diasParado: parou ? dias : null,
    jaCaminhava: caminhaAgora(estado, hoje),
    parteDoQueCorre: !parteDeLeveSemTeto(efeito.depois),
  });
}
