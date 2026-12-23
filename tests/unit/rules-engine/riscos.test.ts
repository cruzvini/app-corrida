import { describe, expect, it } from '@jest/globals';

import {
  avisosDoSetup,
  limitesDaData,
  mudarRespostas,
  somarDias,
  validarSetup,
  type AvisoDeRisco,
  type RespostasParciais,
} from '@app-corrida/rules-engine';

import { BASE, completas, HOJE, planoDe, PLANO_A, PLANO_B } from './apoio';

const SEGUNDA = '2027-01-04';
const avisos = (respostas: RespostasParciais, hoje = HOJE) => avisosDoSetup(respostas, hoje);
const codigos = (respostas: RespostasParciais) =>
  avisos(respostas).map(({ risco }) => risco.codigo);
const aviso = (respostas: RespostasParciais, codigo: string): AvisoDeRisco | undefined =>
  avisos(respostas).find(({ risco }) => risco.codigo === codigo);

/** Aplicar a alternativa sempre dá um setup válido. */
function aplicar(respostas: RespostasParciais, codigo: string, qual = 0): RespostasParciais {
  const novas = aviso(respostas, codigo)!.alternativas[qual]!.respostas;
  expect(validarSetup(novas, HOJE)).toEqual([]);
  return novas;
}

describe('RK-1, prazo curto', () => {
  const NIVEL = {
    'Não praticante': { nivel: 'naoPraticante' },
    'Iniciante, 0': { nivel: 'iniciante', corridaMaisLongaKm: 0 },
    'Iniciante, 5 km': { nivel: 'iniciante', corridaMaisLongaKm: 5 },
    'Intermediário, 8 km': { nivel: 'intermediario', corridaMaisLongaKm: 8 },
    'Avançado, 12 km': { nivel: 'avancado', corridaMaisLongaKm: 12 },
  } as const;
  const DISTANCIAS = [3, 5, 10, 21.1, 42.2];

  it.each([
    ['Não praticante', [9, 12, 24, 35, 43]],
    ['Iniciante, 0', [5, 8, 20, 31, 39]],
    ['Iniciante, 5 km', [0, 0, 12, 24, 31]],
    ['Intermediário, 8 km', [0, 0, 4, 16, 25]],
    ['Avançado, 12 km', [0, 0, 0, 8, 18]],
  ] as const)('RN-32: limites da tabela de referência, %s', (nome, limites) => {
    limites.forEach((limite, i) => {
      const comSemanas = (semanas: number) => {
        const dataDoObjetivo = somarDias(SEGUNDA, semanas * 7 - 1);
        const respostas = {
          ...PLANO_A,
          ...NIVEL[nome],
          distanciaKm: DISTANCIAS[i]!,
          dataDoObjetivo,
        };
        return avisos(respostas, SEGUNDA).some(({ risco }) => risco.codigo === 'RK-1');
      };
      // Zero é nunca avisar, nem com 1 semana.
      expect(comSemanas(Math.max(1, limite))).toBe(false);
      if (limite > 0) expect(comSemanas(limite - 1)).toBe(true);
    });
  });

  it('CA-04: 21,1 km em 8 semanas dá uma data e uma distância que resolvem', () => {
    const respostas = {
      ...BASE,
      corridaMaisLongaKm: 5,
      distanciaKm: 21.1,
      dataDoObjetivo: '2027-03-07',
    };
    const { risco, alternativas } = aviso(respostas, 'RK-1')!;
    expect(risco).toEqual({
      codigo: 'RK-1',
      motivo: 'prazoCurto',
      distanciaKm: 21.1,
      semanas: 9,
      data: '2027-03-07',
    });
    expect(alternativas.map(({ tipo }) => tipo)).toEqual(['data', 'distancia']);
    expect(alternativas[1]).toMatchObject({ distanciaKm: 8, data: '2027-03-07' });
    expect(codigos(aplicar(respostas, 'RK-1', 0))).not.toContain('RK-1');
    expect(codigos(aplicar(respostas, 'RK-1', 1))).not.toContain('RK-1');
    // Uma distância inteira a mais já não caberia.
    expect(codigos({ ...respostas, distanciaKm: 9 })).toContain('RK-1');
    // E dá para seguir: o risco fica no plano (CA-05).
    expect(planoDe(completas(respostas)).riscos).toContainEqual(risco);
  });

  it('RN-33: em "Melhorar o tempo", a data sugerida é fixada, porque lá ela é obrigatória', () => {
    const respostas = { ...PLANO_B, distanciaKm: 21.1, dataDoObjetivo: '2027-02-21' };
    const data = aviso(respostas, 'RK-1')!.alternativas[0]!;
    expect(data.respostas.dataDoObjetivo).toBe(data.tipo === 'data' ? data.data : null);
  });

  it('P-12: na data-limite, só sobra a distância menor', () => {
    const longe = { ...PLANO_A, corridasPorSemana: 1, distanciaKm: 42.2, idade: 65, inicio: HOJE };
    const { alternativas } = aviso({ ...longe, dataDoObjetivo: limitesDaData(HOJE).max }, 'RK-1')!;
    expect(alternativas.map(({ tipo }) => tipo)).toEqual(['distancia']);
  });

  it('sem distância que caiba, sobra só a data', () => {
    const amanha = { ...PLANO_A, inicio: HOJE, dataDoObjetivo: somarDias(HOJE, 1) };
    expect(aviso(amanha, 'RK-1')!.alternativas.map(({ tipo }) => tipo)).toEqual(['data']);
  });
});

describe('os outros riscos do setup', () => {
  it('RN-32, RK-2: acima de 25 km para quem começa e de 42,2 km para todos', () => {
    const iniciante = { ...BASE, nivel: 'iniciante' } as const;
    expect(codigos({ ...iniciante, distanciaKm: 25 })).not.toContain('RK-2');
    expect(aviso({ ...iniciante, distanciaKm: 25.1 }, 'RK-2')).toMatchObject({
      risco: { motivo: 'acimaDoNivel' },
      alternativas: [{ tipo: 'distancia', distanciaKm: 21.1 }],
    });
    expect(codigos({ ...BASE, distanciaKm: 42.2 })).not.toContain('RK-2');
    expect(aviso({ ...BASE, distanciaKm: 42.3 }, 'RK-2')).toMatchObject({
      risco: { motivo: 'acimaDaMaratona' },
      alternativas: [{ distanciaKm: 42.2 }],
    });
    expect(codigos(aplicar({ ...BASE, distanciaKm: 50 }, 'RK-2'))).not.toContain('RK-2');
  });

  it('RN-32, RK-2: aparece assim que há distância e nível, antes do resto', () => {
    const cedo = { objetivo: 'completar', distanciaKm: 42.2, nivel: 'iniciante' } as const;
    expect(codigos({ ...cedo, corridaMaisLongaKm: 5 })).toEqual(['RK-2']);
  });

  it.each([
    [2, 10, false],
    [2, 10.1, true],
    [3, 25, false],
    [3, 25.1, true],
    [4, 42.2, false],
  ])('RN-32, RK-3: %p corridas para %p km: %p', (corridasPorSemana, distanciaKm, avisa) => {
    const respostas = { ...BASE, corridasPorSemana, distanciaKm };
    expect(codigos(respostas).includes('RK-3')).toBe(avisa);
    if (avisa) {
      expect(aplicar(respostas, 'RK-3').corridasPorSemana).toBe(corridasPorSemana + 1);
    }
  });

  it('RN-32, RK-3: sem espaço para mais uma corrida, não oferece', () => {
    const cheia = {
      ...BASE,
      distanciaKm: 15,
      corridasPorSemana: 2,
      atividades: { natacao: 6, superiores: 6 },
    };
    expect(aviso(cheia, 'RK-3')!.alternativas).toEqual([]);
  });

  it('RN-32, RK-4: 6 ou 7 corridas para quem começa vão direto a 5', () => {
    const iniciante = { ...BASE, nivel: 'iniciante', corridasPorSemana: 6 } as const;
    expect(aviso(iniciante, 'RK-4')).toMatchObject({
      risco: { motivo: 'muitasCorridas', corridas: 6 },
      alternativas: [{ tipo: 'corridas', corridas: 5 }],
    });
    expect(codigos(aplicar(iniciante, 'RK-4'))).not.toContain('RK-4');
    expect(codigos({ ...BASE, corridasPorSemana: 6 })).not.toContain('RK-4');
  });

  it('RN-32, RK-4: sem dia livre, tira 1 da atividade mais frequente (P-05)', () => {
    const cheia = { ...BASE, atividades: { superiores: 3, natacao: 3, iogaOuPilates: 3 } };
    expect(aviso(cheia, 'RK-4')).toMatchObject({
      risco: { motivo: 'semDiaLivre' },
      alternativas: [{ tipo: 'atividade', atividade: 'iogaOuPilates' }],
    });
    expect(aplicar(cheia, 'RK-4').atividades).toEqual({
      superiores: 3,
      natacao: 3,
      iogaOuPilates: 2,
    });
    const soCorridas = { ...BASE, corridasPorSemana: 7, atividades: { natacao: 1 } };
    expect(aviso(soCorridas, 'RK-4')!.alternativas).toMatchObject([{ corridas: 6 }]);
  });

  it('RN-32, RK-5: meta mais rápida do que o prazo prepara (P-13)', () => {
    const puxada = { ...PLANO_B, metaSegundos: 50 * 60 };
    expect(aviso(puxada, 'RK-5')).toMatchObject({
      risco: { previstoSegundos: 3503, metaSegundos: 3000, semanas: 10 },
      alternativas: [{ tipo: 'meta', metaSegundos: 3410 }],
    });
    expect(completas(aplicar(puxada, 'RK-5')).metaSegundos).toBe(3410);
    expect(codigos({ ...PLANO_B, metaSegundos: 3410 })).not.toContain('RK-5');
    expect(codigos(PLANO_B)).not.toContain('RK-5');
  });

  it('RN-32, RK-5: sem meta possível para o app, avisa sem alternativa', () => {
    const devagar = {
      ...PLANO_B,
      distanciaKm: 42.2,
      dataDoObjetivo: '2027-01-24',
      tempoRecente: { distanciaKm: 1.5, segundos: 1330 },
      metaSegundos: 37900,
    };
    expect(aviso(devagar, 'RK-5')!.alternativas).toEqual([]);
  });

  it('RN-32, RK-6: perna que não escapa da véspera do longão', () => {
    const pernas = { ...BASE, corridasPorSemana: 3, atividades: { inferiores: 7, natacao: 1 } };
    expect(aviso(pernas, 'RK-6')).toMatchObject({
      risco: { atividade: 'inferiores' },
      alternativas: [{ tipo: 'atividade', atividade: 'inferiores' }],
    });
    expect(codigos(aplicar(pernas, 'RK-6'))).not.toContain('RK-6');
    // Sem longão não há véspera: 1 corrida por semana, ou plano só de corrida e caminhada.
    expect(codigos({ ...pernas, corridasPorSemana: 1 })).not.toContain('RK-6');
    const caminhada = { ...PLANO_A, distanciaKm: 3, atividades: { inferiores: 7 } };
    expect(codigos(caminhada)).not.toContain('RK-6');
  });

  it('RN-33: mais de um risco, todos na ordem da tabela', () => {
    const tudo: RespostasParciais = {
      ...BASE,
      nivel: 'iniciante',
      objetivo: 'melhorarTempo',
      distanciaKm: 42.2,
      corridasPorSemana: 3,
      atividades: { inferiores: 7, superiores: 4 },
      dataDoObjetivo: '2027-02-14',
      tempoRecente: { distanciaKm: 5, segundos: 1680 },
      metaSegundos: 10800,
    };
    const esperado = ['RK-1', 'RK-2', 'RK-3', 'RK-4', 'RK-5', 'RK-6'];
    expect(codigos(tudo)).toEqual(esperado);
    expect(planoDe(completas(tudo)).riscos.map(({ codigo }) => codigo)).toEqual(esperado);
  });

  it('RN-33: o aviso some quando o risco deixa de existir', () => {
    const respostas = { ...BASE, corridasPorSemana: 2, distanciaKm: 21.1 };
    expect(codigos(respostas)).toContain('RK-3');
    expect(codigos(mudarRespostas(respostas, { distanciaKm: 5 }))).toEqual([]);
  });

  it('RN-32: sem objetivo definido, só contam os riscos da semana', () => {
    const sem = {
      ...BASE,
      objetivo: 'semObjetivo',
      nivel: 'iniciante',
      distanciaKm: 90,
      corridasPorSemana: 7,
    } as const;
    expect(codigos(sem)).toEqual(['RK-4', 'RK-4']);
  });
});
