// O mínimo do formato protobuf para escrever um `.workout`: inteiro, double, texto e mensagem dentro de
// mensagem. Escrito à mão, para o motor não ganhar dependência (ADR 0249).

export type Bytes = readonly number[];

const INTEIRO = 0;
const OITO_BYTES = 1;
const COM_TAMANHO = 2;

/** Sete bits por byte, do menos para o mais significativo; o oitavo diz se há mais. */
function varint(valor: number): number[] {
  const bytes: number[] = [];
  let resto = valor;
  while (resto > 127) {
    bytes.push((resto % 128) + 128);
    resto = Math.floor(resto / 128);
  }
  return [...bytes, resto];
}

const chave = (campo: number, tipo: number) => varint(campo * 8 + tipo);

export function inteiro(campo: number, valor: number): Bytes {
  return [...chave(campo, INTEIRO), ...varint(valor)];
}

export function double(campo: number, valor: number): Bytes {
  const oito = new DataView(new ArrayBuffer(8));
  oito.setFloat64(0, valor, true);
  return [...chave(campo, OITO_BYTES), ...new Uint8Array(oito.buffer)];
}

export function mensagem(campo: number, ...partes: readonly Bytes[]): Bytes {
  const conteudo = partes.flat();
  return [...chave(campo, COM_TAMANHO), ...varint(conteudo.length), ...conteudo];
}

/** UTF-8 pelo `encodeURIComponent`: nem todo motor de JavaScript do celular tem `TextEncoder`. */
export function texto(campo: number, valor: string): Bytes {
  const bytes = [...encodeURIComponent(valor).matchAll(/%(..)|./g)].map(([letra, hexadecimal]) =>
    hexadecimal ? parseInt(hexadecimal, 16) : letra.charCodeAt(0),
  );
  return mensagem(campo, bytes);
}
