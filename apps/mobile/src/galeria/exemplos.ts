// Dados de exemplo do protótipo (docs/entregas/001-meu-plano-no-celular/prototipo.html), para a
// galeria poder ser comparada com ele. Não são resultado das regras do plano.
import type {
  Atividade,
  Corrida,
  DiaDaFaixa,
  FiguraDoDia,
  Situacao,
  SituacaoComMarca,
  Trecho,
} from '../componentes';

const trecho = (esforco: Trecho['esforco'], tamanho: number): Trecho => ({ esforco, tamanho });

const repetir = (vezes: number, forte: Trecho, descanso: Trecho): Trecho[] =>
  Array.from({ length: vezes }, (_, i) => (i < vezes - 1 ? [forte, descanso] : [forte])).flat();

export const leve = (km: number): Corrida => ({ trechos: [trecho('leve', km)] });

export const intervalado: Corrida = {
  trechos: [
    trecho('leve', 2.8),
    ...repetir(3, trecho('forte', 0.8), trecho('leve', 0.4)),
    trecho('leve', 1),
  ],
};

export const seisDe400: Corrida = {
  trechos: [
    trecho('leve', 2.4),
    ...repetir(6, trecho('forte', 0.4), trecho('leve', 0.2)),
    trecho('leve', 1),
  ],
};

export const oitoDe400: Corrida = {
  trechos: [
    trecho('leve', 2),
    ...repetir(8, trecho('forte', 0.4), trecho('leve', 0.2)),
    trecho('leve', 1),
  ],
};

export const caminhada: Corrida = {
  porTempo: true,
  trechos: [
    trecho('caminhada', 5),
    ...repetir(8, trecho('leve', 1), trecho('caminhada', 2)),
    trecho('caminhada', 7),
  ],
};

export const limiar: Corrida = {
  trechos: [
    trecho('leve', 2.5),
    ...repetir(3, trecho('moderado', 1), trecho('leve', 0.25)),
    trecho('leve', 1),
  ],
};

export const progressivo: Corrida = {
  trechos: [trecho('leve', 4), trecho('moderado', 2.5), trecho('forte', 1.5)],
};

export const longaoComFinal: Corrida = { trechos: [trecho('leve', 9), trecho('moderado', 3)] };

export const nada = () => undefined;

const daCorrida = (corrida: Corrida, situacao: Situacao): FiguraDoDia => ({
  tipo: 'corrida',
  corrida,
  situacao,
});
const daAtividade = (atividade: Atividade): FiguraDoDia => ({ tipo: 'atividade', atividade });

type Resumo = [
  dia: string,
  numero: number,
  figura: FiguraDoDia | null,
  medida: string,
  marca?: SituacaoComMarca,
  hoje?: boolean,
];

const montar = (dias: readonly Resumo[]): DiaDaFaixa[] =>
  dias.map(([dia, numero, figura, medida, marca, hoje = false]) => ({
    chave: `${dia}-${numero}`,
    dia,
    numero,
    figura,
    medida,
    marca,
    hoje,
    rotuloDeAcessibilidade: `${hoje ? 'Hoje, ' : ''}${dia}, ${numero}, ${medida || 'atividade'}`,
    aoTocar: figura ? nada : undefined,
  }));

export const semana = (segunda: Situacao, hoje: Situacao): DiaDaFaixa[] =>
  montar([
    ['Dom', 21, daCorrida(leve(10), 'feito'), '10 km', 'feito'],
    ['Seg', 22, daCorrida(leve(7), segunda), '7 km', segunda === 'previsto' ? undefined : segunda],
    ['Ter', 23, daAtividade('musculacao'), '', 'feito'],
    ['Qua', 24, daCorrida(intervalado, hoje), '7 km', hoje === 'previsto' ? undefined : hoje, true],
    ['Qui', 25, daAtividade('musculacao'), ''],
    ['Sex', 26, daCorrida(leve(7), 'previsto'), '7 km'],
    ['Sáb', 27, null, '–'],
  ]);

export const semanaTrocada = montar([
  ['Dom', 21, daCorrida(leve(10), 'feito'), '10 km', 'feito'],
  ['Seg', 22, daCorrida(leve(7), 'feito'), '7 km', 'feito'],
  ['Ter', 23, daAtividade('musculacao'), '', 'feito'],
  ['Qua', 24, daCorrida(leve(7), 'previsto'), '7 km', undefined, true],
  ['Qui', 25, null, '–'],
  ['Sex', 26, daCorrida(intervalado, 'previsto'), '7 km'],
  ['Sáb', 27, null, '–'],
]);

export const semanaDoDescanso = montar([
  ['Qua', 24, daCorrida(intervalado, 'feito'), '7 km', 'feito'],
  ['Qui', 25, daAtividade('musculacao'), '', 'feito'],
  ['Sex', 26, daCorrida(leve(7), 'naoFeito'), '7 km', 'naoFeito'],
  ['Sáb', 27, null, '–', undefined, true],
  ['Dom', 28, daCorrida(leve(11), 'previsto'), '11 km'],
  ['Seg', 1, daCorrida(leve(7.5), 'previsto'), '7,5 km'],
  ['Ter', 2, daAtividade('musculacao'), ''],
]);

export const semanaDas400 = montar([
  ['Dom', 14, daCorrida(leve(9.5), 'feito'), '9,5 km', 'feito'],
  ['Seg', 15, daCorrida(leve(6.5), 'feito'), '6,5 km', 'feito'],
  ['Ter', 16, null, '–'],
  ['Qua', 17, daCorrida(seisDe400, 'previsto'), '6,5 km', undefined, true],
  ['Qui', 18, daAtividade('esporteComBola'), ''],
  ['Sex', 19, daCorrida(leve(6.5), 'previsto'), '6,5 km'],
  ['Sáb', 20, null, '–'],
]);

export const semanaDaCaminhada = montar([
  ['Seg', 4, daCorrida(caminhada, 'feito'), '34 min', 'feito'],
  ['Ter', 5, null, '–'],
  ['Qua', 6, null, '–'],
  ['Qui', 7, daCorrida(caminhada, 'previsto'), '34 min', undefined, true],
  ['Sex', 8, null, '–'],
  ['Sáb', 9, null, '–'],
  ['Dom', 10, daCorrida(caminhada, 'previsto'), '34 min'],
]);

/** Todas as marcas e as outras atividades, com um longão que encolhe a semana. */
export const semanaComTudo = montar([
  ['Qua', 6, daCorrida(leve(32), 'feito'), '32 km', 'feito'],
  ['Qui', 7, daCorrida(limiar, 'semResposta'), '6,8 km', 'semResposta'],
  ['Sex', 8, daCorrida(progressivo, 'feito'), '8 km', 'misto'],
  ['Sáb', 9, daCorrida(leve(1), 'previsto'), '1 km', undefined, true],
  ['Dom', 10, daAtividade('natacao'), ''],
  ['Seg', 11, daAtividade('funcional'), ''],
  ['Ter', 12, daAtividade('iogaOuPilates'), ''],
]);

export const volume = {
  previsto: [15, 23, 25, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
  feito: [15, 23, 19.5, 27, 19.5, 27.5, 29.5, 7],
  concluido: [15, 23, 19.5, 27, 19.5, 27.5, 29.5, 32, 34.5, 25],
};

export const volumeDe = (semanas: number) =>
  Array.from({ length: semanas }, (_, i) => (i % 4 === 3 ? 0.75 : 1) * (12 + i * 0.6));
