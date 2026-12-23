// Milhares de casos sorteados, com semente fixa: o mesmo número dá sempre os mesmos casos.
// Para uma varredura maior, fora da CI:
//   PLANOS=100000 VIDAS=3000 SEMENTE=7 npx jest --selectProjects unit:pacotes propriedades
import { describe, expect, it } from '@jest/globals';

import { pararEMudar, viverAoAcaso } from './acaso';
import { comDetalhe, comecar, completas, planoDe, sorteio } from './apoio';
import { problemasDoPlano, sortearHistorico, sortearRespostas } from './invariantes';

const numero = (nome: string, padrao: number) => Number(process.env[nome] ?? padrao);
const PLANOS = numero('PLANOS', 2500);
const VIDAS = numero('VIDAS', 100);
const SEMENTE = numero('SEMENTE', 1);
const HOJE = '2027-01-04';
const LIMITE_MS = 60 * 60 * 1000;

describe('propriedades', () => {
  it(
    `CA-08 e RN-31: ${PLANOS} combinações de respostas dão planos sem nenhum erro de coerência`,
    () => {
      const s = sorteio(SEMENTE);
      for (let i = 0; i < PLANOS; i++) {
        const respostas = sortearRespostas(s, HOJE);
        const plano = planoDe(completas(respostas, HOJE));
        const problemas = problemasDoPlano(plano, comDetalhe(plano));
        if (problemas.length > 0) {
          throw new Error(`Caso ${i}: ${problemas[0]}\n${JSON.stringify(respostas)}`);
        }
      }
    },
    LIMITE_MS,
  );

  it(
    `P-70 e RN-41: ${PLANOS} planos depois de outro respeitam o teto e a recuperação`,
    () => {
      const s = sorteio(SEMENTE * 17);
      let recuperando = 0;
      for (let i = 0; i < PLANOS; i++) {
        const base = sortearRespostas(s, HOJE);
        const respostas = { ...base, historico: sortearHistorico(s, base.inicio!)! };
        const plano = planoDe(completas(respostas, HOJE));
        if (plano.semanas[0]!.tipo === 'recuperacao') recuperando += 1;
        const problemas = problemasDoPlano(plano, comDetalhe(plano));
        if (problemas.length > 0) {
          throw new Error(`Caso ${i}: ${problemas[0]}\n${JSON.stringify(respostas)}`);
        }
      }
      expect(recuperando).toBeGreaterThan(PLANOS / 5);
    },
    LIMITE_MS,
  );

  it(
    `P-75: ${VIDAS} pessoas param 7, 14, 28 dias e mudam a data ou o plano`,
    () => {
      let chegaram = 0;
      for (let i = 0; i < VIDAS; i++) {
        const s = sorteio(SEMENTE * 300_000 + i);
        const respostas = sortearRespostas(s, HOJE);
        const dias = s.um([7, 8, 14, 15, 21, 28, 29, 37]);
        const erros = pararEMudar(s, comecar(respostas, HOJE), HOJE, dias);
        if (erros) chegaram += 1;
        if (erros && erros.length > 0) {
          throw new Error(`Pessoa ${i}, ${dias} dias: ${erros[0]}\n${JSON.stringify(respostas)}`);
        }
      }
      expect(chegaram).toBeGreaterThan(VIDAS / 4);
    },
    LIMITE_MS,
  );

  it(
    `RN-31.7, RN-42 e RN-85: ${VIDAS} pessoas mexendo ao acaso nunca estragam o estado, o passado nem um comentário`,
    () => {
      const total = new Map<string, number>();
      for (let i = 0; i < VIDAS; i++) {
        const s = sorteio(SEMENTE * 100_000 + i);
        const respostas = sortearRespostas(s, HOJE);
        const { erros, acoes } = viverAoAcaso(s, comecar(respostas, HOJE), HOJE, 60);
        if (erros.length > 0) {
          throw new Error(`Pessoa ${i}: ${erros[0]}\n${JSON.stringify(respostas)}`);
        }
        for (const [acao, vezes] of acoes) total.set(acao, (total.get(acao) ?? 0) + vezes);
      }
      // O sorteio passou por todas as ações, e não só pelas fáceis.
      expect([...total.keys()].sort()).toEqual([
        ...['abrir', 'desfazer', 'desmarcar', 'marcarFeito', 'marcarNaoFeito', 'mover'],
        ...[
          'mudarData',
          'mudarRitmo',
          'planoNovo',
          'recomecar',
          'registrar',
          'semanaMaisLeve',
          'tirar',
          'voltar',
        ],
      ]);
    },
    LIMITE_MS,
  );
});
