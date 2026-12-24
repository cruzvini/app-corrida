// A faixa do Hoje: situação de cada treino (RN-87), quem aparece primeiro (RN-95 e RN-96) e as semanas
// para os dois lados (RN-89).
import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  desfazer,
  diaDaSemana,
  estadoInicial,
  faixaDoHoje,
  iniciarPlano,
  lerEstado,
  marcarFeito,
  marcarNaoFeito,
  montarPlano,
  somarDias,
  treinosDoDia,
  type DiaDaFaixa,
  type Estado,
  type Treino,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comecar,
  completas,
  em,
  HOJE,
  mudar,
  PLANO_B,
  planoDe,
  treinoEm,
  valor,
  viver,
} from './apoio';

const situacoes = ({ treinos }: DiaDaFaixa) =>
  treinos.map(({ treino, situacao }) => `${treino.tipo} ${situacao}`);
const tipos = (dias: readonly DiaDaFaixa[]) => dias.map(({ tipo }) => tipo);

/** Como a versão de antes gravava. */
const semDetalhadaEm = (campo: string, dado: unknown) =>
  campo === 'detalhadaEm' ? undefined : dado;

/** Plano de 5 km até 24/01 e, dele, um de 10 km a partir de `troca`. */
function comPlanoAnterior(troca: string): Estado {
  const primeiro = viver(comecar({ ...BASE, distanciaKm: 5 }), HOJE, troca);
  const respostas = { ...BASE, inicio: troca, dataDoObjetivo: somarDias(troca, 81) };
  const plano = planoDe(completas(respostas, troca));
  return mudar(primeiro, { tipo: 'planoNovo', plano }, troca);
}

describe('ao abrir', () => {
  it('hoje no meio, 3 dias antes e 3 depois; antes do plano não é descanso', () => {
    const { aoAbrir } = faixaDoHoje(comecar(BASE), HOJE);
    expect(aoAbrir.map(({ data }) => data)).toEqual(
      [-3, -2, -1, 0, 1, 2, 3].map((dias) => somarDias(HOJE, dias)),
    );
    expect(tipos(aoAbrir).slice(0, 3)).toEqual(['semPlano', 'semPlano', 'semPlano']);
    expect(tipos(aoAbrir).slice(3)).not.toContain('semPlano');
    expect(tipos(aoAbrir)).toContain('descanso');
  });

  it('CA-94: um não feito aparece com o outro previsto, feito ou sem resposta', () => {
    const inicial = comecar({ ...BASE, atividades: { superiores: 7 } });
    const corrida = treinoEm(inicial, HOJE, 'leve').id;
    const superiores = treinoEm(inicial, HOJE, 'superiores').id;
    const deHoje = (estado: Estado, hoje = HOJE) =>
      situacoes(faixaDoHoje(estado, hoje).aoAbrir.find(({ data }) => data === HOJE)!);

    const tirada = mudar(inicial, { tipo: 'tirar', treinoId: corrida, encaixar: false }, HOJE);
    expect(deHoje(tirada)).toEqual(['leve naoFeito', 'superiores previsto']);
    const amanha = somarDias(HOJE, 1);
    expect(deHoje(abrirODia(tirada, em(amanha)), amanha)).toEqual([
      'leve naoFeito',
      'superiores pendente',
    ]);
    const feito = valor(marcarFeito(tirada, superiores, em(HOJE)));
    expect(deHoje(feito)).toEqual(['leve naoFeito', 'superiores feito']);
  });
});

describe('quem aparece no dia (RN-95 e RN-96)', () => {
  /** "leve naoFeito": troca os treinos de hoje pelos descritos, nesta ordem. */
  const comTreinos = (...descritos: string[]): Estado => {
    const estado = comecar(BASE);
    const modelo = treinoEm(estado, HOJE);
    const treinos = descritos.map((descrito, i): Treino => {
      const [tipo, situacao] = descrito.split(' ') as [Treino['tipo'], Treino['situacao']];
      return { ...modelo, id: `t${i}`, tipo, situacao };
    });
    const plano = estado.plano!;
    const semanas = plano.semanas.map((semana, i) => (i === 0 ? { ...semana, treinos } : semana));
    return { ...estado, plano: { ...plano, semanas } };
  };
  const naFaixa = (estado: Estado, data = HOJE, hoje = HOJE) =>
    situacoes(
      faixaDoHoje(estado, hoje)
        .semanas.flatMap(({ dias }) => dias)
        .find((dia) => dia.data === data)!,
    );

  it.each([
    ['corrida antes, mesmo não feita', ['superiores feito', 'leve naoFeito'], [1, 0]],
    ['entre duas corridas, a que vale', ['leve naoFeito', 'longao previsto'], [1, 0]],
    ['entre duas atividades, a que vale', ['superiores naoFeito', 'natacao feito'], [1, 0]],
    ['no empate, a ordem do plano', ['natacao previsto', 'superiores previsto'], [0, 1]],
    ['duas não feitas também empatam', ['leve naoFeito', 'longao naoFeito'], [0, 1]],
    [
      'o segundo é o que ainda vale, mesmo que não seja corrida',
      ['leve naoFeito', 'longao previsto', 'superiores previsto'],
      [1, 2, 0],
    ],
    [
      'com a única corrida não feita, a atividade que vale vem antes da outra',
      ['natacao naoFeito', 'superiores feito', 'leve naoFeito'],
      [2, 1, 0],
    ],
  ] as const)('%s', (_, treinos, ordem) => {
    expect(naFaixa(comTreinos(...treinos))).toEqual(ordem.map((i) => treinos[i]));
  });

  it('CA-119 e CA-120: o longão no dia de um leve que saiu, com superiores', () => {
    const inicial = viver(
      comecar({ ...PLANO_B, atividades: { superiores: 7 } }),
      HOJE,
      '2027-01-11',
    );
    const hoje = '2027-01-11';
    const longao = treinoEm(inicial, '2027-01-17', 'longao');
    const leve = treinoEm(inicial, '2027-01-15', 'leve');
    const semLeve = mudar(inicial, { tipo: 'tirar', treinoId: leve.id, encaixar: false }, hoje);
    const trocado = mudar(semLeve, { tipo: 'mover', treinoId: longao.id, para: leve.data }, hoje);
    expect(naFaixa(trocado, leve.data, hoje)).toEqual([
      'longao previsto',
      'superiores previsto',
      'leve naoFeito',
    ]);
    // A folha do dia segue a ordem do plano.
    expect(treinosDoDia(trocado, leve.data).map(({ tipo }) => tipo)).toEqual([
      'leve',
      'longao',
      'superiores',
    ]);
  });
});

describe('outras semanas', () => {
  const TROCA = '2027-01-20';
  const estado = comPlanoAnterior(TROCA);
  const faixa = faixaDoHoje(estado, TROCA);

  it('CA-97: do primeiro dia do primeiro plano ao dia do objetivo, sem pular nem repetir', () => {
    const { semanas } = faixa;
    const dias = semanas.flatMap(({ dias: daSemana }) => daSemana.map(({ data }) => data));
    expect(dias).toEqual(dias.map((_, i) => somarDias(dias[0]!, i)));
    expect(semanas.every(({ segunda }) => diaDaSemana(segunda) === 1)).toBe(true);
    expect(dias).toContain(HOJE);
    expect(semanas[0]!.segunda).toBe('2027-01-04');
    const ultima = semanas.at(-1)!;
    expect(ultima.objetivo).toEqual({ data: somarDias(TROCA, 81), distanciaKm: 10 });
    expect(semanas.filter(({ objetivo }) => objetivo).length).toBe(1);
    const treinosDaPrimeira = semanas[0]!.dias.flatMap(situacoes);
    expect(treinosDaPrimeira.length).toBeGreaterThan(0);
    expect(treinosDaPrimeira.every((texto) => texto.endsWith('feito'))).toBe(true);
  });

  it('diz de que plano é cada semana', () => {
    const [primeira, , daTroca, seguinte] = faixa.semanas;
    expect(primeira).toMatchObject({ plano: 'anterior', semana: { numero: 1 }, semDias: null });
    expect(tipos(primeira!.dias).slice(0, 2)).toEqual(['semPlano', 'semPlano']);
    expect(daTroca).toMatchObject({ plano: 'misto', semana: null, semDias: null });
    expect(seguinte).toMatchObject({ plano: 'atual', semana: { numero: 2 }, semDias: null });
  });

  it('CA-98: semana sem dias traz o que o plano sabe, e nenhum dia vira descanso', () => {
    const futuras = faixa.semanas.slice(4, -1);
    expect(futuras.length).toBeGreaterThan(5);
    for (const semana of futuras) {
      expect(semana).toMatchObject({ semDias: 'semDetalhe', plano: 'atual' });
      expect(semana.semana!.volumeKm).toBeGreaterThan(0);
      expect(new Set(tipos(semana.dias))).toEqual(new Set(['semDetalhe']));
    }
  });

  it('a seta leva à semana do primeiro dia fora de vista', () => {
    // Quarta: 17 a 23 à vista. Antes, a semana de 16; depois, a de 24, que é a de hoje.
    const { semanas, paraTras, paraFrente } = faixa;
    expect(semanas[paraTras!]!.segunda).toBe('2027-01-11');
    expect(semanas[paraFrente!]!.segunda).toBe('2027-01-18');
    // O exemplo de UX: na segunda, 1 de março, 22 a 28 fev para trás e 1 a 7 mar para a frente.
    const marco = faixaDoHoje(abrirODia(estado, em('2027-03-01')), '2027-03-01');
    expect(marco.semanas[marco.paraTras!]!.segunda).toBe('2027-02-22');
    expect(marco.semanas[marco.paraFrente!]!.segunda).toBe('2027-03-01');
  });

  it('no limite, a seta não leva a lugar nenhum', () => {
    expect(faixaDoHoje(comecar(BASE), HOJE).paraTras).toBeNull();
    const depois = somarDias(HOJE, 3);
    expect(faixaDoHoje(abrirODia(comecar(BASE), em(depois)), depois).paraTras).toBeNull();
    const quatro = somarDias(HOJE, 4);
    expect(faixaDoHoje(abrirODia(comecar(BASE), em(quatro)), quatro).paraTras).toBe(0);
    const objetivo = PLANO_B.dataDoObjetivo!;
    const vespera = somarDias(objetivo, -3);
    const perto = viver(comecar(PLANO_B), HOJE, vespera);
    expect(faixaDoHoje(perto, vespera).paraFrente).toBeNull();
    expect(faixaDoHoje(perto, vespera).semanas.at(-1)!.objetivo!.data).toBe(objetivo);
  });

  it('semana que passou com o app fechado diz isso', () => {
    const volta = '2027-02-15';
    const { semanas } = faixaDoHoje(abrirODia(comecar(PLANO_B), em(volta)), volta);
    const fechadas = semanas.filter(({ semDias }) => semDias === 'appFechado');
    expect(fechadas.map(({ segunda }) => segunda)).toEqual([
      '2027-01-18',
      '2027-01-25',
      '2027-02-01',
      '2027-02-08',
    ]);
    expect(fechadas.every(({ semana }) => semana !== null)).toBe(true);
  });

  describe('CA-107: app fechado e aberto no meio da semana', () => {
    // Terça, 12/01, foi a última vez. Sexta, 12/02, é a volta.
    const [ultima, volta] = ['2027-01-12', '2027-02-12'];
    const fechado = () => abrirODia(viver(comecar(PLANO_B), HOJE, ultima), em(volta));
    const daSemana = (estado: Estado, hoje: string, segunda = '2027-02-08') =>
      tipos(faixaDoHoje(estado, hoje).semanas.find((s) => s.segunda === segunda)!.dias);
    const quatroFechados = ['appFechado', 'appFechado', 'appFechado', 'appFechado'];

    it('segunda a quinta não são descanso, na semana e ao abrir', () => {
      const estado = fechado();
      expect(daSemana(estado, volta).slice(0, 4)).toEqual(quatroFechados);
      expect(tipos(faixaDoHoje(estado, volta).aoAbrir).slice(0, 3)).toEqual(
        quatroFechados.slice(1),
      );
      // De hoje em diante, a semana é a de sempre: treino, ou descanso de verdade.
      expect(daSemana(estado, volta).slice(4)).not.toContain('appFechado');
      expect(daSemana(estado, volta).slice(4)).toContain('treino');
    });

    it('continua assim quando a semana passa, é refeita, vira plano anterior ou é relida', () => {
      const estado = fechado();
      const depois = '2027-02-17';
      const alivio = mudar(estado, { tipo: 'semanaMaisLeve' }, volta);
      const outraData = mudar(estado, { tipo: 'mudarData', data: '2027-02-20' }, volta);
      const respostas = { ...BASE, inicio: volta, dataDoObjetivo: '2027-05-30' };
      const novo = mudar(
        estado,
        { tipo: 'planoNovo', plano: planoDe(completas(respostas, volta)) },
        volta,
      );
      const casos = {
        passou: daSemana(viver(estado, volta, depois), depois),
        alivio: daSemana(alivio, volta),
        outraData: daSemana(outraData, volta),
        desfeita: daSemana(valor(desfazer(outraData, em(volta))), volta),
        anterior: daSemana(novo, volta),
        relido: daSemana(valor(lerEstado(JSON.stringify(estado))), volta),
      };
      for (const [caso, dias] of Object.entries(casos)) {
        expect([caso, dias.slice(0, 4)]).toEqual([caso, quatroFechados]);
      }
    });

    it('estado salvo sem essa informação fica como está, e nada dele se perde', () => {
      const antigo = JSON.parse(JSON.stringify(fechado(), semDetalhadaEm)) as Estado;
      const lido = valor(lerEstado(JSON.stringify(antigo)));
      expect(lido).toEqual(antigo);
      expect(abrirODia(lido, em(volta))).toBe(lido);
      expect(daSemana(lido, volta).slice(0, 4)).toEqual(Array(4).fill('descanso'));
    });

    it('semana que o app detalhou antes de fechar mantém o descanso dela', () => {
      const estado = abrirODia(viver(comecar(PLANO_B), HOJE, ultima), em('2027-01-22'));
      expect(daSemana(estado, '2027-01-22', '2027-01-18')).toContain('descanso');
      expect(daSemana(estado, '2027-01-22', '2027-01-18')).not.toContain('appFechado');
    });

    it('um provedor não diz quando a semana ganhou treinos', () => {
      const respostas = completas(BASE);
      const { semanas } = planoDe(respostas);
      const proposta = {
        versao: 1,
        semanas: semanas.map((semana) => ({ ...semana, detalhadaEm: '2027-01-08' })),
      };
      const plano = valor(montarPlano(respostas, proposta, em(HOJE)));
      expect(plano.semanas.some((semana) => 'detalhadaEm' in semana)).toBe(false);
    });
  });

  it('sem objetivo: esta e as próximas 4 semanas', () => {
    const livre = { ...BASE, objetivo: 'semObjetivo' } as const;
    const hoje = '2027-02-03';
    const { semanas } = faixaDoHoje(viver(comecar(livre), HOJE, hoje), hoje);
    expect(semanas.at(-1)!.segunda).toBe('2027-03-01');
    expect(semanas.every(({ objetivo }) => objetivo === null)).toBe(true);
  });

  it('entre dois planos, e depois do último, é sem plano', () => {
    const fim = PLANO_B.dataDoObjetivo!;
    const depois = '2027-04-07';
    const concluido = viver(comecar(PLANO_B), HOJE, somarDias(fim, 1));
    const { semanas, paraFrente } = faixaDoHoje(concluido, depois);
    expect(paraFrente).toBeNull();
    expect(semanas.slice(-3).map(({ plano, semDias }) => [plano, semDias])).toEqual([
      ['nenhum', 'semPlano'],
      ['nenhum', 'semPlano'],
      ['nenhum', 'semPlano'],
    ]);
    const novo = iniciarPlano(concluido, planoDe(completas({ ...BASE, inicio: depois }, depois)));
    const comNovo = faixaDoHoje(abrirODia(novo, em(depois)), depois);
    expect(comNovo.semanas.filter(({ plano }) => plano === 'nenhum')).toHaveLength(3);
    expect(comNovo.semanas[0]!.plano).toBe('anterior');
  });

  it('antes de começar, e sem plano nenhum', () => {
    const inicio = '2027-01-18';
    const antes = faixaDoHoje(comecar({ ...BASE, inicio }, HOJE), HOJE);
    expect(antes.paraTras).toBeNull();
    expect(antes.semanas[antes.paraFrente!]!.semDias).toBe('semPlano');
    expect(antes.semanas.find(({ segunda }) => segunda === inicio)!.semDias).toBeNull();
    const vazia = faixaDoHoje(estadoInicial(), HOJE);
    expect(vazia).toMatchObject({ paraTras: null, paraFrente: null });
    expect(vazia.semanas).toHaveLength(1);
    expect(new Set(tipos(vazia.aoAbrir))).toEqual(new Set(['semPlano']));
  });

  it('"Não fiz" num dia passado aparece na semana dele', () => {
    const hoje = '2027-01-19';
    const inicial = abrirODia(comecar(PLANO_B), em(hoje));
    const { id } = treinoEm(inicial, HOJE);
    const { semanas } = faixaDoHoje(valor(marcarNaoFeito(inicial, id, em(hoje))), hoje);
    expect(semanas[0]!.dias.flatMap(situacoes)[0]).toMatch(/naoFeito$/);
  });
});
