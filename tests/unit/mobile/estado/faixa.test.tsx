// A faixa do Hoje com toda combinação de um a três treinos no dia (RN-94 a RN-97 e RN-101).
import type { Estado, Situacao, TipoDeTreino, Treino } from '@app-corrida/rules-engine';
import { beforeAll, describe, expect, test } from '@jest/globals';

import { montarFaixa, type DiaDaTela } from '../../../../apps/mobile/src/estado';
import { comPlano, comum, contexto, PLANO_B, treinosDe } from './apoio';

const HOJE = '2027-01-06';
const DIAS = { ontem: '2027-01-05', hoje: HOJE, amanha: '2027-01-07' } as const;

/** O que cada tipo mostra no destaque, na coluna e no leitor de tela. */
const TIPOS = {
  leve: {
    corrida: true,
    vem: '7 km',
    nome: 'Leve',
    desenho: 'corrida',
    fala: 'Leve, 7 quilômetros',
  },
  longao: {
    corrida: true,
    vem: '7 km',
    nome: 'Longão',
    desenho: 'corrida',
    fala: 'Longão, 7 quilômetros, treino puxado',
  },
  corridaECaminhada: {
    corrida: true,
    vem: '34 min',
    nome: 'Corrida',
    desenho: 'corrida',
    fala: 'Corrida e caminhada, 34 minutos',
  },
  superiores: {
    corrida: false,
    vem: 'musculacao',
    nome: 'Superior',
    desenho: 'musculacao',
    fala: 'Superiores',
  },
  natacao: { corrida: false, vem: 'natacao', nome: 'Natação', desenho: 'natacao', fala: 'Natação' },
} as const satisfies Partial<Record<TipoDeTreino, object>>;

type Descrito = { readonly tipo: keyof typeof TIPOS; readonly situacao: Treino['situacao'] };

const FALADA: Readonly<Record<Situacao, string>> = {
  previsto: 'previsto',
  feito: 'feito',
  naoFeito: 'não feito',
  pendente: 'sem resposta',
};

const DESCRITOS = (Object.keys(TIPOS) as Descrito['tipo'][]).flatMap((tipo) =>
  (['previsto', 'feito', 'naoFeito'] as const).map((situacao): Descrito => ({ tipo, situacao })),
);

/** Toda lista de `quantos` treinos, na ordem do plano. */
const combinacoes = (quantos: number): readonly (readonly Descrito[])[] =>
  quantos === 0
    ? [[]]
    : combinacoes(quantos - 1).flatMap((lista) => DESCRITOS.map((outro) => [...lista, outro]));

const lerDestaque = (destaque: DiaDaTela['destaque']) => {
  if (!destaque) return null;
  expect(Object.keys(destaque)).toHaveLength(1);
  if ('medida' in destaque) return `${destaque.medida.numero} ${destaque.medida.unidade}`;
  return 'marca' in destaque ? destaque.marca : destaque.atividade;
};

let base: Estado;
let modelo: Treino;
beforeAll(async () => {
  // Começa na segunda, para ontem também ser do plano.
  base = await comPlano({ ...PLANO_B, inicio: '2027-01-04' }, '2027-01-04');
  modelo = treinosDe(base).find(({ tipo }) => tipo === 'leve')!;
});

function diaCom(data: string, descritos: readonly Descrito[]): DiaDaTela {
  const treinos = descritos.map(({ tipo, situacao }, i): Treino => ({
    ...modelo,
    id: `t${i}`,
    data,
    tipo,
    situacao,
    distanciaKm: TIPOS[tipo].corrida ? 7 : null,
    duracaoMin: 34,
  }));
  const plano = base.plano!;
  const semanas = plano.semanas.map((semana, i) => (i === 0 ? { ...semana, treinos } : semana));
  const estado = { ...base, plano: { ...plano, semanas } };
  const faixa = montarFaixa(estado, contexto(HOJE))!;
  const dia = faixa.aoAbrir.dias.find(({ chave }) => chave === data)!;
  // A abertura e a semana dizem a mesma coisa do mesmo dia.
  const semana = faixa.semanaEm(Math.floor(faixa.posicaoDeHoje / 7));
  expect(semana.dias.find(({ chave }) => chave === data)).toEqual(dia);
  return dia;
}

describe.each(Object.entries(DIAS))('%s', (quando, data) => {
  test.each([1, 2, 3])(
    'com %d treinos: um destaque, um nome, um segundo e a fala de todos',
    (n) => {
      for (const descritos of combinacoes(n)) {
        // Treino que ainda não chegou não pode estar feito.
        if (quando === 'amanha' && descritos.some(({ situacao }) => situacao === 'feito')) continue;
        const doDia = descritos.map((descrito, ordem) => ({
          ...TIPOS[descrito.tipo],
          ordem,
          tirado: Number(descrito.situacao === 'naoFeito'),
          situacao: (descrito.situacao === 'previsto' && quando === 'ontem'
            ? 'pendente'
            : descrito.situacao) as Situacao,
        }));
        const [principal, ...resto] = doDia.sort(
          (a, b) =>
            Number(b.corrida) - Number(a.corrida) || a.tirado - b.tirado || a.ordem - b.ordem,
        );
        // No empate, a ordem do plano, em que a corrida já vem antes.
        const outros = resto.sort(
          (a, b) =>
            a.tirado - b.tirado || Number(b.corrida) - Number(a.corrida) || a.ordem - b.ordem,
        );
        const sinal = (situacao: Situacao) =>
          ({ previsto: null, feito: 'feito', naoFeito: 'naoFeito', pendente: 'semResposta' })[
            situacao
          ];

        const dia = diaCom(data, descritos);
        const visto = {
          destaque: lerDestaque(dia.destaque),
          nome: dia.nome?.texto,
          segundo: dia.segundo ?? null,
          falados: comum(dia.rotuloDeAcessibilidade).split('. ').slice(1).join('. '),
          treinos: dia.treinos,
        };
        const emFrase = [principal!, ...outros].map(({ fala, situacao }) =>
          n === 1
            ? `${fala}. ${FALADA[situacao][0]!.toUpperCase()}${FALADA[situacao].slice(1)}`
            : `${fala}, ${FALADA[situacao]}`,
        );
        expect({ descritos, ...visto }).toEqual({
          descritos,
          destaque: sinal(principal!.situacao) ?? principal!.vem,
          nome: principal!.nome,
          segundo: outros[0]
            ? { desenho: outros[0].desenho, marca: sinal(outros[0].situacao) }
            : null,
          falados: emFrase.join('. '),
          treinos: [principal!, ...outros].map(({ ordem }) => `t${ordem}`),
        });
      }
    },
  );
});
