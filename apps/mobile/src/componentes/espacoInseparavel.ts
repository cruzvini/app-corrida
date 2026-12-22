// Número e unidade nunca se separam na quebra de linha: "7 km", "14 mar", "2 vezes" (3-design.md).

const UNIDADES = [
  'km',
  'm',
  'min',
  'h',
  'vez(?:es)?',
  'dias?',
  'semanas?',
  'corridas?',
  'treinos?',
  'anos?',
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
].join('|');

const NUMERO_E_UNIDADE = new RegExp(`(\\d) (?=(?:${UNIDADES})(?![\\wÀ-ÿ]))`, 'g');

export const juntarUnidades = (texto: string) => texto.replace(NUMERO_E_UNIDADE, '$1\u00A0');
