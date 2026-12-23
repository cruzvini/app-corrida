// Lê um `.workout` de volta, sem nada do codificador do motor: primeiro o protobuf, sem saber o que cada
// campo quer dizer, e depois o mapa de campos do pedido.md da entrega 002. Campo desconhecido é erro,
// para nada a mais entrar no arquivo sem um teste ver (RN-76).

type Valor = number | Uint8Array;
type Campos = Map<number, Valor[]>;

/** Mensagem protobuf: varint, 8 bytes e blocos com tamanho. */
function campos(bytes: Uint8Array): Campos {
  const lidos: Campos = new Map();
  let i = 0;
  const varint = () => {
    let [valor, peso] = [0, 1];
    for (;;) {
      const byte = bytes[i++];
      if (byte === undefined) throw new Error('acabou no meio de um número');
      valor += (byte & 0x7f) * peso;
      peso *= 128;
      if ((byte & 0x80) === 0) return valor;
    }
  };
  const pedaco = (tamanho: number) => {
    if (i + tamanho > bytes.length) throw new Error('acabou no meio de um campo');
    i += tamanho;
    return bytes.slice(i - tamanho, i);
  };
  while (i < bytes.length) {
    const chave = varint();
    const [campo, tipo] = [Math.floor(chave / 8), chave % 8];
    let valor: Valor;
    if (tipo === 0) valor = varint();
    else if (tipo === 1) valor = new DataView(pedaco(8).buffer).getFloat64(0, true);
    else if (tipo === 2) valor = pedaco(varint());
    else throw new Error(`tipo ${tipo} no campo ${campo}`);
    lidos.set(campo, [...(lidos.get(campo) ?? []), valor]);
  }
  return lidos;
}

/** Só os campos esperados, cada um no máximo uma vez, a não ser os de `repetidos`. */
function abrir(bytes: Uint8Array, esperados: number[], repetidos: number[] = []) {
  const lidos = campos(bytes);
  for (const [campo, valores] of lidos) {
    if (!esperados.includes(campo)) throw new Error(`campo ${campo} a mais`);
    if (valores.length > 1 && !repetidos.includes(campo))
      throw new Error(`campo ${campo} repetido`);
  }
  const numero = (campo: number) => {
    const valor = lidos.get(campo)?.[0];
    if (typeof valor !== 'number') throw new Error(`campo ${campo} sem número`);
    return valor;
  };
  const todos = (campo: number) => (lidos.get(campo) ?? []) as Uint8Array[];
  const dentro = (campo: number) => {
    const [valor] = todos(campo);
    if (!valor) throw new Error(`campo ${campo} faltando`);
    return valor;
  };
  const texto = (campo: number) => new TextDecoder('utf-8', { fatal: true }).decode(dentro(campo));
  return { numero, todos, dentro, texto };
}

function quantidade(bytes: Uint8Array): { unidade: number; valor: number } {
  const { numero } = abrir(bytes, [1, 2]);
  return { unidade: numero(1), valor: numero(2) };
}

/** Segundos por km de uma velocidade em metros por segundo. */
function pace(bytes: Uint8Array): number {
  const { dentro } = abrir(bytes, [1, 2]);
  const [metros, segundo] = [quantidade(dentro(1)), quantidade(dentro(2))];
  if (metros.unidade !== 1 || segundo.unidade !== 1 || segundo.valor !== 1) {
    throw new Error('velocidade em outra unidade');
  }
  return Math.round(1000 / metros.valor);
}

function alerta(bytes: Uint8Array): string {
  const { numero, dentro } = abrir(bytes, [1, 2, 4, 7]);
  const tipo = `${numero(1)}/${numero(2)}`;
  // Zona de frequência cardíaca.
  if (tipo === '5/3') return `Z${abrir(abrir(dentro(7), [1]).dentro(1), [1]).numero(1)}`;
  // Faixa de pace atual. O primeiro é o mais lento.
  if (tipo !== '2/2') throw new Error(`alerta ${tipo}`);
  const faixa = abrir(abrir(dentro(4), [2]).dentro(2), [1, 2]);
  const [lento, rapido] = [pace(faixa.dentro(1)), pace(faixa.dentro(2))];
  const minutos = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return `${minutos(rapido)} a ${minutos(lento)}`;
}

export interface PassoLido {
  readonly papel: 'aquecimento' | 'trabalho' | 'recuperacao' | 'desaquecimento';
  /** Um dos dois. */
  readonly km: number | null;
  readonly min: number | null;
  readonly alertas: readonly string[];
}

function passo(bytes: Uint8Array, papel: PassoLido['papel']): PassoLido {
  const { dentro, todos } = abrir(bytes, [1, 2]);
  const meta = abrir(dentro(1), [1, 2, 4]);
  const alertas = todos(2).map(alerta);
  if (meta.numero(1) === 3) {
    const { unidade, valor } = quantidade(meta.dentro(4));
    if (unidade !== 2) throw new Error('distância fora de km');
    return { papel, km: valor, min: null, alertas };
  }
  const { unidade, valor } = quantidade(meta.dentro(2));
  if (meta.numero(1) !== 1 || unidade !== 1) throw new Error('tempo fora de segundos');
  return { papel, km: null, min: valor / 60, alertas };
}

export interface WorkoutLido {
  readonly uuid: string;
  readonly nome: string;
  /** Com as repetições abertas, como a pessoa corre. */
  readonly passos: readonly PassoLido[];
}

export function lerWorkout(bytes: Uint8Array): WorkoutLido {
  const topo = abrir(bytes, [9, 11, 1000, 1002]);
  if (topo.numero(1000) !== 1 || topo.numero(1002) !== 5) throw new Error('versão');
  const treino = abrir(topo.dentro(11), [1, 2, 3, 4, 5, 6], [5]);
  if (treino.numero(1) !== 37 || treino.numero(2) !== 3) throw new Error('não é corrida na rua');
  const doMeio = treino.todos(5).flatMap((bytesDoBloco) => {
    const bloco = abrir(bytesDoBloco, [1, 2], [1]);
    const intervalos = bloco.todos(1).map((bytesDoPasso) => {
      const { numero, dentro } = abrir(bytesDoPasso, [1, 2]);
      return passo(dentro(2), numero(1) === 1 ? 'trabalho' : 'recuperacao');
    });
    return Array.from({ length: bloco.numero(2) }, () => intervalos).flat();
  });
  return {
    uuid: topo.texto(9),
    nome: treino.texto(3),
    passos: [
      ...treino.todos(4).map((ponta) => passo(ponta, 'aquecimento')),
      ...doMeio,
      ...treino.todos(6).map((ponta) => passo(ponta, 'desaquecimento')),
    ],
  };
}
