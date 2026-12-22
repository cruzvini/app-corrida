// O antes e o depois, num formato só: na folha, no registro e em "Mudar o plano" (2-ux.md, "Antes e
// depois" e "Mudanças no plano").
import {
  domingoDe,
  prever,
  recusaDeDesfazer,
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
        duracaoMin === resumo.duracaoMin,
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

/** O plano novo muda todos os dias daqui em diante: mostra só os da semana em que ele começa. */
function diasQueContam(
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

export interface FolhaDaPrevia {
  /** Plano novo: "Vale a partir de hoje. …". Data nova: "A semana atual não muda." */
  readonly apoio: string | null;
  /** "Limiar 8 km foi de quarta para sexta". */
  readonly titulo: string;
  /** Uma frase por ajuste que o plano fez para caber. */
  readonly ajustes: readonly string[];
  readonly dias: readonly DiaMudadoDaTela[];
  /** "Nenhum outro treino muda.", no lugar dos dias. */
  readonly nadaMais: string | null;
  readonly linhasDoPlano: readonly textos.LinhaDoPlano[];
  /** Só em "Mudar a data": inclui o que não muda. */
  readonly linhasDaData: readonly string[];
  readonly riscos: readonly textos.TextoDoRisco[];
  /** "Fazer na sexta", com o dia para prever de novo. */
  readonly diaMelhor: { readonly rotulo: string; readonly data: DataISO } | null;
  readonly botao: string;
}

export function montarPrevia(estado: Estado, previa: Previa): FolhaDaPrevia {
  const { hoje, descricao, pedido, plano } = previa;
  const dia = textos.diaDeAgora(hoje);
  const novo = pedido.tipo === 'planoNovo' ? pedido.plano : null;
  const conhecidos = treinosConhecidos(estado, novo);
  // Se o próprio treino virou leve para caber, os dias mostram isso.
  const bastaConfirmar = previa.soOProprioTreino && previa.ajustes.length === 0;
  return {
    apoio: novo
      ? textos.apoioDoPlanoNovo(novo.respostas.inicio, hoje)
      : descricao.tipo === 'mudarData'
        ? textos.SEMANA_ATUAL_NAO_MUDA
        : null,
    titulo: textos.tituloDaMudanca(descricao, hoje),
    ajustes: previa.ajustes.map((ajuste) => textos.fraseDoAjuste(ajuste, dia)),
    dias: bastaConfirmar
      ? []
      : diasMudados(diasQueContam(previa.dias, descricao, hoje), hoje, conhecidos),
    nadaMais: bastaConfirmar ? textos.NADA_MAIS_MUDA : null,
    linhasDoPlano: plano ? textos.linhasDoPlano(plano, hoje) : [],
    linhasDaData: plano && descricao.tipo === 'mudarData' ? textos.linhasDaDataNova(plano) : [],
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

function motivoDe({ descricao, ajustes }: Mudanca, hoje: DataISO): string[] {
  if (descricao.tipo === 'ajusteDaSemana') return [textos.textoDoAjuste(descricao.motivos, hoje)];
  const dia = textos.diaDoRegistro(hoje);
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
        diasQueContam(mudanca.dias, mudanca.descricao, mudanca.data),
        hoje,
        conhecidos,
      ),
      linhasDoPlano: mudanca.plano ? textos.linhasDoPlano(mudanca.plano, hoje) : [],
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
  return {
    texto: `Pronto. ${textos.fraseDaMudanca(mudanca.descricao, hoje)}`,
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
