// As semanas em palavras: rótulo, fases e a lista do plano inteiro (2-ux.md, "Rótulo da semana" e
// "Plano").
import type {
  DataISO,
  Fase,
  RotuloDaSemana,
  Semana,
  SemanaDaFaixa,
  TipoDeDiaDaFaixa,
  VolumeDaSemana,
} from '@app-corrida/rules-engine';

import { dataCompleta, dataCurta, intervalo } from './datas';
import { contar, distancia, minutos, NBSP, numero } from './formatos';

const FASE_NO_ROTULO: Readonly<Record<Fase, string>> = {
  base: 'fase de base',
  construcao: 'fase de construção',
  especifica: 'fase específica',
  polimento: 'polimento',
};

/** A descarga e a que vem depois de um objetivo pedem o mesmo da pessoa: correr leve (RN-41). */
const ehDeRecuperacao = ({ tipo }: Pick<Semana, 'tipo'>) =>
  tipo === 'descarga' || tipo === 'recuperacao';

/** "Semana 3 de 10, fase de base". Sem objetivo não há total: "Semana 3". */
export function rotuloEmTexto({ numero: qual, total, tipo, fase }: RotuloDaSemana): string {
  const semana = `Semana${NBSP}${qual}${total === null ? '' : ` de${NBSP}${total}`}`;
  if (ehDeRecuperacao({ tipo })) return `${semana}, de recuperação`;
  if (tipo === 'objetivo') return `${semana}, a do objetivo`;
  return fase === null ? semana : `${semana}, ${FASE_NO_ROTULO[fase]}`;
}

/** "10", "8 e 9" ou "1 a 4". */
function numerosDasSemanas(primeira: number, ultima: number): string {
  if (primeira === ultima) return String(primeira);
  return `${primeira}${NBSP}${ultima - primeira === 1 ? 'e' : 'a'}${NBSP}${ultima}`;
}

const TEXTO_DA_FASE: Readonly<Record<Fase, { nome: string; apoio: string }>> = {
  base: { nome: 'Base', apoio: 'Acostumar o corpo a correr mais.' },
  construcao: { nome: 'Construção', apoio: 'Crescer aos poucos na distância e no ritmo.' },
  especifica: { nome: 'Específica', apoio: 'Treinar para o seu objetivo.' },
  polimento: { nome: 'Polimento', apoio: 'Descansar para chegar bem.' },
};

const COMECA_COM_RECUPERACAO = 'Recuperar do último objetivo e voltar a correr mais aos poucos.';

/** "Base, semanas 1 a 4" / "Acostumar o corpo a correr mais." */
export function tituloDaFase(
  fase: Fase,
  primeira: number,
  ultima: number,
  /** O plano vem logo depois de um objetivo, e a fase começa com semanas de recuperação. */
  comRecuperacao = false,
): { titulo: string; apoio: string } {
  const { nome, apoio: doNome } = TEXTO_DA_FASE[fase];
  const apoio = comRecuperacao ? COMECA_COM_RECUPERACAO : doNome;
  const palavra = primeira === ultima ? 'semana' : 'semanas';
  return { titulo: `${nome}, ${palavra}${NBSP}${numerosDasSemanas(primeira, ultima)}`, apoio };
}

/** "Semanas anteriores, 1 a 3". */
export function tituloDasAnteriores(primeira: number, ultima: number): string {
  const nome = primeira === ultima ? 'Semana anterior' : 'Semanas anteriores';
  return `${nome}, ${numerosDasSemanas(primeira, ultima)}`;
}

/** Com mais de um plano: "Semanas anteriores, desde 4 jan". */
export function tituloDeTodasAsAnteriores(desde: DataISO, hoje: DataISO): string {
  return `Semanas anteriores, desde ${dataCurta(desde, hoje)}`;
}

/** Título do plano em andamento, entre os que já foram trocados. */
export const ESTE_PLANO = 'Este plano';

export const SEMANA_QUE_NAO_ABRE =
  'Semana que não abre passou com o app fechado e não tem treinos para marcar.';

export interface ContaDaSemana extends VolumeDaSemana {
  /** Corrida e caminhada: a semana conta em treinos, porque a distância é estimada. */
  readonly porTempo: boolean;
}

/** "18 de 23 km feitos" ou, na corrida e caminhada, "2 de 3 treinos feitos". */
export function progressoDaSemana(conta: ContaDaSemana): string {
  if (conta.porTempo) {
    const treinos = contar(conta.corridas, 'treino');
    return `${conta.corridasFeitas} de${NBSP}${treinos} ${conta.corridas === 1 ? 'feito' : 'feitos'}`;
  }
  return `${numero(conta.feitoKm)} de${NBSP}${distancia(conta.previstoKm)} feitos`;
}

export type LugarDaSemana = 'passada' | 'atual' | 'futura';

/** "Semana 3, 18 a 24 jan, esta semana". */
export function tituloDaSemana(
  { numero: qual, inicio, fim }: Pick<Semana, 'numero' | 'inicio' | 'fim'>,
  lugar: LugarDaSemana,
): string {
  const titulo = `Semana${NBSP}${qual}, ${intervalo(inicio, fim)}`;
  return lugar === 'atual' ? `${titulo}, esta semana` : titulo;
}

/** Corrida e caminhada: a semana conta em treinos, e o objetivo, à parte (P-80). */
export interface TreinosPorTempo {
  /** Duração de cada treino. Nula se só há o objetivo. */
  readonly minutos: number | null;
  /** Só na semana do objetivo. */
  readonly objetivoKm: number | null;
}

/** "3 treinos de 38 min", "1 treino de 34 min e o objetivo de 1 km" ou "Só o objetivo, de 1 km". */
function treinosPorTempo(
  { minutos: quanto, objetivoKm }: TreinosPorTempo,
  { corridas }: Pick<ContaDaSemana, 'corridas'>,
): string {
  const treinos = corridas - (objetivoKm === null ? 0 : 1);
  if (objetivoKm !== null && treinos <= 0)
    return `Só o objetivo, de${NBSP}${distancia(objetivoKm)}`;
  const partes = [contar(treinos, 'treino')];
  if (quanto !== null) partes.push(`de${NBSP}${minutos(quanto)}`);
  if (objetivoKm !== null) partes.push(`e o objetivo de${NBSP}${distancia(objetivoKm)}`);
  return partes.join(' ');
}

const CONTANDO_O_OBJETIVO = 'contando o objetivo';

/** O previsto de uma semana: "27,5 km, longão de 9,5 km". */
export function previstoDaSemana(
  semana: Pick<Semana, 'tipo'>,
  conta: Pick<ContaDaSemana, 'previstoKm' | 'corridas'>,
  /** Só na corrida e caminhada. */
  porTempo: TreinosPorTempo | null,
  /** O que está na semana, e não o da estrutura do plano (RN-116). Nulo: a linha diz só o volume. */
  longaoKm: number | null,
): string {
  if (porTempo) return treinosPorTempo(porTempo, conta);
  const partes = [distancia(conta.previstoKm)];
  if (semana.tipo === 'objetivo') partes.push(CONTANDO_O_OBJETIVO);
  else if (longaoKm !== null) partes.push(`longão de${NBSP}${distancia(longaoKm)}`);
  if (ehDeRecuperacao(semana)) partes.push('de recuperação');
  return partes.join(', ');
}

/** "25 a 31 jan. 4 corridas, 25 km." */
export function resumoDaSemanaQueVem(
  { inicio, fim, tipo }: Pick<Semana, 'inicio' | 'fim' | 'tipo'>,
  conta: Pick<ContaDaSemana, 'previstoKm' | 'corridas'>,
  porTempo: TreinosPorTempo | null,
): string {
  const previsto = porTempo
    ? treinosPorTempo(porTempo, conta)
    : [
        contar(conta.corridas, 'corrida'),
        distancia(conta.previstoKm),
        ...(tipo === 'objetivo' ? [CONTANDO_O_OBJETIVO] : []),
      ].join(', ');
  return `${intervalo(inicio, fim)}. ${previsto}.`;
}

const DIAS_UMA_SEMANA_ANTES = 'Os treinos de cada dia aparecem uma semana antes.';

export const NOTAS_DA_LISTA = [
  DIAS_UMA_SEMANA_ANTES,
  'Feito soma a distância prevista dos treinos que você marcou.',
] as const;

// --- Faixa do Hoje -------------------------------------------------------------------------------

/**
 * Entre as setas: "Semana 10, 8 a 14 mar", "Plano anterior, 4 a 10 jan" ou, na semana de dois planos e
 * fora de qualquer um, só os dias.
 */
export function tituloNaFaixa({
  segunda,
  domingo,
  plano,
  numero: qual,
}: Pick<SemanaDaFaixa, 'segunda' | 'domingo' | 'plano'> & {
  readonly numero: number | null;
}): string {
  const dias = intervalo(segunda, domingo);
  if (plano === 'atual' && qual !== null) return `Semana${NBSP}${qual}, ${dias}`;
  return plano === 'anterior' ? `Plano anterior, ${dias}` : dias;
}

/** "Objetivo: 10 km, domingo, 11 abr". */
export function objetivoNaFaixa(
  { distanciaKm, data }: NonNullable<SemanaDaFaixa['objetivo']>,
  hoje: DataISO,
): string {
  return `Objetivo: ${distancia(distanciaKm)}, ${dataCompleta(data, hoje)}`;
}

/** Por que a semana inteira não tem dias. */
export const SEMANA_SEM_DIAS: Readonly<Record<NonNullable<SemanaDaFaixa['semDias']>, string>> = {
  semDetalhe: DIAS_UMA_SEMANA_ANTES,
  appFechado: 'O app ficou fechado nesta semana, e ela não tem treinos.',
  semPlano: 'Sem plano nesta semana.',
};

/** Leitor de tela, num dia sem treino. */
export const DIA_SEM_TREINO: Readonly<Record<TipoDeDiaDaFaixa, string>> = {
  treino: 'Descanso',
  descanso: 'Descanso',
  semDetalhe: 'Ainda sem treinos',
  appFechado: 'O app ficou fechado',
  semPlano: 'Sem plano',
};
