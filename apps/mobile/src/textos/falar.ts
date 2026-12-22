// A versão para leitor de tela de qualquer texto do app (2-ux.md, "Acessibilidade"): troca
// abreviação por palavra. "8,5 km" vira "8,5 quilômetros", e "6:45 a 7:35/km", "6 minutos e 45 a
// 7 minutos e 35 por quilômetro".
//
// Funciona sobre o texto pronto, e não sobre os dados, para a tela e o leitor nunca dizerem coisas
// diferentes. Só mexe em número com unidade, então serve também a frases inteiras.
import { DIAS_CURTOS, DIAS_DA_SEMANA, MESES_CURTOS } from './datas';

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;

/** Singular abaixo de 2, menos no zero: "1,5 quilômetro", "0 quilômetros". */
function comUnidade(valor: string, singular: string, plural = `${singular}s`): string {
  const quantos = Number(valor.replace(',', '.'));
  return `${valor} ${quantos > 0 && quantos < 2 ? singular : plural}`;
}

const minutosDoPace = (minutos: string, segundos: string) =>
  Number(segundos) === 0
    ? comUnidade(minutos, 'minuto')
    : `${comUnidade(minutos, 'minuto')} e ${Number(segundos)}`;

function tempoFalado(partes: readonly string[]): string {
  const nomes = ['hora', 'minuto', 'segundo'].slice(-partes.length);
  const ditas = partes.flatMap((parte, i) =>
    Number(parte) === 0 ? [] : [comUnidade(String(Number(parte)), nomes[i]!)],
  );
  if (ditas.length < 2) return ditas.join('');
  return `${ditas.slice(0, -1).join(', ')} e ${ditas.at(-1)}`;
}

const NUMERO = String.raw`(\d+(?:,\d+)?)`;
const DIA = new RegExp(String.raw`\b(${DIAS_CURTOS.join('|')}),\s(?=\d)`, 'gi');
const DATA = new RegExp(String.raw`(\d)\s(${MESES_CURTOS.join('|')})(?:\s(\d{4}))?(?![a-zç])`, 'g');

type Troca = readonly [RegExp, (...grupos: string[]) => string];

// A ordem importa: o pace antes do tempo, e "1 min 30" antes de "34 min".
const TROCAS: readonly Troca[] = [
  [
    /(\d+):(\d\d)\sa\s(\d+):(\d\d)\/km/g,
    (_, m1, s1, m2, s2) => `${minutosDoPace(m1!, s1!)} a ${minutosDoPace(m2!, s2!)} por quilômetro`,
  ],
  [/(\d+):(\d\d)\/km/g, (_, m, s) => `${minutosDoPace(m!, s!)} por quilômetro`],
  // Hora do relógio fica como está: o leitor de tela já a lê certo.
  [
    /(às\s)?(\d+):(\d\d)(?::(\d\d))?/g,
    (tudo, hora, a, b, c) => (hora ? tudo! : tempoFalado(c ? [a!, b!, c] : [a!, b!])),
  ],
  [/(\d+)\s×\s/g, (_, n) => `${comUnidade(n!, 'repetição', 'repetições')} de `],
  [
    /(\d+)\sh\s(\d+)\smin(?![a-z])/g,
    (_, h, m) => `${comUnidade(h!, 'hora')} e ${comUnidade(m!, 'minuto')}`,
  ],
  [/(\d+)\sh(?![a-z])/g, (_, h) => comUnidade(h!, 'hora')],
  [
    /(\d+)\smin\s(\d\d)(?!\d)/g,
    (_, m, s) => `${comUnidade(m!, 'minuto')} e ${comUnidade(s!, 'segundo')}`,
  ],
  [new RegExp(String.raw`${NUMERO}\smin(?![a-z])`, 'g'), (_, n) => comUnidade(n!, 'minuto')],
  [new RegExp(String.raw`${NUMERO}\skm(?![a-z])`, 'g'), (_, n) => comUnidade(n!, 'quilômetro')],
  [new RegExp(String.raw`${NUMERO}\sm(?![a-zê])`, 'g'), (_, n) => comUnidade(n!, 'metro')],
  [DIA, (_, dia) => `${nomeInteiroDoDia(dia!)}, `],
  [
    DATA,
    (_, dia, mes, ano) =>
      `${dia} de ${MESES[(MESES_CURTOS as readonly string[]).indexOf(mes!)]}${ano ? ` de ${ano}` : ''}`,
  ],
];

function nomeInteiroDoDia(curto: string): string {
  const indice = (DIAS_CURTOS as readonly string[]).indexOf(curto.toLocaleLowerCase('pt-BR'));
  const nome = DIAS_DA_SEMANA[indice]!;
  return curto.charAt(0) === nome.charAt(0) ? nome : nome.charAt(0).toUpperCase() + nome.slice(1);
}

export function falar(texto: string): string {
  return TROCAS.reduce((atual, [padrao, troca]) => atual.replace(padrao, troca), texto).replace(
    /\u00A0/g,
    ' ',
  );
}

/** Junta as partes de um rótulo: ignora as vazias e não dobra o ponto. */
export function juntar(partes: readonly (string | null | undefined | false)[]): string {
  return partes
    .filter((parte): parte is string => Boolean(parte))
    .map((parte) => parte.replace(/\.$/, ''))
    .join('. ');
}
