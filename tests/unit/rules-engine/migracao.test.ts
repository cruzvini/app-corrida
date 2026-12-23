// RN-69 e P-202: o plano salvo pela entrega 001 ganha os blocos novos sem mudar. Os três estados foram
// gravados pelo código da branch feat/001-meu-plano-no-celular, com respostas inventadas:
//
// - plano-b: "Melhorar o tempo" na semana 8, com um leve sem resposta, o intervalado de hoje feito, um
//   leve tirado e o limiar movido, que ainda se desfaz.
// - caminhada: etapa 1, com "Semana mais leve" (5 repetições) por desfazer.
// - plano-novo: sem objetivo definido, com o plano trocado hoje e por desfazer.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  acabaModerado,
  desfazer,
  desmarcar,
  lerEstado,
  opcoesDeDia,
  recusaDeDesfazer,
  voltarParaOPlano,
  type Estado,
  type Plano,
  type Treino,
} from '@app-corrida/rules-engine';

import { em, mudar, treinoEm, valor } from './apoio';
import { ehCorrida, problemasDoTreino } from './invariantes';

const gravado = (nome: string) =>
  readFileSync(join(__dirname, 'dados', `estado-v1-${nome}.txt`), 'utf8');

const CASOS = [
  ['plano-b', '2027-02-24'],
  ['caminhada', '2027-01-06'],
  ['plano-novo', '2027-01-27'],
] as const;

const abrir = (nome: string, hoje: string) => abrirODia(valor(lerEstado(gravado(nome))), em(hoje));

const doPlano = (plano: Pick<Plano, 'semanas'> | null | undefined): Treino[] =>
  (plano?.semanas ?? []).flatMap(({ treinos }) => treinos ?? []);
const todos = ({ plano, anteriores }: Estado) => [...anteriores, plano].flatMap(doPlano);

/** Tudo o que a RN-69 manda ficar igual: dia, tipo, medida, repetições, situação e notas. */
function igual({ blocos, duracaoMin, ...treino }: Treino) {
  const repeticoes = blocos
    .filter(({ papel }) => papel === 'repeticoes')
    .map(({ vezes, distanciaKm, recuperacao }) => [vezes, distanciaKm, recuperacao?.distanciaKm]);
  return {
    ...treino,
    repeticoes,
    // Só na corrida e caminhada a duração é a medida.
    ...(treino.etapa === null ? {} : { duracaoMin }),
    moderado: acabaModerado({ tipo: treino.tipo, blocos }),
  };
}

const sem = (objeto: object, ...campos: string[]) =>
  Object.fromEntries(Object.entries(objeto).filter(([campo]) => !campos.includes(campo)));

/** Os blocos como estavam no arquivo, sem os campos que a versão 2 acrescentou vazios. */
const semCamposNovos = (treino: Treino): unknown =>
  JSON.parse(
    JSON.stringify(treino, (chave, dado: unknown) => {
      if (chave !== 'blocos' && chave !== 'recuperacao') return dado;
      if (Array.isArray(dado)) return dado.map((bloco: object) => sem(bloco, 'zona'));
      return dado && sem(dado, 'zona', 'intensidade');
    }),
  );

describe.each(CASOS)('plano salvo na versão 1: %s', (nome, hoje) => {
  const antigo = JSON.parse(gravado(nome)) as Estado;

  it('CA-56: os mesmos dias, tipos, distâncias, repetições, notas e registro', () => {
    const estado = abrir(nome, hoje);
    expect(todos(estado).map(igual)).toEqual(todos(antigo).map(igual));
    expect(estado.mudancas.map((mudanca) => ({ ...mudanca, plano: null }))).toEqual(
      antigo.mudancas.map((mudanca) => ({ ...mudanca, plano: null })),
    );
    expect(recusaDeDesfazer(estado, hoje)).toBeNull();
    expect(estado.plano!.respostas).toEqual(antigo.plano!.respostas);
  });

  it('CA-56: de hoje em diante, blocos e zonas; feito e passado, exatamente como estavam', () => {
    const estado = abrir(nome, hoje);
    const antes = new Map(todos(antigo).map((treino) => [treino.id, treino]));
    for (const treino of todos(estado).filter(ehCorrida)) {
      if (treino.data < hoje || treino.situacao === 'feito') {
        expect(semCamposNovos(treino)).toEqual(antes.get(treino.id));
        expect(treino.blocos.every(({ zona }) => zona === null)).toBe(true);
      } else expect(problemasDoTreino(treino)).toEqual([]);
    }
  });

  it('acontece uma vez só, e o que se grava volta igual', () => {
    const estado = abrir(nome, hoje);
    expect(estado).toMatchObject({ versao: 2, blocosPorAtualizar: false });
    expect(abrirODia(estado, em(hoje, '20:00'))).toBe(estado);
    expect(valor(lerEstado(JSON.stringify(estado)))).toEqual(estado);
  });

  it('CA-57: desfazer devolve dias, tipos e distâncias, com os blocos novos', () => {
    const estado = valor(desfazer(abrir(nome, hoje), em(hoje)));
    const { retorno } = antigo;
    const origem = [antigo.plano!, ...antigo.anteriores].find(
      ({ id }) => id === retorno!.plano.id,
    )!;
    const intactas = origem.semanas.slice(0, retorno!.semanasIntactas);
    const esperado = doPlano({ semanas: [...intactas, ...retorno!.plano.semanas] });
    const semSituacao = (treino: Treino) => sem(igual(treino), 'situacao');
    expect(doPlano(estado.plano).map(semSituacao)).toEqual(esperado.map(semSituacao));
    const faltam = doPlano(estado.plano).filter(
      (treino) => ehCorrida(treino) && treino.data >= hoje && treino.situacao !== 'feito',
    );
    expect(faltam.length).toBeGreaterThan(0);
    expect(faltam.flatMap(problemasDoTreino)).toEqual([]);
  });
});

describe('o que volta depois da atualização (RN-69)', () => {
  const HOJE = '2027-02-24';

  it('treino feito que se desmarca continua como estava', () => {
    const estado = abrir('plano-b', HOJE);
    const { id, blocos } = treinoEm(estado, HOJE, 'intervalado');
    const desmarcado = abrirODia(valor(desmarcar(estado, id, em(HOJE))), em(HOJE));
    expect(treinoEm(desmarcado, HOJE, 'intervalado').blocos).toEqual(blocos);
    expect(blocos.map(({ zona }) => zona)).toEqual([null, null, null]);
    // Ao ir para outro dia, ganha os blocos novos.
    const opcao = opcoesDeDia(desmarcado, id, em(HOJE)).find(({ recusa }) => recusa === null)!;
    const movido = mudar(desmarcado, { tipo: 'mover', treinoId: id, para: opcao.data }, HOJE);
    expect(problemasDoTreino(treinoEm(movido, opcao.data, 'intervalado'))).toEqual([]);
  });

  it('treino tirado volta com os blocos novos', () => {
    const estado = abrir('plano-b', HOJE);
    const tirado = todos(estado).find(({ data }) => data === '2027-02-26')!;
    expect(tirado.situacao).toBe('naoFeito');
    const depois = valor(voltarParaOPlano(estado, tirado.id, em(HOJE)));
    expect(treinoEm(depois, '2027-02-26')).toMatchObject({ situacao: 'previsto', distanciaKm: 7 });
    expect(problemasDoTreino(treinoEm(depois, '2027-02-26'))).toEqual([]);
  });

  it('pendente refeito em outro dia ganha os blocos novos, e o original fica', () => {
    const estado = abrir('plano-b', HOJE);
    const pendente = treinoEm(estado, '2027-02-22', 'leve');
    const para = opcoesDeDia(estado, pendente.id, em(HOJE)).find(({ acao }) => acao === 'livre')!;
    const depois = mudar(estado, { tipo: 'mover', treinoId: pendente.id, para: para.data }, HOJE);
    expect(todos(depois).find(({ id }) => id === pendente.id)!.blocos).toEqual(pendente.blocos);
    const novo = treinoEm(depois, para.data, 'leve');
    expect(novo.blocos.map(({ distanciaKm }) => distanciaKm)).toEqual([1, 5.5, 0.5]);
  });

  it('P-202: voltar ao dia original apaga a nota, mesmo com outra duração estimada', () => {
    const estado = abrir('plano-b', HOJE);
    const { id, antes, duracaoMin } = treinoEm(estado, '2027-03-04', 'limiar');
    expect(antes).toMatchObject({ data: '2027-03-03' });
    expect(duracaoMin).not.toBe(antes!.duracaoMin);
    const volta = mudar(estado, { tipo: 'mover', treinoId: id, para: '2027-03-03' }, HOJE);
    expect(treinoEm(volta, '2027-03-03', 'limiar').antes).toBeNull();
  });

  it('treino que não dá para refazer fica como estava, e o plano abre', () => {
    const quebrado = JSON.parse(gravado('plano-b')) as {
      plano: { semanas: { treinos: Treino[] }[] };
    };
    const longao = quebrado.plano.semanas[7]!.treinos.find(({ tipo }) => tipo === 'longao')!;
    // Um limiar com mais repetições do que cabem na distância.
    Object.assign(longao, {
      tipo: 'limiar',
      blocos: [{ ...longao.blocos[0], papel: 'repeticoes', vezes: 20, distanciaKm: 0.55 }],
    });
    const estado = abrirODia(valor(lerEstado(JSON.stringify(quebrado))), em(HOJE));
    const salvo = todos(estado).find(({ id }) => id === longao.id)!;
    expect(semCamposNovos(salvo)).toEqual(longao);
    expect(problemasDoTreino(treinoEm(estado, '2027-03-05', 'leve'))).toEqual([]);
  });

  it('CA-74: corrida e caminhada sem etapa fica como estava, e as outras se atualizam', () => {
    const quebrado = JSON.parse(gravado('caminhada')) as Estado;
    const estragar = ({ semanas }: Pick<Plano, 'semanas'>) => {
      const treino = semanas
        .flatMap(({ treinos }) => treinos ?? [])
        .find((t) => ehCorrida(t) && t.data > '2027-01-06')!;
      Object.assign(treino, { etapa: null });
      return structuredClone(treino);
    };
    const doPlanoSalvo = estragar(quebrado.plano!);
    const deDesfazer = estragar(quebrado.retorno!.plano);
    const estado = abrirODia(valor(lerEstado(JSON.stringify(quebrado))), em('2027-01-06'));
    const achar = (onde: Pick<Plano, 'semanas'>, id: string) =>
      doPlano(onde).find((treino) => treino.id === id)!;
    expect(semCamposNovos(achar(estado.plano!, doPlanoSalvo.id))).toEqual(doPlanoSalvo);
    expect(semCamposNovos(achar(estado.retorno!.plano, deDesfazer.id))).toEqual(deDesfazer);
    const outros = todos(estado).filter(
      (t) => ehCorrida(t) && t.id !== doPlanoSalvo.id && t.data >= '2027-01-06',
    );
    expect(outros.length).toBeGreaterThan(2);
    expect(outros.flatMap(problemasDoTreino)).toEqual([]);
    expect(estado.blocosPorAtualizar).toBe(false);
  });

  it('com o relógio do aparelho atrasado, espera em vez de refazer dia passado', () => {
    const guardado = valor(lerEstado(gravado('plano-b')));
    expect(abrirODia(guardado, em('2027-02-10'))).toBe(guardado);
  });

  it('antes de o plano começar, os treinos também ganham os blocos', () => {
    const guardado = valor(lerEstado(gravado('caminhada')));
    const { plano } = abrirODia({ ...guardado, emCurso: null }, em('2027-01-01'));
    expect(
      doPlano(plano)
        .filter(ehCorrida)
        .filter((t) => t.situacao !== 'feito')
        .flatMap(problemasDoTreino),
    ).toEqual([]);
  });
});
