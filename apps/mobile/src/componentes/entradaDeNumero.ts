// Leitura do que a pessoa digita nos campos de número e de tempo. Funções puras.

/**
 * Deixa só o que faz um número: algarismos e um separador, sempre mostrado como vírgula. O teclado
 * do iPhone em inglês traz ponto, e o português, vírgula: os dois valem.
 */
export function limparNumero(texto: string, casas = 2, inteiros = 3): string {
  const [antes = '', ...resto] = texto.replace(/[^\d.,]/g, '').split(/[.,]/);
  const inteiro = antes.replace(/^0+(?=\d)/, '').slice(0, inteiros);
  if (!resto.length || casas === 0) return inteiro;
  return `${inteiro || '0'},${resto.join('').slice(0, casas)}`;
}

/** Valor do campo, ou nulo quando ainda não há número. */
export function lerNumero(texto: string): number | null {
  const limpo = limparNumero(texto);
  return limpo === '' ? null : Number(limpo.replace(',', '.'));
}

/** Número do código para o texto do campo: 5.5 vira "5,5". */
export function escreverNumero(valor: number | null, casas = 2): string {
  if (valor === null) return '';
  return String(Number(valor.toFixed(casas))).replace('.', ',');
}

/** Até 99:59:59: uma meta em 100 km passa de dez horas. */
const MAXIMO_DE_ALGARISMOS = 6;

/** Algarismos do tempo, sem zeros à esquerda: é o que o campo de tempo guarda. */
export function limparTempo(texto: string): string {
  return texto.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAXIMO_DE_ALGARISMOS);
}

/** Preenche da direita para a esquerda: "2800" vira "28:00", e "14530", "1:45:30". */
export function mostrarTempo(algarismos: string): string {
  const limpo = limparTempo(algarismos);
  if (limpo === '') return '';
  const cheio = limpo.padStart(3, '0');
  const segundos = cheio.slice(-2);
  const minutos = cheio.slice(-4, -2);
  const horas = cheio.slice(0, -4);
  return horas ? `${horas}:${minutos}:${segundos}` : `${minutos}:${segundos}`;
}

/** Tempo em segundos, ou nulo se está vazio ou não existe (como 2:80). */
export function lerTempo(algarismos: string): number | null {
  const limpo = limparTempo(algarismos);
  if (limpo === '') return null;
  const cheio = limpo.padStart(6, '0');
  const horas = Number(cheio.slice(0, 2));
  const minutos = Number(cheio.slice(2, 4));
  const segundos = Number(cheio.slice(4));
  // 90:00 é uma hora e meia; 1:75:00 não é tempo.
  if (segundos > 59 || (horas > 0 && minutos > 59)) return null;
  return horas * 3600 + minutos * 60 + segundos;
}

/** Segundos para os algarismos do campo: 1680 vira "2800". */
export function escreverTempo(segundos: number | null): string {
  if (segundos === null) return '';
  const inteiros = Math.round(segundos);
  const horas = Math.floor(inteiros / 3600);
  const minutos = Math.floor((inteiros % 3600) / 60);
  const dois = (valor: number) => String(valor).padStart(2, '0');
  return limparTempo(`${horas}${dois(minutos)}${dois(inteiros % 60)}`);
}
