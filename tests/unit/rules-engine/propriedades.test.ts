// Milhares de casos sorteados, com semente fixa: o mesmo número dá sempre os mesmos casos.
// Para uma varredura maior, fora da CI:
//   PLANOS=100000 VIDAS=3000 SEMENTE=7 npx jest --selectProjects unit:pacotes propriedades
import { describe, expect, it } from '@jest/globals';

import { viverAoAcaso } from './acaso';
import { comDetalhe, comecar, completas, planoDe, sorteio } from './apoio';
import { problemasDoPlano, sortearRespostas } from './invariantes';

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
    `RN-31.7 e RN-42: ${VIDAS} pessoas mexendo ao acaso nunca estragam o estado nem o passado`,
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
        ...['mudarData', 'planoNovo', 'semanaMaisLeve', 'tirar', 'voltar'],
      ]);
    },
    LIMITE_MS,
  );
});
