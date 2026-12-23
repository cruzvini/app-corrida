import { describe, expect, it } from '@jest/globals';

import {
  criarProvedorFalso,
  gerarPlano,
  identificar,
  provedorLocal,
} from '@app-corrida/ai-provider';
import { completarRespostas, type Respostas } from '@app-corrida/rules-engine';

const HOJE = '2027-01-06';
const CONTEXTO = { hoje: HOJE, agora: `${HOJE}T09:00:00.000Z` };

function respostas(): Respostas {
  const completas = completarRespostas(
    {
      objetivo: 'melhorarTempo',
      distanciaKm: 10,
      nivel: 'intermediario',
      corridaMaisLongaKm: 8,
      idade: 34,
      corridasPorSemana: 4,
      inicio: HOJE,
      dataDoObjetivo: '2027-03-14',
      tempoRecente: { distanciaKm: 5, segundos: 1680 },
    },
    HOJE,
  );
  if (!completas.ok) throw new Error('respostas');
  return completas.valor;
}

describe('provedor local (ADR 0231)', () => {
  it('propõe o plano inteiro, com treinos só nas duas primeiras semanas (RN-30)', async () => {
    const resultado = await gerarPlano(provedorLocal, respostas(), CONTEXTO);
    if (!resultado.ok) throw new Error(resultado.erro);
    const { semanas, respostas: usadas, criadoEm } = resultado.valor;
    expect(semanas).toHaveLength(10);
    expect(semanas.filter(({ treinos }) => treinos !== null)).toHaveLength(2);
    expect(usadas).toEqual(respostas());
    expect(criadoEm).toBe(CONTEXTO.agora);
  });

  it('é determinístico: as mesmas respostas dão o mesmo plano', async () => {
    const [um, outro] = await Promise.all([
      gerarPlano(provedorLocal, respostas(), CONTEXTO),
      gerarPlano(provedorLocal, respostas(), CONTEXTO),
    ]);
    expect(um).toEqual(outro);
  });
});

describe('qualquer provedor passa pelo motor (ADR 0022)', () => {
  it('proposta boa vira plano', async () => {
    const proposta = await provedorLocal.proporPlano({ respostas: respostas() });
    const resultado = await gerarPlano(criarProvedorFalso(proposta), respostas(), CONTEXTO);
    expect(resultado.ok).toBe(true);
  });

  it('CA-13: provedor que falha, formato errado e incoerência viram motivo, sem exceção', async () => {
    const gerar = (resposta: unknown) =>
      gerarPlano(criarProvedorFalso(resposta), respostas(), CONTEXTO);
    expect(await gerar(new Error('sem rede'))).toEqual({ ok: false, erro: 'provedor' });
    expect(await gerar('um plano ótimo')).toEqual({ ok: false, erro: 'formato' });
    expect(await gerar({ versao: 1, semanas: [] })).toEqual({ ok: false, erro: 'incoerente' });
  });

  it('ADR 0106: ao provedor só chegam as respostas do setup', async () => {
    const falso = criarProvedorFalso(null);
    await gerarPlano(falso, respostas(), CONTEXTO);
    expect(falso.pedidos).toHaveLength(1);
    expect(Object.keys(falso.pedidos[0]!)).toEqual(['respostas']);
    expect(Object.keys(falso.pedidos[0]!.respostas).sort()).toEqual([
      ...['atividades', 'corridaMaisLongaKm', 'corridasPorSemana', 'dataDoObjetivo'],
      ...['dataSugerida', 'distanciaKm', 'historico', 'idade', 'inicio', 'metaSegundos'],
      ...['metaSugerida', 'nivel', 'objetivo', 'tempoRecente'],
    ]);
  });
});

it('o pacote responde ao teste de fumaça do app (ADR 0134)', () => {
  expect(identificar()).toBe('@app-corrida/ai-provider');
});
