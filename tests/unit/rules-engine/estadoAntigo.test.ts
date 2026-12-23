// Estado da versão 1 gravado pelo motor da rodada 1 (commit 4d0521c), sem os campos novos: Avançado
// que fez 21,1 km em 31/01/2027, montou um plano de 10 km com o longão de 21 km da P-70 e ficou 14
// dias sem correr. Está em .txt, numa linha só, como o app o gravou.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  ajusteDaSemana,
  desfazer,
  lerEstado,
  marcarFeito,
  mudarRespostas,
  opcoesDeDia,
  respostasParaMudar,
  riscosEmVigor,
  semanasAnteriores,
  type Estado,
  type Pedido,
} from '@app-corrida/rules-engine';

import { completas, em, mudar, planoDe, treinoEm, valor, viver } from './apoio';

const gravado = readFileSync(join(__dirname, 'dados', 'estado-v1-rodada1.txt'), 'utf8');
const HOJE = '2027-02-24';

/** O que a leitura acrescenta aos blocos de antes da entrega 002: ainda sem zona. */
function comCamposNovos(_: string, valor: unknown): unknown {
  if (typeof valor !== 'object' || valor === null || !('vezes' in valor)) return valor;
  return 'papel' in valor
    ? { ...valor, zona: null }
    : { ...valor, intensidade: 'leve', zona: null };
}

const ler = (): Estado => valor(lerEstado(gravado));

describe('estado gravado antes da rodada 2', () => {
  it('abre com tudo dentro; o motivo antigo só ganha a etapa que faltava', () => {
    const estado = ler();
    const antigo = JSON.parse(gravado, comCamposNovos) as Estado;
    expect(estado.plano).toEqual(antigo.plano);
    expect(estado.anteriores).toEqual(antigo.anteriores);
    expect(estado.mudancas[0]!.descricao).toEqual({
      tipo: 'ajusteDaSemana',
      motivos: [{ tipo: 'voltaAosPoucos', dias: 7, longaoKm: null, etapa: null }],
    });
    // Gravar e ler de novo não muda mais nada.
    expect(valor(lerEstado(JSON.stringify(estado)))).toEqual(estado);
  });

  it('abrir o dia não mexe no passado, e as consultas respondem', () => {
    const estado = ler();
    const aberto = abrirODia(estado, em(HOJE));
    expect(abrirODia(aberto, em(HOJE))).toBe(aberto);
    const passado = ({ plano }: Estado) =>
      plano!.semanas.flatMap(({ treinos }) => treinos ?? []).filter(({ data }) => data < HOJE);
    expect(passado(aberto)).toEqual(passado(estado));
    expect(semanasAnteriores(aberto, HOJE).map(({ semanas }) => semanas.length)).toEqual([3, 4]);
    expect(riscosEmVigor(aberto.plano!, HOJE, aberto.anteriores)).toEqual(expect.any(Array));
    expect(ajusteDaSemana(aberto, HOJE)).toBeNull();
  });

  it('o longão acima do teto novo não impede nenhuma mudança', () => {
    const estado = abrirODia(ler(), em(HOJE));
    const { id } = treinoEm(estado, '2027-02-25');
    const idade = mudarRespostas(respostasParaMudar(estado, HOJE)!, { idade: 40 });
    const [opcao] = opcoesDeDia(estado, id, em(HOJE)).filter(({ recusa }) => recusa === null);
    const pedidos: Pedido[] = [
      { tipo: 'mover', treinoId: id, para: opcao!.data },
      { tipo: 'tirar', treinoId: id, encaixar: false },
      { tipo: 'semanaMaisLeve' },
      { tipo: 'mudarData', data: '2027-04-11' },
      { tipo: 'mudarData', data: '2027-02-28' },
      { tipo: 'planoNovo', plano: planoDe(completas(idade, HOJE)) },
    ];
    for (const pedido of pedidos) {
      const depois = mudar(estado, pedido, HOJE);
      expect(valor(desfazer(depois, em(HOJE))).plano).toEqual(estado.plano);
    }
  });

  it('o plano novo a partir dele já segue as regras novas', () => {
    const estado = abrirODia(ler(), em(HOJE));
    const respostas = respostasParaMudar(estado, HOJE)!;
    // 15 dias parado: 70% da maior marcada, que era o longão de 21 km de 07/02.
    expect(respostas).toMatchObject({
      corridaMaisLongaKm: 14.5,
      historico: { maiorCorridaKm: 21, pausa: { dias: 15, km: 14.5 } },
    });
    const plano = planoDe(completas(respostas, HOJE));
    const longoes = plano.semanas.flatMap(({ longaoKm }) => longaoKm ?? []);
    expect(Math.max(...longoes)).toBeLessThanOrEqual(14.5);
  });

  it('a vida continua até o fim do plano', () => {
    const estado = viver(ler(), HOJE, '2027-03-15');
    const { id } = treinoEm(estado, '2027-03-14', 'objetivo');
    expect(marcarFeito(estado, id, em('2027-03-15')).ok).toBe(true);
    expect(semanasAnteriores(estado, '2027-03-15')[0]!.semanas).toHaveLength(6);
  });
});
