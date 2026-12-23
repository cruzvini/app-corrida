// O antes e o depois, num formato só: na folha, no registro e em "Mudar o plano" (2-ux.md, "Antes e
// depois" e "Mudanças no plano").
import {
  domingoDe,
  pausaDeHoje,
  prever,
  recuperacaoDoPlano,
  recusaDeDesfazer,
  segundaDe,
  somarDias,
  type Ajuste,
  type Contexto,
  type DataISO,
  type Descricao,
  type DiaMudado,
  type Estado,
  type Mudanca,
  type Pedido,
  type Plano,
  type Previa,
  type Treino,
  type TreinoNoDia,
} from '@app-corrida/rules-engine';

import type { DiaMudado as DiaMudadoDaTela, LadoDaMudanca } from '../../componentes/AntesEDepois';
import type { Corrida } from '../../componentes/tipos';
import * as textos from '../../textos';
import { caminhaNaSemana, FAIXA_DA_PAUSA } from './consultas';
import { corridaDoTreino } from './desenho';

/** O motor guarda só o resumo do treino: sem os blocos, o desenho é um trecho leve só. */
function corridaSemBlocos({ tipo, distanciaKm, duracaoMin }: TreinoNoDia): Corrida | null {
  if (textos.ehAtividade(tipo)) return null;
  return tipo === 'corridaECaminhada'
    ? { porTempo: true, trechos: [{ esforco: 'leve', tamanho: duracaoMin ?? 0 }] }
    : { trechos: [{ esforco: 'leve', tamanho: distanciaKm ?? 0 }] };
}

function treinosDe(planos: readonly (Plano | null)[]): Treino[] {
  return planos.flatMap((plano) => plano?.semanas.flatMap(({ treinos }) => treinos ?? []) ?? []);
}

/** Acha os blocos de um resumo entre os treinos conhecidos, se ele ainda tem o mesmo conteúdo. */
function desenhista(conhecidos: readonly Treino[]) {
  return (resumo: TreinoNoDia): Corrida | null => {
    const igual = conhecidos.find(
      ({ tipo, distanciaKm, duracaoMin }) =>
        tipo === resumo.tipo &&
        distanciaKm === resumo.distanciaKm &&
        // Fora da corrida e caminhada, a duração é só estimada, e muda com o pace.
        (tipo !== 'corridaECaminhada' || duracaoMin === resumo.duracaoMin),
    );
    return igual ? corridaDoTreino(igual) : corridaSemBlocos(resumo);
  };
}

export function diasMudados(
  dias: readonly DiaMudado[],
  hoje: DataISO,
  conhecidos: readonly Treino[],
): DiaMudadoDaTela[] {
  const desenhar = desenhista(conhecidos);
  const lado = (treinos: readonly TreinoNoDia[], data: DataISO): LadoDaMudanca => {
    const corrida = treinos.find(
      ({ tipo, situacao }) => textos.ehCorrida(tipo) && situacao !== 'naoFeito',
    );
    return {
      texto: textos.treinosDoLado(treinos, data, hoje),
      corrida: corrida ? desenhar(corrida) : null,
    };
  };
  return dias.map((dia) => {
    const antes = lado(dia.antes, dia.data);
    const depois = lado(dia.depois, dia.data);
    return {
      chave: dia.data,
      dia: textos.maiuscula(textos.diaCurto(dia.data)),
      numero: textos.numeroDoDia(dia.data),
      antes,
      depois: antes.texto === depois.texto ? null : depois,
      rotuloDeAcessibilidade: textos.diaMudadoFalado(dia, hoje),
    };
  });
}

/** O registro de um plano novo guarda só os dias da semana em que ele começou, para caber na lista. */
function diasDoRegistro(
  dias: readonly DiaMudado[],
  { tipo }: Descricao,
  quando: DataISO,
): readonly DiaMudado[] {
  return tipo === 'planoNovo' ? dias.filter(({ data }) => data <= domingoDe(quando)) : dias;
}

/** De onde vêm os blocos do antes e do depois: o plano de agora, o anterior e o de uma prévia. */
function treinosConhecidos(estado: Estado, outro: Plano | null = null): Treino[] {
  return treinosDe([estado.plano, estado.retorno?.plano ?? null, outro, ...estado.anteriores]);
}

// --- Prévia --------------------------------------------------------------------------------------

export interface GrupoDeDiasMudados {
  readonly chave: string;
  /** "Esta semana" e "Semana que vem", em data nova e plano novo. Nulo nas outras mudanças. */
  readonly titulo: string | null;
  readonly dias: readonly DiaMudadoDaTela[];
}

/** "Mudar a data": o que a pessoa sente primeiro vem primeiro (P-72). */
export interface EfeitoDaDataNova {
  /** "Esta semana e a próxima: 5 dias mudam". */
  readonly dias: string;
  /** O plano inteiro e, depois de uma pausa, por que os treinos continuam leves. */
  readonly linhas: readonly string[];
}

export interface FolhaDaPrevia {
  /** Só em "O que muda": "Vale a partir de hoje. …" ou "O plano continua de onde está. …" */
  readonly apoio: string | null;
  /** Plano novo logo depois de um objetivo: quantas semanas são leves, e por quê (RN-41). */
  readonly recuperacao: string | null;
  /** "Limiar 8 km foi de quarta para sexta". */
  readonly titulo: string;
  /** Uma frase por ajuste que o plano fez para caber. */
  readonly ajustes: readonly string[];
  readonly dias: readonly GrupoDeDiasMudados[];
  /** "Nenhum outro treino muda.", no lugar dos dias. */
  readonly nadaMais: string | null;
  readonly linhasDoPlano: readonly textos.LinhaDoPlano[];
  readonly dataNova: EfeitoDaDataNova | null;
  readonly riscos: readonly textos.TextoDoRisco[];
  /** "Fazer na sexta", com o dia para prever de novo. */
  readonly diaMelhor: { readonly rotulo: string; readonly data: DataISO } | null;
  readonly botao: string;
}

/** Os dias que mudam, separados por semana. Semana sem dia não tem título. */
function porSemana(dias: readonly DiaMudadoDaTela[], hoje: DataISO): GrupoDeDiasMudados[] {
  const nomes = new Map([
    [segundaDe(hoje), textos.PLANO.estaSemana],
    [somarDias(segundaDe(hoje), 7), textos.PLANO.semanaQueVem],
  ]);
  return [...new Set(dias.map(({ chave }) => segundaDe(chave)))].map((segunda) => ({
    chave: segunda,
    // Plano que ainda não começou: os dias podem ser de mais longe.
    titulo: nomes.get(segunda) ?? `Semana de ${textos.intervalo(segunda, domingoDe(segunda))}`,
    dias: dias.filter(({ chave }) => segundaDe(chave) === segunda),
  }));
}

function efeitoDaDataNova(
  estado: Estado,
  hoje: DataISO,
  medidas: NonNullable<Previa['plano']>,
  mudam: number,
): EfeitoDaDataNova {
  const { dias, faixa } = pausaDeHoje(estado, hoje);
  const comCaminhada = caminhaNaSemana(estado, hoje);
  // Na corrida e caminhada, menos de 14 dias parado não muda a etapa (RN-40).
  const pesou =
    faixa >= (comCaminhada ? FAIXA_DA_PAUSA.longaoMenor : FAIXA_DA_PAUSA.semTreinoForte);
  const parada = faixa === FAIXA_DA_PAUSA.parada;
  return {
    dias: textos.diasQueMudam(mudam, comecou(estado, hoje)),
    linhas: [
      ...textos.linhasDaDataNova(medidas),
      ...(pesou ? [textos.notaDaPausa(dias, { parada, comCaminhada })] : []),
    ],
  };
}

const comecou = ({ plano }: Estado, hoje: DataISO) => hoje >= plano!.respostas.inicio;

export function montarPrevia(estado: Estado, previa: Previa): FolhaDaPrevia {
  const { hoje, descricao, pedido, plano } = previa;
  const dia = textos.diaDeAgora(hoje);
  const novo = pedido.tipo === 'planoNovo' ? pedido.plano : null;
  const conhecidos = treinosConhecidos(estado, novo);
  // Se o próprio treino virou leve para caber, os dias mostram isso.
  const bastaConfirmar = previa.soOProprioTreino && previa.ajustes.length === 0;
  const mudaOPlano = plano !== null;
  const dias = bastaConfirmar ? [] : diasMudados(previa.dias, hoje, conhecidos);
  // Num plano refeito, só interessa o dia em que a pessoa vê diferença; e o número é o das linhas.
  const queMudam = mudaOPlano ? dias.filter(({ depois }) => depois) : dias;
  const ehDataNova = descricao.tipo === 'mudarData';
  const recuperacao = novo && recuperacaoDoPlano(novo);
  return {
    apoio: novo
      ? textos.apoioDoPlanoNovo(novo.respostas.inicio, hoje)
      : ehDataNova
        ? textos.apoioDaDataNova(queMudam.length > 0, comecou(estado, hoje))
        : null,
    recuperacao: recuperacao && textos.notaDaRecuperacao(recuperacao),
    titulo: textos.tituloDaMudanca(descricao, hoje),
    ajustes: previa.ajustes.map((ajuste) => textos.fraseDoAjuste(ajuste, dia)),
    dias: mudaOPlano
      ? porSemana(queMudam, hoje)
      : queMudam.length > 0
        ? [{ chave: 'dias', titulo: null, dias: queMudam }]
        : [],
    nadaMais: bastaConfirmar ? textos.NADA_MAIS_MUDA : null,
    // Com data nova, semanas e maior longão estão em `dataNova`, com o que não muda.
    linhasDoPlano: plano
      ? textos
          .linhasDoPlano(plano, hoje, descricao.tipo)
          .filter(({ rotulo }) => !ehDataNova || rotulo === 'Data')
      : [],
    dataNova: plano && ehDataNova ? efeitoDaDataNova(estado, hoje, plano, queMudam.length) : null,
    riscos: textos.juntarRiscos(previa.riscos, hoje),
    diaMelhor:
      previa.diaMelhor === null
        ? null
        : { rotulo: textos.botaoDoDiaMelhor(previa.diaMelhor, hoje), data: previa.diaMelhor },
    botao: textos.botaoDaMudanca(descricao, hoje),
  };
}

// --- Registro ------------------------------------------------------------------------------------

export interface MudancaDaLista {
  readonly id: string;
  readonly frase: string;
  /** "Você mudou, hoje às 7:42" ou "Ajuste da semana, segunda, 4 jan". */
  readonly autoria: string;
  /** Por que mudou: o texto do aviso ou os ajustes que o plano fez. */
  readonly motivo: readonly string[];
  readonly dias: readonly DiaMudadoDaTela[];
  readonly linhasDoPlano: readonly textos.LinhaDoPlano[];
  /** "Desfeita hoje às 8:10". */
  readonly desfeita: string | null;
  readonly podeDesfazer: boolean;
  /** "Não dá mais para desfazer: um dia afetado já passou." */
  readonly recusa: string | null;
}

export interface TelaMudancas {
  readonly mudancas: readonly MudancaDaLista[];
  readonly nota: string | null;
}

function motivoDe({ descricao, ajustes, dias }: Mudanca, hoje: DataISO): string[] {
  const dia = textos.diaDoRegistro(hoje);
  if (descricao.tipo === 'ajusteDaSemana') {
    const comCaminhada = dias.some(({ depois }) =>
      depois.some(({ tipo }) => tipo === 'corridaECaminhada'),
    );
    return [textos.textoDoAjuste(descricao.motivos, { hoje, dia, comCaminhada })];
  }
  return ajustes.map((ajuste: Ajuste) => textos.fraseDoAjuste(ajuste, dia));
}

/** Da mais nova à mais antiga. Só a primeira pode ser desfeita (RN-47). */
export function montarMudancas(estado: Estado, { hoje }: Contexto): TelaMudancas {
  const conhecidos = treinosConhecidos(estado);
  const recusa = recusaDeDesfazer(estado, hoje);
  const mudancas = estado.mudancas.map((mudanca, i): MudancaDaLista => {
    const { desfeitaEm } = mudanca;
    const ultima = i === 0 && desfeitaEm === null;
    return {
      id: mudanca.id,
      frase: textos.fraseDaMudanca(mudanca.descricao, hoje, textos.diaDoRegistro(hoje)),
      autoria: textos.autoriaDaMudanca(mudanca, hoje),
      motivo: motivoDe(mudanca, hoje),
      dias: diasMudados(
        diasDoRegistro(mudanca.dias, mudanca.descricao, mudanca.data),
        hoje,
        conhecidos,
      ),
      linhasDoPlano: mudanca.plano
        ? textos.linhasDoPlano(mudanca.plano, hoje, mudanca.descricao.tipo)
        : [],
      desfeita: desfeitaEm === null ? null : `Desfeita ${textos.quando(desfeitaEm, hoje)}`,
      podeDesfazer: ultima && recusa === null,
      recusa:
        ultima && recusa !== null && recusa !== 'semMudanca' ? textos.textoDaRecusa(recusa) : null,
    };
  });
  return { mudancas, nota: mudancas.length > 0 ? textos.SO_A_MAIS_RECENTE : null };
}

/** "Pronto. Limiar 8 km foi de quarta para sexta." Nula se a mudança já foi desfeita. */
export function montarConfirmacao(
  estado: Estado,
  { hoje }: Contexto,
  id: string | null,
): { readonly texto: string; readonly podeDesfazer: boolean } | null {
  const mudanca = estado.mudancas.find((outra) => outra.id === id);
  if (!mudanca || mudanca.desfeitaEm !== null) return null;
  const recuperacao =
    mudanca.descricao.tipo === 'planoNovo' && estado.plano
      ? recuperacaoDoPlano(estado.plano)
      : null;
  return {
    texto: [
      `Pronto. ${textos.fraseDaMudanca(mudanca.descricao, hoje)}`,
      ...(recuperacao ? [textos.notaDaRecuperacao(recuperacao)] : []),
    ].join(' '),
    podeDesfazer: estado.mudancas[0] === mudanca && recusaDeDesfazer(estado, hoje) === null,
  };
}

/** Uma mudança pedida, ainda sem valer: a prévia para confirmar e o que a folha mostra. */
export type MudancaPrevista =
  | { readonly ok: true; readonly previa: Previa; readonly folha: FolhaDaPrevia }
  | { readonly ok: false; readonly recusa: string };

export function preverMudanca(estado: Estado, contexto: Contexto, pedido: Pedido): MudancaPrevista {
  const previa = prever(estado, pedido, contexto);
  return previa.ok
    ? { ok: true, previa: previa.valor, folha: montarPrevia(estado, previa.valor) }
    : { ok: false, recusa: textos.textoDaRecusa(previa.erro) };
}
