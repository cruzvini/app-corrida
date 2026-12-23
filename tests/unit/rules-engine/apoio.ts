// Apoio dos testes do motor: montar respostas e planos, avançar os dias e sortear casos.
import {
  abrirODia,
  aplicar,
  completarRespostas,
  detalharSemana,
  diasDe,
  estadoInicial,
  estruturarPlano,
  iniciarPlano,
  marcarFeito,
  marcarNaoFeito,
  montarPlano,
  prever,
  somarDias,
  treinosDoDia,
  type Contexto,
  type DataISO,
  type Estado,
  type Pedido,
  type Plano,
  type Previa,
  type Respostas,
  type RespostasParciais,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

/** Inventado, como todo dado dos testes. */
export const COMENTARIO_DE_TESTE = 'Perna pesada no fim';

/** Quarta-feira. */
export const HOJE = '2027-01-06';

export function em(hoje: DataISO, hora = '09:00'): Contexto {
  return { hoje, agora: `${hoje}T${hora}:00.000Z` };
}

export const BASE: RespostasParciais = {
  objetivo: 'completar',
  distanciaKm: 10,
  nivel: 'intermediario',
  corridaMaisLongaKm: 8,
  idade: 34,
  corridasPorSemana: 4,
  inicio: HOJE,
};

/** Plano A do parecer de Produto. */
export const PLANO_A: RespostasParciais = {
  objetivo: 'completar',
  distanciaKm: 5,
  nivel: 'naoPraticante',
  idade: 34,
  corridasPorSemana: 3,
  inicio: '2027-01-04',
};

/** Plano B do parecer de Produto. */
export const PLANO_B: RespostasParciais = {
  ...BASE,
  objetivo: 'melhorarTempo',
  dataDoObjetivo: '2027-03-14',
  tempoRecente: { distanciaKm: 5, segundos: 28 * 60 },
};

/** Falha com o motivo quando o resultado não é o esperado. */
export function valor<T>(resultado: { ok: true; valor: T } | { ok: false; erro: unknown }): T {
  if (!resultado.ok) throw new Error(`Esperava sucesso: ${JSON.stringify(resultado.erro)}`);
  return resultado.valor;
}

export function completas(parciais: RespostasParciais, hoje = parciais.inicio ?? HOJE): Respostas {
  return valor(completarRespostas(parciais, hoje));
}

/** O mesmo que o provedor local faz, sem depender dele. */
export function planoDe(respostas: Respostas): Plano {
  const semanas = estruturarPlano(respostas);
  const proposta = {
    versao: 1,
    semanas: semanas.map((semana, i) =>
      i < 2 ? detalharSemana(semana, semanas, respostas, 'x') : semana,
    ),
  };
  return valor(montarPlano(respostas, proposta, em(respostas.inicio)));
}

/** Todas as semanas com treinos, como se cada uma já tivesse chegado. */
export function comDetalhe({ semanas, respostas, id }: Plano): (Semana & { treinos: Treino[] })[] {
  return semanas.map((semana) => ({
    ...semana,
    treinos: [...(semana.treinos ?? detalharSemana(semana, semanas, respostas, id).treinos!)],
  }));
}

export function comecar(parciais: RespostasParciais, hoje = parciais.inicio ?? HOJE): Estado {
  return abrirODia(iniciarPlano(estadoInicial(), planoDe(completas(parciais, hoje))), em(hoje));
}

/** Abre o app todos os dias até `ate`; `marcar` decide o que a pessoa responde de cada treino. */
export function viver(
  estado: Estado,
  de: DataISO,
  ate: DataISO,
  marcar: (treino: Treino) => 'feito' | 'naoFeito' | null = () => 'feito',
): Estado {
  let atual = estado;
  for (const dia of diasDe(de, ate)) {
    atual = abrirODia(atual, em(dia));
    if (dia === ate) return atual;
    for (const treino of treinosDoDia(atual, dia)) {
      const resposta = treino.situacao === 'previsto' ? marcar(treino) : null;
      if (resposta === 'feito') atual = valor(marcarFeito(atual, treino.id, em(dia)));
      if (resposta === 'naoFeito') {
        atual = valor(marcarNaoFeito(atual, treino.id, em(somarDias(dia, 1))));
      }
    }
  }
  return atual;
}

export function verPrevia(estado: Estado, pedido: Pedido, hoje: DataISO): Previa {
  return valor(prever(estado, pedido, em(hoje)));
}

export function mudar(estado: Estado, pedido: Pedido, hoje: DataISO): Estado {
  return valor(aplicar(estado, verPrevia(estado, pedido, hoje), em(hoje)));
}

export function treinoEm(estado: Estado, data: DataISO, tipo?: Treino['tipo']): Treino {
  const achado = treinosDoDia(estado, data).find((treino) => !tipo || treino.tipo === tipo);
  if (!achado) throw new Error(`Sem treino ${tipo ?? ''} em ${data}`);
  return achado;
}

/** "leve 5" ou "corridaECaminhada 34min", um por treino do dia. */
export function noDia(estado: Estado, data: DataISO): string[] {
  return treinosDoDia(estado, data)
    .filter(({ situacao }) => situacao !== 'naoFeito')
    .map(({ tipo, distanciaKm, etapa, duracaoMin }) =>
      etapa !== null ? `${tipo} ${duracaoMin}min` : `${tipo} ${distanciaKm ?? ''}`.trim(),
    );
}

/** Sorteio com semente: o mesmo número dá sempre os mesmos casos (mulberry32). */
export function sorteio(semente: number) {
  let estado = semente >>> 0;
  const proximo = () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const inteiro = (min: number, max: number) => min + Math.floor(proximo() * (max - min + 1));
  return {
    inteiro,
    chance: (p: number) => proximo() < p,
    um: <T>(lista: readonly T[]): T => lista[inteiro(0, lista.length - 1)]!,
  };
}
export type Sorteio = ReturnType<typeof sorteio>;
