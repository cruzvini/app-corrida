// O que o app diz do plano, em muitas pessoas sorteadas: nenhuma prévia fala no passado, nenhuma
// confirmação fala no presente, e o longão escrito é sempre um que está na semana (RN-116 e RN-118).
import * as motor from '@app-corrida/rules-engine';
import type { DataISO, Estado, Pedido, Treino } from '@app-corrida/rules-engine';
import { describe, expect, test } from '@jest/globals';

import {
  montarConfirmacao,
  montarPrevia,
  montarTelaDoPlano,
} from '../../../../apps/mobile/src/estado';
import { comPlano, comum, contexto, PLANO_A, PLANO_B, treinosDe, viver } from '../estado/apoio';

/** Sorteio com semente: o mesmo número dá sempre os mesmos casos. */
function sorteio(semente: number) {
  let atual = semente;
  const ate = (n: number) => {
    atual = (atual * 48271) % 2147483647;
    return atual % n;
  };
  return { ate, um: <T,>(lista: readonly T[]): T | undefined => lista[ate(lista.length || 1)] };
}

const JA_FEITO =
  /(^|[\s"(])(foi|foram|trocaram|passou|passaram|saiu|saíram|ficou|ficaram|mudou|mudaram)(?=[\s.,;:]|$)|agora (é|ele|usa)|Antes era|data de antes/i;
const AINDA_NAO = /(^|\s)(vai|vão|trocam|sai|passa|fica)(?=\s)/;

/** Todo texto de uma tela, menos os nomes de campo. */
function textos(valor: unknown): string[] {
  if (typeof valor === 'string') return [comum(valor)];
  if (Array.isArray(valor)) return valor.flatMap(textos);
  return valor && typeof valor === 'object' ? Object.values(valor).flatMap(textos) : [];
}

const NOMES = ['naoPraticante e corrida e caminhada', 'intermediário com meta'] as const;
const PLANOS = { [NOMES[0]]: PLANO_A, [NOMES[1]]: PLANO_B };

function pedidosDe(estado: Estado, hoje: DataISO, s: ReturnType<typeof sorteio>): Pedido[] {
  const podeMudar = ({ situacao, data }: Treino) => situacao === 'previsto' && data >= hoje;
  const treinoId = s.um(treinosDe(estado).filter(podeMudar))?.id;
  const dias = treinoId ? motor.opcoesDeDia(estado, treinoId, contexto(hoje)) : [];
  const para = s.um(dias.filter(({ recusa }) => recusa === null))?.data;
  const { dataDoObjetivo } = estado.plano!.respostas;
  const pedidos: Pedido[] = [
    { tipo: 'semanaMaisLeve' },
    { tipo: 'mudarData', data: motor.somarDias(dataDoObjetivo!, 7 * (1 + s.ate(4))) },
    { tipo: 'mudarRitmo', tempoRecente: { distanciaKm: 5, segundos: 1300 + s.ate(900) } },
    { tipo: 'mudarRitmo', tempoRecente: null },
  ];
  if (!treinoId) return pedidos;
  pedidos.push(
    { tipo: 'tirar', treinoId, encaixar: true },
    { tipo: 'tirar', treinoId, encaixar: false },
  );
  return para ? [...pedidos, { tipo: 'mover', treinoId, para }] : pedidos;
}

/** O longão da linha é o maior ativo da semana; sem nenhum, a linha diz só o volume. */
function conferirOLongao(estado: Estado, hoje: DataISO) {
  const linhas = montarTelaDoPlano(estado, contexto(hoje))!.grupos.flatMap((g) => g.semanas);
  for (const { numero, treinos, etapa, tipo } of estado.plano!.semanas) {
    const linha = linhas.find(({ chave }) => chave === String(numero));
    if (!treinos || etapa !== null || tipo === 'objetivo' || !linha) continue;
    const longoes = treinos.filter((t) => t.tipo === 'longao' && t.situacao !== 'naoFeito');
    const escrito = /longão de ([\d,]+) km/.exec(comum(linha.apoio))?.[1];
    expect(escrito ? Number(escrito.replace(',', '.')) : null).toBe(
      longoes.length > 0 ? Math.max(...longoes.map(({ distanciaKm }) => distanciaKm!)) : null,
    );
  }
}

describe('o que o app diz, em pessoas sorteadas', () => {
  test.each(NOMES)('CA-153 a CA-157: %s', async (nome) => {
    const vistos = new Set<string>();
    const inicio = '2027-01-06';
    const inicial = await comPlano(PLANOS[nome], inicio);
    for (let semente = 1; semente <= 12; semente++) {
      const s = sorteio(semente * 7919);
      let hoje: DataISO = inicio;
      let estado = inicial;
      for (let passo = 0; passo < 6; passo++) {
        const ate = motor.somarDias(hoje, 1 + s.ate(6));
        estado = viver(estado, hoje, motor.somarDias(ate, -1), () => s.ate(5) > 0);
        hoje = ate;
        estado = motor.abrirODia(estado, contexto(hoje));
        const novos: Estado[] = [];
        for (const pedido of pedidosDe(estado, hoje, s)) {
          const previa = motor.prever(estado, pedido, contexto(hoje));
          if (!previa.ok) continue;
          vistos.add(previa.valor.descricao.tipo);
          for (const texto of textos(montarPrevia(estado, previa.valor))) {
            expect(texto).not.toMatch(JA_FEITO);
          }
          const novo = motor.aplicar(estado, previa.valor, contexto(hoje));
          if (!novo.ok) throw new Error(novo.erro);
          const dito = montarConfirmacao(novo.valor, contexto(hoje), novo.valor.mudancas[0]!.id);
          expect(comum(dito?.texto)).toMatch(/^Pronto\. /);
          expect(comum(dito?.texto)).not.toMatch(AINDA_NAO);
          conferirOLongao(novo.valor, hoje);
          novos.push(novo.valor);
        }
        estado = s.um(novos) ?? estado;
      }
    }
    // O sorteio passou por todas as mudanças que aquele plano aceita.
    expect([...vistos].sort()).toEqual(
      expect.arrayContaining(['mover', 'mudarData', 'mudarRitmo', 'semanaMaisLeve', 'tirar']),
    );
  });
});
