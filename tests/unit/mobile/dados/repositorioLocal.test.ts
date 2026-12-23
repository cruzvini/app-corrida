// O repositório no aparelho: fila de gravação, falhas como resultado e apagar de verdade.
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals';

import { criarRepositorioLocal, type Armazenamento } from '../../../../apps/mobile/src/dados';

const CHAVE = 'live-run/estado';

const estado = (revisao: number): Estado => ({
  versao: 3,
  revisao,
  rascunho: null,
  plano: null,
  anteriores: [],
  mudancas: [],
  retorno: null,
  emCurso: null,
  registros: [],
  dispensados: [],
  blocosPorAtualizar: false,
});

/** Armazenamento na memória em que cada gravação só termina quando o teste manda. */
function armazenamentoLento() {
  const guardado = new Map<string, string>();
  const gravacoes: { texto: string; terminar: () => void; falhar: () => void }[] = [];
  const armazenamento: Armazenamento = {
    getItem: async (chave: string) => guardado.get(chave) ?? null,
    setItem: (chave: string, texto: string) =>
      new Promise<void>((resolver, rejeitar) => {
        gravacoes.push({
          texto,
          terminar: () => {
            guardado.set(chave, texto);
            resolver();
          },
          falhar: () => rejeitar(new Error('disco cheio')),
        });
      }),
    removeItem: async (chave: string) => void guardado.delete(chave),
  };
  return { armazenamento, gravacoes, guardado };
}

const revisaoDe = (texto: string | undefined) => (JSON.parse(texto ?? '{}') as Estado).revisao;
/** Deixa as promessas já resolvidas andarem. */
const respirar = () => new Promise((continuar) => setImmediate(continuar));

const ler = jest.fn((json: unknown) => ({
  ok: true as const,
  valor: JSON.parse(json as string) as Estado,
}));

describe('repositório no aparelho', () => {
  const console_ = (['log', 'info', 'warn', 'error', 'debug'] as const).map((nivel) =>
    jest.spyOn(console, nivel).mockImplementation(() => undefined),
  );
  beforeEach(() => {
    ler.mockClear();
  });

  // Dado pessoal nunca vai para log (requisito 2 de Segurança).
  afterEach(() => {
    for (const espiao of console_) expect(espiao).not.toHaveBeenCalled();
  });

  test('na primeira vez não há nada', async () => {
    const repositorio = criarRepositorioLocal(ler, armazenamentoLento().armazenamento);
    expect(await repositorio.ler()).toEqual({ ok: true, valor: null });
    expect(ler).not.toHaveBeenCalled();
  });

  test('guarda e lê o mesmo estado', async () => {
    const { armazenamento, gravacoes } = armazenamentoLento();
    const repositorio = criarRepositorioLocal(ler, armazenamento);
    const gravada = repositorio.gravar(estado(7));
    gravacoes[0]!.terminar();
    expect(await gravada).toEqual({ ok: true, valor: null });
    expect(await repositorio.ler()).toEqual({ ok: true, valor: estado(7) });
  });

  test('nunca grava duas vezes ao mesmo tempo, e a última vence', async () => {
    const { armazenamento, gravacoes, guardado } = armazenamentoLento();
    const repositorio = criarRepositorioLocal(ler, armazenamento);
    const todas = [1, 2, 3, 4].map((revisao) => repositorio.gravar(estado(revisao)));
    await respirar();
    expect(gravacoes.map(({ texto }) => revisaoDe(texto))).toEqual([1]);

    gravacoes[0]!.terminar();
    await respirar();
    // As do meio não chegam ao disco.
    expect(gravacoes.map(({ texto }) => revisaoDe(texto))).toEqual([1, 4]);
    gravacoes[1]!.terminar();

    expect(await Promise.all(todas)).toEqual(Array(4).fill({ ok: true, valor: null }));
    expect(revisaoDe(guardado.get(CHAVE))).toBe(4);
  });

  test('uma falha vira resultado e não trava a próxima', async () => {
    const { armazenamento, gravacoes, guardado } = armazenamentoLento();
    const repositorio = criarRepositorioLocal(ler, armazenamento);
    const primeira = repositorio.gravar(estado(1));
    gravacoes[0]!.falhar();
    expect(await primeira).toEqual({ ok: false, erro: 'gravacao' });

    const segunda = repositorio.gravar(estado(2));
    gravacoes[1]!.terminar();
    expect(await segunda).toEqual({ ok: true, valor: null });
    expect(revisaoDe(guardado.get(CHAVE))).toBe(2);
  });

  test('falha ao ler e dado que o motor recusa', async () => {
    const { armazenamento } = armazenamentoLento();
    const semDisco = {
      ...armazenamento,
      getItem: () => Promise.reject(new Error('sem acesso')),
    } as Armazenamento;
    expect(await criarRepositorioLocal(ler, semDisco).ler()).toEqual({
      ok: false,
      erro: 'leitura',
    });

    const comLixo = { ...armazenamento, getItem: async () => '{' } as Armazenamento;
    const recusar = () => ({ ok: false as const, erro: 'json' as const });
    expect(await criarRepositorioLocal(recusar, comLixo).ler()).toEqual({
      ok: false,
      erro: 'json',
    });
  });

  test('apagar tira a chave, inclusive com gravação em curso e outra na espera', async () => {
    const { armazenamento, gravacoes, guardado } = armazenamentoLento();
    guardado.set('outra', 'fica');
    const repositorio = criarRepositorioLocal(ler, armazenamento);
    void repositorio.gravar(estado(1));
    const naEspera = repositorio.gravar(estado(2));
    const apagada = repositorio.apagar();
    await respirar();
    gravacoes[0]!.terminar();

    expect(await apagada).toEqual({ ok: true, valor: null });
    expect(await naEspera).toEqual({ ok: true, valor: null });
    expect(gravacoes).toHaveLength(1);
    expect([...guardado.keys()]).toEqual(['outra']);
    expect(await repositorio.ler()).toEqual({ ok: true, valor: null });
  });

  test('depois de apagar, uma gravação nova vale', async () => {
    const { armazenamento, gravacoes, guardado } = armazenamentoLento();
    const repositorio = criarRepositorioLocal(ler, armazenamento);
    const apagada = repositorio.apagar();
    const nova = repositorio.gravar(estado(1));
    expect(await apagada).toEqual({ ok: true, valor: null });
    await respirar();
    gravacoes[0]!.terminar();
    await nova;
    expect(revisaoDe(guardado.get(CHAVE))).toBe(1);
  });

  test('apagar que não apagou é falha', async () => {
    const { armazenamento, guardado } = armazenamentoLento();
    guardado.set(CHAVE, JSON.stringify(estado(1)));
    const teimoso = { ...armazenamento, removeItem: async () => undefined } as Armazenamento;
    expect(await criarRepositorioLocal(ler, teimoso).apagar()).toEqual({
      ok: false,
      erro: 'gravacao',
    });
  });
});
