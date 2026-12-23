// O treino no Apple Watch (RN-70 a RN-73 e RN-76) e a tabela de exemplos de Produto (1-produto.md da
// entrega 002). Os dois .workout de `dados/` são os que o usuário abriu no iPhone em 23/12/2026, feitos
// por outro programa: servem de prova de que a estrutura é a que o app Exercício aceita.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from '@jest/globals';

import {
  desmarcar,
  exportarTreino,
  marcarFeito,
  prepararParaORelogio,
  type Bloco,
  type Estado,
  type Respostas,
  type RespostasParciais,
  type Treino,
} from '@app-corrida/rules-engine';

import {
  montarCaminhada,
  montarCorrida,
  type Corrida,
} from '../../../packages/rules-engine/src/blocos';
import {
  BASE,
  comDetalhe,
  comecar,
  completas,
  em,
  HOJE,
  mudar,
  PLANO_A,
  PLANO_B,
  planoDe,
  sorteio,
  treinoEm,
  valor,
  viver,
} from './apoio';
import { ehCorrida, sortearRespostas } from './invariantes';
import { lerWorkout, type PassoLido } from './leitorDeWorkout';

const UUID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301';

const exportar = (estado: Estado, id: string, hoje: string) =>
  valor(exportarTreino(estado, id, em(hoje), UUID));

/** Um estado em que o treino de hoje tem este conteúdo. */
function comConteudo(respostas: RespostasParciais, conteudo: Corrida): [Estado, string] {
  const estado = comecar(respostas);
  const hoje = respostas.inicio!;
  const { id } = estado.plano!.semanas[0]!.treinos!.find((t) => t.data === hoje && ehCorrida(t))!;
  const semanas = estado.plano!.semanas.map((semana) => ({
    ...semana,
    treinos:
      semana.treinos?.map((treino) => (treino.id === id ? { ...treino, ...conteudo } : treino)) ??
      null,
  }));
  return [{ ...estado, plano: { ...estado.plano!, semanas } }, id];
}

const SEM_TEMPO: RespostasParciais = { ...PLANO_B, tempoRecente: undefined as never };

/** "A 1,5", "T 1 [Z2]", "R 0,25", "D 1": um texto por passo. */
const escrito = ({ papel, km, min, alertas }: PassoLido) =>
  [
    { aquecimento: 'A', trabalho: 'T', recuperacao: 'R', desaquecimento: 'D' }[papel],
    km === null ? `${min} min` : String(km).replace('.', ','),
    ...alertas.map((alerta) => `[${alerta}]`),
  ].join(' ');

const ZONA: Record<string, string> = { '1 a 2': '1 a 2', '1 a 1': '1', '2 a 2': '2', '3 a 3': '3' };
/** "1,5 bemLeve (1 a 2)", "3 × 1 forte (4), trote 0,25". */
const bloco = ({ vezes, distanciaKm, duracaoMin, intensidade, zona, recuperacao }: Bloco) => {
  const daZona = `${zona!.de} a ${zona!.ate}`;
  const pausa =
    recuperacao && `, ${recuperacao.tipo} ${recuperacao.distanciaKm ?? recuperacao.duracaoMin}`;
  return `${vezes > 1 ? `${vezes} × ` : ''}${distanciaKm ?? duracaoMin} ${intensidade} (${ZONA[daZona] ?? zona!.de})${pausa ?? ''}`;
};

describe('exemplos de Produto', () => {
  const semanaDe = (respostas: RespostasParciais, segunda: string) =>
    viver(comecar(respostas), respostas.inicio!, segunda);
  const dosDois = (monta: (respostas: Respostas) => Corrida) =>
    [PLANO_B, SEM_TEMPO].map((parciais) => {
      const [estado, id] = comConteudo(parciais, monta(completas(parciais)));
      return { estado, id, hoje: parciais.inicio! };
    });
  const doPlano = (segunda: string, dia: string, tipo: Treino['tipo']) =>
    [PLANO_B, SEM_TEMPO].map((parciais) => {
      const estado = semanaDe(parciais, segunda);
      return { estado, id: treinoEm(estado, dia, tipo).id, hoje: segunda };
    });
  const FORTE = '5:50 a 6:10';
  const MUITO_FORTE = '5:25 a 5:40';
  const META = '5:31 a 5:51';

  interface Exemplo {
    readonly nome: string;
    readonly arquivo: string;
    readonly blocos: string[];
    readonly minutos: number;
    readonly passos: string[];
    /** Só o que muda sem tempo recente. */
    readonly semPace?: readonly [de: string, para: string];
  }
  type Origem = () => { estado: Estado; id: string; hoje: string }[];
  const CASOS: [Origem, Exemplo][] = [
    [
      () => dosDois((r) => montarCorrida({ tipo: 'leve', distanciaKm: 2, volumeKm: 15 }, r)),
      {
        nome: 'Leve 2 km',
        arquivo: 'live-run-leve-2-km.workout',
        blocos: ['0.5 bemLeve (1 a 2)', '1.5 leve (2)'],
        minutos: 15,
        passos: ['A 0,5', 'T 1,5 [Z2]'],
      },
    ],
    [
      () => dosDois((r) => montarCorrida({ tipo: 'leve', distanciaKm: 8, volumeKm: 15 }, r)),
      {
        nome: 'Leve 8 km',
        arquivo: 'live-run-leve-8-km.workout',
        blocos: ['1 bemLeve (1 a 2)', '6.5 leve (2)', '0.5 bemLeve (1 a 2)'],
        minutos: 58,
        passos: ['A 1', 'T 6,5 [Z2]', 'D 0,5'],
      },
    ],
    [
      () => doPlano('2027-03-01', '2027-03-07', 'longao'),
      {
        nome: 'Longão 12 km',
        arquivo: 'live-run-longao-12-km.workout',
        blocos: ['1 bemLeve (1 a 2)', '10.5 leve (2)', '0.5 bemLeve (1 a 2)'],
        minutos: 87,
        passos: ['A 1', 'T 10,5 [Z2]', 'D 0,5'],
      },
    ],
    [
      () => doPlano('2027-02-22', '2027-02-28', 'longao'),
      {
        nome: 'Longão 11 km, final moderado',
        arquivo: 'live-run-longao-11-km-final-moderado.workout',
        blocos: ['1 bemLeve (1 a 2)', '6.5 leve (2)', '3 moderado (3)', '0.5 bemLeve (1 a 2)'],
        minutos: 77,
        passos: ['A 1', 'T 6,5 [Z2]', 'T 3 [Z3]', 'D 0,5'],
      },
    ],
    [
      () => doPlano('2027-01-25', '2027-01-27', 'progressivo'),
      {
        nome: 'Progressivo 6 km',
        arquivo: 'live-run-progressivo-6-km.workout',
        blocos: [
          '1 bemLeve (1 a 2)',
          '1.5 leve (2)',
          '2 moderado (3)',
          '1 forte (4)',
          '0.5 bemLeve (1 a 2)',
        ],
        minutos: 41,
        passos: ['A 1', 'T 1,5 [Z2]', 'T 2 [Z3]', `T 1 [${FORTE}]`, 'D 0,5'],
        semPace: [` [${FORTE}]`, ' [Z4]'],
      },
    ],
    [
      () => doPlano('2027-03-01', '2027-03-03', 'limiar'),
      {
        nome: 'Limiar 7,5 km, 3 × 1 km',
        arquivo: 'live-run-limiar-7-5-km-3x1-km.workout',
        blocos: [
          '1.5 bemLeve (1 a 2)',
          '1.5 leve (2)',
          '3 × 1 forte (4), trote 0.25',
          '1 bemLeve (1 a 2)',
        ],
        minutos: 52,
        passos: [
          ...['A 1,5', 'T 1,5 [Z2]', `T 1 [${FORTE}]`, 'R 0,25', `T 1 [${FORTE}]`, 'R 0,25'],
          ...[`T 1 [${FORTE}]`, 'D 1'],
        ],
        semPace: [` [${FORTE}]`, ' [Z4]'],
      },
    ],
    [
      () => doPlano('2027-02-22', '2027-02-24', 'intervalado'),
      {
        nome: 'Intervalado 7 km, 3 × 800 m',
        arquivo: 'live-run-intervalado-7-km-3x800-m.workout',
        blocos: [
          '1.5 bemLeve (1 a 2)',
          '1.3 leve (2)',
          '3 × 0.8 muitoForte (5), trote 0.4',
          '1 bemLeve (1 a 2)',
        ],
        minutos: 48,
        passos: [
          ...['A 1,5', 'T 1,3 [Z2]', `T 0,8 [${MUITO_FORTE}]`, 'R 0,4'],
          ...[`T 0,8 [${MUITO_FORTE}]`, 'R 0,4', `T 0,8 [${MUITO_FORTE}]`, 'D 1'],
        ],
        semPace: [` [${MUITO_FORTE}]`, ''],
      },
    ],
    [
      () => doPlano('2027-03-08', '2027-03-10', 'ritmoDoObjetivo'),
      {
        nome: 'Ritmo do objetivo 5 km, 2 × 1 km',
        arquivo: 'live-run-ritmo-do-objetivo-5-km-2x1-km.workout',
        blocos: ['1.5 bemLeve (1 a 2)', '2 × 1 forte (4), trote 0.5', '1 bemLeve (1 a 2)'],
        minutos: 35,
        passos: ['A 1,5', `T 1 [${META}]`, 'R 0,5', `T 1 [${META}]`, 'D 1'],
        semPace: [` [${META}]`, ''],
      },
    ],
    [
      () => doPlano('2027-03-08', '2027-03-14', 'objetivo'),
      {
        nome: 'Objetivo 10 km',
        arquivo: 'live-run-objetivo-10-km.workout',
        blocos: ['10 forte (4)'],
        minutos: 57,
        passos: [`T 10 [${META}]`],
        semPace: [` [${META}]`, ''],
      },
    ],
    [
      () => dosDois(() => montarCaminhada(1)),
      {
        nome: 'Corrida e caminhada, 8 × 1 min',
        arquivo: 'live-run-corrida-e-caminhada-8x1-min.workout',
        blocos: ['5 bemLeve (1)', '8 × 1 leve (2), caminhada 2', '5 bemLeve (1)'],
        minutos: 34,
        passos: ['A 5 min', ...Array(8).fill(['T 1 min', 'R 2 min']).flat(), 'D 5 min'],
      },
    ],
  ];

  it.each(CASOS.map(([origem, exemplo]) => [exemplo.nome, origem, exemplo] as const))(
    '%s',
    (nome, origem, exemplo) => {
      const [comPace, semPace] = origem();
      const treino = comPace!.estado
        .plano!.semanas.flatMap(({ treinos }) => treinos ?? [])
        .find(({ id }) => id === comPace!.id)!;
      expect(treino.blocos.map(bloco)).toEqual(exemplo.blocos);
      expect(treino.duracaoMin).toBe(exemplo.minutos);

      const arquivo = exportar(comPace!.estado, comPace!.id, comPace!.hoje);
      expect(arquivo).toMatchObject({ nome, nomeDoArquivo: exemplo.arquivo });
      const lido = lerWorkout(arquivo.bytes);
      expect(lido).toMatchObject({ uuid: UUID.toUpperCase(), nome });
      expect(lido.passos.map(escrito)).toEqual(exemplo.passos);

      const [de, para] = exemplo.semPace ?? ['', ''];
      const outro = lerWorkout(exportar(semPace!.estado, semPace!.id, semPace!.hoje).bytes);
      expect(outro.passos.map(escrito)).toEqual(
        exemplo.passos.map((passo) => (de === '' ? passo : passo.replace(de, para))),
      );
    },
  );

  it('os outros nomes, e o limiar de 5 km sem bloco leve', () => {
    const nomes = (conteudo: Corrida) => {
      const [estado, id] = comConteudo(PLANO_B, conteudo);
      return exportar(estado, id, HOJE).nomeDoArquivo.replace(/^live-run-|\.workout$/g, '');
    };
    const respostas = completas(PLANO_B);
    const limiar = montarCorrida({ tipo: 'limiar', distanciaKm: 5, volumeKm: 20 }, respostas);
    expect(limiar.blocos.map(bloco)).toEqual([
      '1.75 bemLeve (1 a 2)',
      '2 × 1 forte (4), trote 0.25',
      '1 bemLeve (1 a 2)',
    ]);
    expect(nomes(limiar)).toBe('limiar-5-km-2x1-km');
    expect(nomes(montarCaminhada(2))).toBe('corrida-e-caminhada-7x1-5-min');
    expect(nomes(montarCaminhada(8))).toBe('corrida-e-caminhada-25-min');
    const objetivo = montarCorrida(
      { tipo: 'objetivo', distanciaKm: 21.1, volumeKm: 30 },
      respostas,
    );
    expect(nomes(objetivo)).toBe('objetivo-21-1-km');
  });
});

describe('os bytes', () => {
  const doIPhone = (nome: string) =>
    new Uint8Array(readFileSync(join(__dirname, 'dados', `${nome}.workout`)));

  it.each([
    ['live-run-leve-2-km', '2027-01-06', 'leve'],
    ['live-run-intervalado-7-km-3x800-m', '2027-02-24', 'intervalado'],
  ] as const)(
    'P-200: iguais, um a um, aos do arquivo que abriu no iPhone: %s',
    (nome, dia, tipo) => {
      const esperado = doIPhone(nome);
      const { uuid } = lerWorkout(esperado);
      const [estado, id] =
        tipo === 'leve'
          ? comConteudo(
              PLANO_B,
              montarCorrida({ tipo, distanciaKm: 2, volumeKm: 15 }, completas(PLANO_B)),
            )
          : [viver(comecar(PLANO_B), HOJE, '2027-02-22'), null];
      const treinoId = id ?? treinoEm(estado, dia, tipo).id;
      const arquivo = valor(exportarTreino(estado, treinoId, em(dia), uuid.toLowerCase()));
      expect(arquivo.nomeDoArquivo).toBe(`${nome}.workout`);
      expect(arquivo.bytes).toBeInstanceOf(Uint8Array);
      expect([...arquivo.bytes]).toEqual([...esperado]);
    },
  );

  it('sem um UUID, não há arquivo', () => {
    const estado = comecar(PLANO_B);
    const { id } = treinoEm(estado, HOJE, 'leve');
    for (const uuid of ['', 'abc', `${UUID}0`]) {
      expect(exportarTreino(estado, id, em(HOJE), uuid)).toEqual({
        ok: false,
        erro: 'uuidInvalido',
      });
    }
  });

  it('exportar não muda o estado, e o mesmo treino dá sempre o mesmo arquivo (CA-62)', () => {
    const estado = comecar(PLANO_B);
    const antes = JSON.stringify(estado);
    const { id } = treinoEm(estado, HOJE, 'leve');
    expect(exportar(estado, id, HOJE)).toEqual(exportar(estado, id, HOJE));
    expect(JSON.stringify(estado)).toBe(antes);
  });
});

describe('de quais treinos (RN-70 e CA-61)', () => {
  const recusa = (estado: Estado, id: string, hoje: string) => {
    const pronto = prepararParaORelogio(estado, id, em(hoje));
    const arquivo = exportarTreino(estado, id, em(hoje), UUID);
    expect(pronto.ok).toBe(arquivo.ok);
    return pronto.ok ? null : pronto.erro;
  };

  it('só corrida prevista, de hoje em diante', () => {
    const estado = comecar({ ...PLANO_B, atividades: { superiores: 7 } });
    const { id } = treinoEm(estado, HOJE, 'leve');
    expect(recusa(estado, id, HOJE)).toBeNull();
    expect(recusa(estado, 'nenhum', HOJE)).toBe('treinoNaoExiste');
    expect(recusa(estado, treinoEm(estado, HOJE, 'superiores').id, HOJE)).toBe('naoEhCorrida');
    expect(recusa(estado, id, '2027-01-07')).toBe('diaPassou');

    const feito = valor(marcarFeito(estado, id, em(HOJE)));
    expect(recusa(feito, id, HOJE)).toBe('naoEhPrevisto');
    expect(recusa(valor(desmarcar(feito, id, em(HOJE))), id, HOJE)).toBeNull();
    const tirado = mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    expect(recusa(tirado, id, HOJE)).toBe('naoEhPrevisto');
  });

  it('CA-62: com a semana mais leve, o arquivo tem as medidas novas', () => {
    const estado = viver(comecar(PLANO_B), HOJE, '2027-02-22');
    const { id } = treinoEm(estado, '2027-02-22', 'leve');
    const leve = mudar(estado, { tipo: 'semanaMaisLeve' }, '2027-02-22');
    expect(exportar(estado, id, '2027-02-22').nome).toBe('Leve 7 km');
    expect(exportar(leve, id, '2027-02-22').nome).toBe('Leve 4,5 km');
  });

  it('diz que alertas o arquivo leva', () => {
    const alertas = (respostas: RespostasParciais, dia: string, tipo: Treino['tipo']) => {
      const estado = viver(comecar(respostas), respostas.inicio!, dia);
      const { id } = treinoEm(estado, dia, tipo);
      return valor(prepararParaORelogio(estado, id, em(dia))).alertas;
    };
    expect(alertas(PLANO_B, HOJE, 'leve')).toEqual({ zona: true, pace: false });
    expect(alertas(PLANO_B, '2027-02-24', 'intervalado')).toEqual({ zona: true, pace: true });
    expect(alertas(PLANO_A, '2027-01-04', 'corridaECaminhada')).toEqual({
      zona: false,
      pace: false,
    });
    // RN-72: em "Completar" com tempo recente, a faixa do bloco, e não a meta.
    const completar = {
      ...BASE,
      dataDoObjetivo: '2027-01-24',
      tempoRecente: { distanciaKm: 5, segundos: 1680 },
    };
    expect(alertas(completar, '2027-01-24', 'objetivo')).toEqual({ zona: false, pace: true });
    const estado = viver(comecar(completar), HOJE, '2027-01-24');
    const { id } = treinoEm(estado, '2027-01-24', 'objetivo');
    expect(lerWorkout(exportar(estado, id, '2027-01-24').bytes).passos.map(escrito)).toEqual([
      'T 10 [6:10 a 6:40]',
    ]);
  });

  it('CA-70 e RN-72: sem pace por causa do corte, o alerta é o de quem não tem pace', () => {
    const dia = '2027-01-24';
    const lento = { distanciaKm: 5, segundos: 4290 };
    const objetivo = viver(
      comecar({ ...BASE, nivel: 'iniciante', dataDoObjetivo: dia, tempoRecente: lento }),
      HOJE,
      dia,
    );
    const { id } = treinoEm(objetivo, dia, 'objetivo');
    expect(lerWorkout(exportar(objetivo, id, dia).bytes).passos.map(escrito)).toEqual(['T 10']);
    // No limite rápido: o intervalado passaria de 2:20 a 2:40, que a tela não mostra.
    const veloz = { ...PLANO_B, tempoRecente: { distanciaKm: 10, segundos: 1530 } };
    const [estado, doDia] = comConteudo(
      veloz,
      montarCorrida({ tipo: 'intervalado', distanciaKm: 7, volumeKm: 30 }, completas(veloz)),
    );
    const passos = lerWorkout(exportar(estado, doDia, HOJE).bytes).passos;
    expect(passos.flatMap(({ alertas }) => alertas).filter((a) => a.includes(':'))).toEqual([]);
  });
});

/** RN-72, escrita de novo: o alerta de cada passo de trabalho, na ordem. */
function alertasEsperados({ tipo, blocos }: Treino): (string | null)[] {
  const minutos = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return blocos
    .filter(({ papel }) => papel === 'corrida' || papel === 'repeticoes')
    .flatMap(({ vezes, intensidade, papel, pace }) => {
      const daProva = tipo === 'objetivo' || (tipo === 'ritmoDoObjetivo' && papel === 'repeticoes');
      const folga = pace && pace.rapido === pace.lento ? 10 : 0;
      const doPace = pace && `${minutos(pace.rapido - folga)} a ${minutos(pace.lento + folga)}`;
      let alerta: string | null;
      if (tipo === 'corridaECaminhada') alerta = null;
      else if (daProva || intensidade === 'muitoForte') alerta = doPace;
      else if (intensidade === 'forte') alerta = doPace ?? 'Z4';
      else alerta = intensidade === 'leve' ? 'Z2' : 'Z3';
      return Array<string | null>(vezes).fill(alerta);
    });
}

it('CA-60 e CA-63: em qualquer plano, a soma é a do treino, e cada passo tem no máximo um alerta', () => {
  const s = sorteio(Number(process.env.SEMENTE ?? 1) * 53);
  const vistos = new Set<string>();
  for (let i = 0; i < Number(process.env.PLANOS ?? 250); i++) {
    const respostas = completas(sortearRespostas(s, HOJE), HOJE);
    const plano = planoDe(respostas);
    const semanas = comDetalhe(plano);
    const estado = { ...comecar(BASE), plano: { ...plano, semanas } };
    for (const treino of semanas.flatMap(({ treinos }) => treinos).filter(ehCorrida)) {
      const { nome, nomeDoArquivo, passos, bytes } = exportar(estado, treino.id, HOJE);
      const lido = lerWorkout(bytes);
      const contexto = `${treino.id} ${nome} ${JSON.stringify(respostas)}`;
      const soma = (medida: 'km' | 'min') =>
        lido.passos.reduce((total, passo) => total + Math.round((passo[medida] ?? 0) * 1000), 0);
      const porTempo = treino.tipo === 'corridaECaminhada';
      const doTreino = porTempo
        ? [0, treino.duracaoMin! * 1000]
        : [Math.round(treino.distanciaKm! * 1000), 0];
      expect({ contexto, soma: [soma('km'), soma('min')] }).toEqual({ contexto, soma: doTreino });

      const papeis = lido.passos.map(({ papel }) => papel);
      expect(papeis).toEqual(passos.map(({ papel }) => papel));
      // O trote nunca vem depois da última repetição; a caminhada, sim.
      if (!porTempo) expect(papeis.join(' ')).not.toMatch(/recuperacao( desaquecimento)?$/);
      const doTrabalho = lido.passos.filter(({ papel }) => papel === 'trabalho');
      expect({ contexto, alertas: doTrabalho.map(({ alertas }) => alertas[0] ?? null) }).toEqual({
        contexto,
        alertas: alertasEsperados(treino),
      });
      expect(lido.passos.every(({ alertas }) => alertas.length <= 1)).toBe(true);
      const pontas = lido.passos.filter(({ papel }) => papel !== 'trabalho');
      expect(pontas.flatMap(({ alertas }) => alertas)).toEqual([]);

      expect(lido.nome).toBe(nome);
      // Sem acento, sem data, sem tempo de meta: só tipo, medida e repetições.
      expect(nomeDoArquivo).toMatch(
        /^live-run-[a-z]+(-[a-z]+)*(-\d+(-\d)?-km)?(-\d+x\d+(-\d)?-(km|m|min)|-\d+-min|-final-moderado)?\.workout$/,
      );
      vistos.add(treino.tipo);
    }
  }
  expect(vistos.size).toBe(8);
});
