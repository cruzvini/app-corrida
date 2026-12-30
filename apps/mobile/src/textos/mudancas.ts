// O que muda e o que mudou no plano, em frases (2-ux.md, "Mudar treino" e "Frases das mudanças"). Cada
// tipo de mudança tem duas: no presente, antes de confirmar, e no passado, na confirmação, no detalhe e
// no registro (ADR 0276).
import type {
  Ajuste,
  DataISO,
  Descricao,
  DiaMudado,
  MedidaDoPlano,
  Mudanca,
  TreinoNoDia,
} from '@app-corrida/rules-engine';

import { tituloDoAjuste } from './avisos';
import { dataCompleta, dataCurta, diaEmFrase, quando } from './datas';
import { falar } from './falar';
import { contar, distancia, faixaDePace, lista, maiuscula, NBSP, tempo } from './formatos';
import { NOME_DO_TIPO, nomeDoTreino, tipoNaFrase, treinoFalado, treinoNaFrase } from './treinos';
import { objetivoEmTexto, tempoEmTexto } from './setup';
import { PASSO_TEMPO, PERFIL } from './telas';

/** Como dizer um dia. No registro vai sempre a data, porque "ontem" muda de sentido depois. */
export type DizerODia = (data: DataISO) => string;

export const diaDeAgora =
  (hoje: DataISO): DizerODia =>
  (data) =>
    diaEmFrase(data, hoje);

export const diaDoRegistro =
  (hoje: DataISO): DizerODia =>
  (data) =>
    dataCompleta(data, hoje);

/** Depois de confirmar: "Leve 5 km foi de sexta para sábado." */
export function fraseDaMudanca(
  descricao: Descricao,
  hoje: DataISO,
  dia = diaDeAgora(hoje),
): string {
  switch (descricao.tipo) {
    case 'mover':
      return `${nomeDoTreino(descricao.treino)} foi de ${dia(descricao.de)} para ${dia(descricao.para)}.`;
    case 'trocar':
      return `${nomeDoTreino(descricao.treino)} e ${treinoNaFrase(descricao.com)} trocaram de dia.`;
    case 'tirar':
      return `${nomeDoTreino(descricao.treino)} de ${dia(descricao.data)} saiu do plano.`;
    case 'encaixar':
      return `${nomeDoTreino(descricao.treino)} passou de ${dia(descricao.de)} para ${dia(descricao.para)}, no lugar de ${treinoNaFrase(descricao.noLugarDe)}.`;
    case 'semanaMaisLeve':
      return `A semana${NBSP}${descricao.semana} ficou mais leve.`;
    case 'mudarData':
      return `O objetivo passou para ${dataCurta(descricao.para, hoje)}.`;
    case 'mudarRitmo':
      return fraseDoRitmo(descricao, hoje);
    case 'planoNovo':
      if (descricao.data === null || descricao.distanciaKm === null) {
        return 'Plano novo, sem data final.';
      }
      return `Plano novo: ${distancia(descricao.distanciaKm)} até ${dataCurta(descricao.data, hoje)}.`;
    case 'ajusteDaSemana':
      return `${tituloDoAjuste(descricao.motivos, dia)}.`;
  }
}

/** "O tempo recente agora é 5 km em 28:00. A meta agora é 55:40." */
function fraseDoRitmo(
  { tempo: tempoNovo, meta, data }: Extract<Descricao, { tipo: 'mudarRitmo' }>,
  hoje: DataISO,
): string {
  return [
    tempoNovo &&
      (tempoNovo.para
        ? `O tempo recente agora é ${tempoEmTexto(tempoNovo.para)}.`
        : 'O tempo recente saiu do plano.'),
    meta && `A meta agora é ${tempo(meta.para)}.`,
    data && `O objetivo passou para ${dataCurta(data.para, hoje)}.`,
  ]
    .filter(Boolean)
    .join(' ');
}

/** Antes de confirmar, no título da folha: "Leve 5 km vai de sexta para sábado" (RN-118). */
export function tituloDaPreviaDaMudanca(descricao: Descricao, hoje: DataISO): string {
  const dia = diaDeAgora(hoje);
  switch (descricao.tipo) {
    case 'mover':
      return `${nomeDoTreino(descricao.treino)} vai de ${dia(descricao.de)} para ${dia(descricao.para)}`;
    case 'trocar':
      return `${nomeDoTreino(descricao.treino)} e ${treinoNaFrase(descricao.com)} trocam de dia`;
    case 'tirar':
      return `${nomeDoTreino(descricao.treino)} de ${dia(descricao.data)} sai do plano`;
    case 'encaixar':
      return `${nomeDoTreino(descricao.treino)} passa de ${dia(descricao.de)} para ${dia(descricao.para)}, no lugar de ${treinoNaFrase(descricao.noLugarDe)}`;
    case 'semanaMaisLeve':
      return `A semana${NBSP}${descricao.semana} fica mais leve`;
    case 'mudarData':
      return objetivoPassaPara(descricao.para, hoje);
    case 'mudarRitmo':
      return ritmoAntesDeConfirmar(descricao, hoje);
    // Estas duas não dizem que algo já aconteceu, ou o app já fez: a frase é uma só.
    case 'planoNovo':
    case 'ajusteDaSemana':
      return fraseDaMudanca(descricao, hoje).replace(/\.$/, '');
  }
}

const objetivoPassaPara = (data: DataISO, hoje: DataISO) =>
  `O objetivo passa para ${dataCurta(data, hoje)}`;

/** "O tempo recente passa a ser 5 km em 28:00. A meta passa a ser 55:40" */
function ritmoAntesDeConfirmar(
  { tempo: tempoNovo, meta, data }: Extract<Descricao, { tipo: 'mudarRitmo' }>,
  hoje: DataISO,
): string {
  return [
    tempoNovo &&
      (tempoNovo.para
        ? `O tempo recente passa a ser ${tempoEmTexto(tempoNovo.para)}`
        : 'O tempo recente sai do plano'),
    meta && `A meta passa a ser ${tempo(meta.para)}`,
    data && objetivoPassaPara(data.para, hoje),
  ]
    .filter(Boolean)
    .join('. ');
}

/** O que o plano fez sozinho para a mudança caber (RN-42.3). */
export function fraseDoAjuste(ajuste: Ajuste, dia: DizerODia): string {
  if (ajuste.tipo === 'pernaMudouDeDia') {
    return `${NOME_DO_TIPO[ajuste.treino.tipo]} vai para ${dia(ajuste.para)}, para não pesar antes do ${tipoNaFrase(ajuste.antesDe.tipo)}.`;
  }
  const motivo =
    ajuste.motivo === 'puxadosSeguidos'
      ? 'para não ter dois treinos puxados seguidos'
      : 'para não ser puxado com as pernas cansadas';
  return `${NOME_DO_TIPO[ajuste.treino.tipo]} de ${dia(ajuste.data)} vira leve, com a mesma distância, ${motivo}.`;
}

/** "Você mudou, hoje às 7:42" ou "Ajuste da semana, segunda, 4 jan". */
export function autoriaDaMudanca(
  { automatica, quando: instante, data }: Pick<Mudanca, 'automatica' | 'quando' | 'data'>,
  hoje: DataISO,
): string {
  return automatica
    ? `Ajuste da semana, ${dataCompleta(data, hoje)}`
    : `Você mudou, ${quando(instante, hoje)}`;
}

// --- Antes e depois ------------------------------------------------------------------------------

const valem = (treinos: readonly TreinoNoDia[]) =>
  treinos.filter(({ situacao }) => situacao !== 'naoFeito');

/**
 * Um dia, antes ou depois: "Leve 5 km e inferiores". Treino não feito não entra, porque deixou de
 * valer; se só sobrou ele, o dia que passou diz "Não feito", e o que vem, "Descanso".
 */
export function treinosDoLado(
  treinos: readonly TreinoNoDia[],
  data: DataISO,
  hoje: DataISO,
): string {
  const doDia = valem(treinos);
  if (doDia.length > 0) {
    return maiuscula(lista(doDia.map(treinoNaFrase)));
  }
  return treinos.length > 0 && data < hoje ? 'Não feito' : 'Descanso';
}

function ladoFalado(treinos: readonly TreinoNoDia[], data: DataISO, hoje: DataISO): string {
  const doDia = valem(treinos);
  return doDia.length > 0
    ? lista(doDia.map(treinoFalado))
    : treinosDoLado(treinos, data, hoje).toLocaleLowerCase('pt-BR');
}

/** "Quarta, 6 de janeiro. Antes: limiar, 8 quilômetros. Depois: descanso". */
export function diaMudadoFalado({ data, antes, depois }: DiaMudado, hoje: DataISO): string {
  const dia = falar(maiuscula(dataCompleta(data, hoje)));
  return `${dia}. Antes: ${ladoFalado(antes, data, hoje)}. Depois: ${ladoFalado(depois, data, hoje)}`;
}

export interface LinhaDoPlano {
  readonly rotulo: string;
  readonly antes: string;
  /** Nulo quando não muda. */
  readonly depois: string | null;
  /** Embaixo do valor, na prévia. */
  readonly nota?: string;
}

const longaoEmTexto = ({ maiorLongaoKm }: MedidaDoPlano): string =>
  maiorLongaoKm === null ? 'Sem longão' : distancia(maiorLongaoKm);

const paceDoLeveEmTexto = ({ paceDoLeve }: MedidaDoPlano): string =>
  paceDoLeve ? faixaDePace(paceDoLeve) : 'Sem pace';

/** O que a troca causa no plano inteiro, na prévia: o pace, as semanas até o objetivo e o longão. */
export function oQueATrocaCausa({ antes, depois }: NonNullable<Mudanca['plano']>): LinhaDoPlano[] {
  const linha = (rotulo: string, dizer: (medida: MedidaDoPlano) => string) => ({
    rotulo,
    antes: dizer(antes),
    depois: dizer(depois),
  });
  // Com a mesma data, faltam as mesmas semanas. Sem data de um dos lados, a linha "Data" já diz.
  const comSemanas =
    antes.semanas !== null && depois.semanas !== null && antes.data !== depois.data;
  return [
    linha('Pace do leve', paceDoLeveEmTexto),
    ...(comSemanas
      ? [linha('Semanas até o objetivo', ({ semanas }) => contar(semanas!, 'semana'))]
      : []),
    linha('Maior longão', longaoEmTexto),
  ].filter(({ antes: de, depois: para }) => de !== para);
}

/** No registro: só o que muda no plano inteiro, com antes e depois. */
export function linhasDoPlano(
  { antes, depois }: NonNullable<Mudanca['plano']>,
  hoje: DataISO,
  tipo: Descricao['tipo'],
): LinhaDoPlano[] {
  const data = (medida: MedidaDoPlano) =>
    medida.data === null ? 'Sem data final' : maiuscula(dataCompleta(medida.data, hoje));
  const semanas = ({ semanas: total }: MedidaDoPlano) => contar(total!, 'semana');

  const linha = (rotulo: string, dizer: (medida: MedidaDoPlano) => string): LinhaDoPlano => {
    const [de, para] = [dizer(antes), dizer(depois)];
    return { rotulo, antes: de, depois: de === para ? null : para };
  };
  // Sem objetivo de um dos lados, a linha "Data" já diz. Com a mesma data faltam as mesmas semanas,
  // mesmo num registro antigo, que contava o plano trocado desde o início dele (P-99).
  const comSemanas =
    antes.semanas !== null &&
    depois.semanas !== null &&
    (tipo !== 'planoNovo' || antes.data !== depois.data);
  if (tipo === 'mudarRitmo') {
    return [
      linha('Data', data),
      linha('Tempo recente', ({ tempoRecente }) =>
        tempoRecente ? tempoEmTexto(tempoRecente) : PERFIL.semTempo,
      ),
      linha('Pace do leve', paceDoLeveEmTexto),
      linha('Meta', ({ metaSegundos }) => (metaSegundos ? tempo(metaSegundos) : 'Sem meta')),
      linha('Maior longão', longaoEmTexto),
    ].filter(({ depois: novo }) => novo !== null);
  }
  return [
    linha('Objetivo', objetivoEmTexto),
    linha('Data', data),
    ...(comSemanas
      ? [linha(tipo === 'planoNovo' ? 'Semanas até o objetivo' : 'Semanas', semanas)]
      : []),
    linha('Maior longão', longaoEmTexto),
  ].filter(({ depois: novo }) => novo !== null);
}

/** "Mudar a data": quantos dias já detalhados mudam. É o que a pessoa sente primeiro (P-72). */
export function diasQueMudam(quantos: number, comecou: boolean): string {
  // Antes do início, os dias detalhados são os das duas primeiras semanas do plano.
  const onde = comecou ? 'Esta semana e a próxima' : 'Primeiras semanas';
  if (quantos === 0) return `${onde}: sem mudança`;
  return `${onde}: ${contar(quantos, 'dia')} ${quantos === 1 ? 'muda' : 'mudam'}`;
}

/** Com 7 dias ou mais sem correr: por que a data nova não traz de volta os treinos fortes (P-75). */
export function notaDaPausa(
  dias: number,
  { parada, comCaminhada }: { parada: boolean; comCaminhada: boolean },
): string {
  const faz = `Faz ${contar(dias, 'dia')} desde a sua última corrida`;
  if (parada) {
    const treinos = comCaminhada ? 'de corrida e caminhada' : `leves, de 3${NBSP}km`;
    return `${faz}. Até você recomeçar, os treinos são ${treinos}.`;
  }
  return `${faz}, então esta semana continua ${comCaminhada ? 'numa etapa anterior' : 'sem treino forte'}.`;
}

/** "Mudar a data": o plano inteiro, inclusive o que não muda. */
export function linhasDaDataNova({ antes, depois }: NonNullable<Mudanca['plano']>): string[] {
  const linhas: string[] = [];
  if (antes.semanas !== null && depois.semanas !== null) {
    linhas.push(
      antes.semanas === depois.semanas
        ? `Plano: ${contar(depois.semanas, 'semana')}, sem mudança`
        : `Plano: ${antes.semanas} para ${contar(depois.semanas, 'semana')}`,
    );
  }
  if (antes.maiorLongaoKm !== null && depois.maiorLongaoKm !== null) {
    linhas.push(
      antes.maiorLongaoKm === depois.maiorLongaoKm
        ? `Maior longão: ${distancia(depois.maiorLongaoKm)}, sem mudança`
        : `Maior longão: ${distancia(antes.maiorLongaoKm).replace(`${NBSP}km`, '')} para ${distancia(depois.maiorLongaoKm)}`,
    );
  }
  return linhas;
}

// --- Tempo recente e meta com o plano em andamento (RN-68) ---------------------------------------

/**
 * "As corridas que faltam ganham pace. Os dias e as distâncias não mudam." O título já diz que o plano
 * continua. A segunda frase só aparece quando nenhum dia, nem dos que ainda vêm, muda (UX-30).
 */
export function apoioDoRitmo(
  { antes, depois }: NonNullable<Mudanca['plano']>,
  { comCaminhada, mudaDistancia }: { comCaminhada: boolean; mudaDistancia: boolean },
): string | null {
  const lento = depois.tempoRecente !== null && depois.paceDoLeve === null;
  if (comCaminhada) return lento ? PASSO_TEMPO.leveSemPace : PASSO_TEMPO.notaDaCaminhada;
  const mudouOTempo = JSON.stringify(antes.tempoRecente) !== JSON.stringify(depois.tempoRecente);
  const igual = JSON.stringify(antes.paceDoLeve) === JSON.stringify(depois.paceDoLeve);
  const pace = !antes.paceDoLeve
    ? 'ganham pace'
    : depois.paceDoLeve
      ? 'mudam de pace'
      : 'ficam sem pace, com o esforço e a zona';
  // Só com outra meta, o leve continua com o pace de antes, e "as corridas mudam" não seria verdade.
  const primeira =
    lento && mudouOTempo
      ? PASSO_TEMPO.leveSemPace
      : igual
        ? null
        : `As corridas que faltam ${pace}.`;
  const partes = [primeira, mudaDistancia ? null : 'Os dias e as distâncias não mudam.'];
  return partes.filter(Boolean).join(' ') || null;
}

/** Embaixo de "Maior longão", só quando a causa é o ritmo, que mudou o teto dele em horas (RN-68). */
export function notaDoLongaoComRitmo(temTempo: boolean): string {
  return `O longão tem um limite de horas, que passa a usar o ${temTempo ? 'seu ritmo' : 'ritmo do seu nível'}.`;
}

// --- Folhas --------------------------------------------------------------------------------------

/** Embaixo de "Mudar a data do objetivo", nas folhas. */
export const APOIO_DA_DATA_NOVA = 'O plano continua de onde está e se ajusta à data nova.';

/** Na prévia, quando só a data mudou. O título já diz que o plano continua. */
export function apoioDaDataNova(mudam: boolean, comecou: boolean): string {
  return mudam
    ? 'Os dias abaixo mudam.'
    : `${comecou ? 'Esta semana e a próxima' : 'As primeiras semanas'} não mudam.`;
}

/** Somado à confirmação de um plano novo que não começa hoje. */
export const ELE_COMECA_AMANHA = 'Ele começa amanhã.';

export const NAO_SALVOU = 'Não consegui salvar. Tente de novo.';
export const NADA_MAIS_MUDA = 'Nenhum outro treino muda.';
export const O_DIA_VIROU = 'O dia virou. Confira antes de confirmar.';
export const FEITO_E_DESFEITA = 'Feito. A mudança que ele tinha causado foi desfeita.';
export const SEM_MUDANCAS = {
  noPlano: 'Nenhuma mudança até agora.',
  titulo: 'Nenhuma mudança até agora',
  texto: 'Quando você mudar um treino ou o plano se ajustar, o antes e o depois ficam aqui.',
} as const;
export const SO_A_MAIS_RECENTE = 'Só a mudança mais recente pode ser desfeita.';

function botaoDoRitmo({
  tempo: tempoNovo,
  meta,
  data,
}: Extract<Descricao, { tipo: 'mudarRitmo' }>): string {
  if ([tempoNovo, meta, data].filter(Boolean).length > 1) return 'Confirmar as mudanças';
  if (tempoNovo) return tempoNovo.para ? 'Usar este tempo' : 'Tirar o tempo';
  return 'Usar esta meta';
}

/** "Mudar para sexta", "Passar para sexta". */
export function botaoDaMudanca(descricao: Descricao, hoje: DataISO): string {
  switch (descricao.tipo) {
    case 'mover':
    case 'trocar':
      return `Mudar para ${diaEmFrase(descricao.para, hoje)}`;
    case 'encaixar':
      return `Passar para ${diaEmFrase(descricao.para, hoje)}`;
    case 'tirar':
      return 'Tirar este treino';
    case 'semanaMaisLeve':
      return 'Deixar mais leve';
    case 'mudarData':
      return `Mudar para ${dataCurta(descricao.para, hoje)}`;
    case 'mudarRitmo':
      return botaoDoRitmo(descricao);
    case 'planoNovo':
    case 'ajusteDaSemana':
      return 'Confirmar o plano novo';
  }
}
