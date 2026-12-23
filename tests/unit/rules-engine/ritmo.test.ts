// Tempo recente em qualquer objetivo e com o plano em andamento (RN-66 a RN-68).
import { describe, expect, it } from '@jest/globals';

import {
  classificarMudanca,
  completarRespostas,
  desfazer,
  editarRespostas,
  lerEstado,
  leveFicaSemPace,
  marcarFeito,
  mudarRespostas,
  pedidoDeRitmo,
  prever,
  primeiroLongao,
  recusaDeDesfazer,
  respostasParaMudar,
  ritmoMudaOLongao,
  sugerirMeta,
  sugerirPrazo,
  validarResposta,
  type Estado,
  type FaixaDePace,
  type PedidoDeRitmo,
  type Previa,
  type RespostasParciais,
  type Treino,
} from '@app-corrida/rules-engine';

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
  treinoEm,
  valor,
  verPrevia,
  viver,
} from './apoio';
import { ehCorrida } from './invariantes';

const cinco = (min: number) => ({ distanciaKm: 5, segundos: min * 60 });
const comTempo = (min: number, mais: Partial<PedidoDeRitmo> = {}): PedidoDeRitmo => ({
  tipo: 'mudarRitmo',
  tempoRecente: cinco(min),
  ...mais,
});
const minutos = (faixa: FaixaDePace | null) =>
  faixa && [faixa.rapido, faixa.lento].map((s) => `${Math.floor(s / 60)}:${s % 60 || '00'}`);

const treinosDe = ({ plano }: Estado) => plano!.semanas.flatMap(({ treinos }) => treinos ?? []);
/** O que a RN-68 não deixa mudar. */
const forma = ({ data, tipo, distanciaKm, antes, situacao, blocos }: Treino) => ({
  ...{ data, tipo, distanciaKm, antes, situacao },
  medidas: blocos.map((bloco) => [bloco.vezes, bloco.distanciaKm]),
});
const estrutura = ({ plano }: Estado) =>
  plano!.semanas.map((semana) => ({ ...semana, treinos: null }));

describe('pace nos três objetivos (RN-66)', () => {
  const COMPLETAR: RespostasParciais = { ...BASE, tempoRecente: cinco(28) };

  it('CA-53: "Completar 10 km" com 5 km em 28:00 tem pace, e nenhuma meta de tempo', () => {
    const plano = planoDe(completas(COMPLETAR));
    expect(plano.respostas).toMatchObject({ metaSegundos: null, metaSugerida: false });
    const treinos = comDetalhe(plano).flatMap((semana) => semana.treinos);
    const [aquecimento, leve] = treinos.find(({ tipo }) => tipo === 'leve')!.blocos;
    expect(minutos(aquecimento!.pace)).toEqual(['7:20', '8:10']);
    expect(minutos(leve!.pace)).toEqual(['6:45', '7:35']);
    // O objetivo usa a faixa do moderado, e não um pace só, que é o da meta.
    const [objetivo] = treinos.find(({ tipo }) => tipo === 'objetivo')!.blocos;
    expect(objetivo!.intensidade).toBe('moderado');
    expect(minutos(objetivo!.pace)).toEqual(['6:10', '6:40']);
    expect(sugerirMeta({ ...COMPLETAR, dataDoObjetivo: '2027-03-14' }, HOJE)).toBeNull();
  });

  it('"Sem objetivo" também, e quem não informa continua sem pace', () => {
    for (const objetivo of ['semObjetivo', 'completar'] as const) {
      const pace = (respostas: RespostasParciais) =>
        planoDe(completas({ ...respostas, objetivo })).semanas[0]!.treinos![0]!.blocos[1]!.pace;
      expect(minutos(pace(COMPLETAR))).toEqual(['6:45', '7:35']);
      expect(pace(BASE)).toBeNull();
    }
  });

  const DEVAGAR = { distanciaKm: 5, segundos: 4290 };
  it('CA-70: com 5 km em 1:11:30, nem o leve nem o objetivo têm pace, e o mais rápido tem', () => {
    const plano = planoDe(
      completas({ ...BASE, nivel: 'iniciante', corridaMaisLongaKm: 5, tempoRecente: DEVAGAR }),
    );
    const blocos = comDetalhe(plano).flatMap(({ treinos }) => treinos.flatMap((t) => t.blocos));
    const de = (qual: string) => blocos.filter(({ intensidade }) => intensidade === qual);
    for (const qual of ['bemLeve', 'leve', 'moderado']) {
      expect(de(qual).length).toBeGreaterThan(0);
      expect(de(qual).every(({ pace }) => pace === null)).toBe(true);
    }
    const comForte = planoDe(completas({ ...BASE, tempoRecente: DEVAGAR }));
    const forte = comDetalhe(comForte)
      .flatMap(({ treinos }) => treinos.flatMap((t) => t.blocos))
      .find(({ intensidade }) => intensidade === 'forte')!;
    expect(minutos(forte.pace)).toEqual(['14:10', '14:50']);
  });

  it('CA-70: o app sabe dizer quando nem o leve tem pace', () => {
    expect(leveFicaSemPace(DEVAGAR)).toBe(true);
    expect(leveFicaSemPace(cinco(28))).toBe(false);
    // No limite rápido, o leve sempre tem.
    expect(leveFicaSemPace({ distanciaKm: 5, segundos: 750 })).toBe(false);
    expect(leveFicaSemPace({ distanciaKm: 42.2, segundos: 6330 })).toBe(false);
  });

  it('RN-66: em qualquer ritmo aceito, o corte deixa uma faixa ou nada', () => {
    for (const distanciaKm of [5, 10, 21.1]) {
      for (let segKm = 150; segKm <= 900; segKm += 3) {
        const tempoRecente = { distanciaKm, segundos: Math.ceil(segKm * distanciaKm) };
        if (tempoRecente.segundos / distanciaKm > 900) continue;
        const plano = planoDe(completas({ ...BASE, tempoRecente }));
        const paces = plano.semanas
          .flatMap(({ treinos }) => treinos ?? [])
          .flatMap(({ blocos }) => blocos.flatMap((b) => [b.pace, b.recuperacao?.pace ?? null]));
        for (const pace of paces) if (pace) expect(pace.rapido).toBeLessThan(pace.lento);
      }
    }
  });

  it('corrida e caminhada nunca tem pace, e ele aparece depois da etapa 9', () => {
    const semanas = comDetalhe(
      planoDe(
        completas({
          ...BASE,
          nivel: 'iniciante',
          corridaMaisLongaKm: 2,
          tempoRecente: cinco(40),
        }),
      ),
    );
    for (const { etapa, treinos } of semanas) {
      const comPace = treinos.flatMap(({ blocos }) => blocos).some(({ pace }) => pace !== null);
      expect(comPace).toBe(etapa === null);
    }
    expect(semanas.some(({ etapa }) => etapa === null)).toBe(true);
  });
});

describe('tempo recente no setup (RN-67)', () => {
  const LONGA: RespostasParciais = {
    ...BASE,
    nivel: 'iniciante',
    corridaMaisLongaKm: 5,
    distanciaKm: 42.2,
  };

  it('CA-54: sem ele, nada falta; com ele fora dos limites, o erro aparece', () => {
    expect(completarRespostas(BASE, HOJE).ok).toBe(true);
    expect(validarResposta('tempoRecente', BASE, HOJE)).toBeNull();
    const rapido = { ...BASE, tempoRecente: { distanciaKm: 5, segundos: 300 } };
    expect(validarResposta('tempoRecente', rapido, HOJE)).toMatchObject({
      codigo: 'paceImpossivel',
    });
  });

  it('"Começando do zero" não usa o tempo; ao voltar de nível, ele volta', () => {
    const comecando: RespostasParciais = {
      ...BASE,
      nivel: 'naoPraticante',
      tempoRecente: cinco(28),
    };
    expect(completas(comecando).tempoRecente).toBeNull();
    expect(
      validarResposta('tempoRecente', { ...comecando, tempoRecente: cinco(5) }, HOJE),
    ).toBeNull();
    const voltou = mudarRespostas(comecando, { nivel: 'intermediario' });
    expect(completas(voltou).tempoRecente).toEqual(cinco(28));
    // Em "Melhorar o tempo", continua valendo para todos.
    const melhorar = { ...comecando, objetivo: 'melhorarTempo', dataDoObjetivo: '2027-05-02' };
    expect(completas(melhorar as RespostasParciais).tempoRecente).toEqual(cinco(28));
  });

  it('muda a data sugerida, porque o ritmo define o teto do longão em horas', () => {
    const semTempo = sugerirPrazo(LONGA, HOJE)!;
    const comRitmo = sugerirPrazo({ ...LONGA, tempoRecente: cinco(28) }, HOJE)!;
    // Pico de 26 km a 8:00/km; de 29 km no ritmo dele.
    expect(comRitmo.semanasCheias).toBeGreaterThan(semTempo.semanasCheias);
    // Um valor inválido ainda não muda a conta.
    expect(sugerirPrazo({ ...LONGA, tempoRecente: cinco(1) }, HOJE)).toEqual(semTempo);

    const sugerida = { ...LONGA, dataDoObjetivo: semTempo.data, dataSugerida: true };
    const refeita = mudarRespostas(sugerida, { tempoRecente: cinco(28) });
    expect(refeita.dataDoObjetivo).toBeUndefined();
    expect(completas(refeita).dataDoObjetivo).toBe(comRitmo.data);
    // Data escolhida à mão fica.
    const aMao = { ...LONGA, dataDoObjetivo: semTempo.data };
    expect(mudarRespostas(aMao, { tempoRecente: cinco(28) }).dataDoObjetivo).toBe(semTempo.data);
  });

  it('em "Melhorar o tempo" e com o plano em andamento, a data não muda sozinha', () => {
    const melhorar: RespostasParciais = { ...PLANO_B, dataSugerida: true };
    expect(mudarRespostas(melhorar, { tempoRecente: cinco(27) }).dataDoObjetivo).toBe('2027-03-14');
    const estado = comecar(BASE);
    const andando = respostasParaMudar(estado, HOJE)!;
    expect(andando.dataSugerida).toBe(true);
    const comTempoNovo = editarRespostas(estado, andando, { tempoRecente: cinco(27) }, HOJE);
    expect(comTempoNovo.dataDoObjetivo).toBe(andando.dataDoObjetivo);
  });

  it('o primeiro longão usa o mesmo pico que o plano', () => {
    const lento = { ...LONGA, corridaMaisLongaKm: 32, tempoRecente: cinco(60) };
    const respostas = { ...lento, historico: { maiorCorridaKm: 32, etapa: null } };
    const plano = planoDe(completas(respostas));
    const primeiro = plano.semanas.find(({ longaoKm }) => longaoKm !== null)!.longaoKm;
    expect(primeiroLongao(respostas)).toBe(primeiro);
  });
});

describe('tempo recente com o plano em andamento (RN-68)', () => {
  const SEG = '2027-02-15';
  const planoB = () => viver(comecar(PLANO_B), PLANO_B.inicio!, SEG);

  it('CA-55: 5 km em 27:00 na semana 7: mesmos dias, outro pace e meta de 55:40', () => {
    const antes = planoB();
    const previa = verPrevia(antes, comTempo(27), SEG);
    expect(previa).toMatchObject({ dias: [], ajustes: [], riscos: [] });
    expect(previa.descricao).toEqual({
      tipo: 'mudarRitmo',
      tempo: { de: cinco(28), para: cinco(27) },
      meta: null,
      data: null,
    });
    const { antes: de, depois: para } = previa.plano!;
    expect([de.metaSegundos, para.metaSegundos]).toEqual([56 * 60 + 50, 55 * 60 + 40]);
    expect([minutos(de.paceDoLeve), minutos(para.paceDoLeve)]).toEqual([
      ['6:45', '7:35'],
      ['6:30', '7:20'],
    ]);
    expect(para.maiorLongaoKm).toBe(de.maiorLongaoKm);

    const depois = mudar(antes, comTempo(27), SEG);
    expect(estrutura(depois)).toEqual(estrutura(antes));
    expect(treinosDe(depois).map(forma)).toEqual(treinosDe(antes).map(forma));
    expect(depois.plano!.semanas[6]!.inicio).toBe(SEG);
    expect(minutos(treinoEm(depois, SEG, 'leve').blocos[1]!.pace)).toEqual(['6:30', '7:20']);
    // Até o fim: as semanas que ainda não tinham treinos também saem com o pace novo.
    const fim = viver(depois, SEG, '2027-03-08');
    expect(treinoEm(fim, '2027-03-14', 'objetivo').blocos[0]!.pace).toEqual({
      rapido: 334,
      lento: 334,
    });
  });

  it('o que passou e o que foi feito ficam com o pace de antes', () => {
    const [segunda] = [treinoEm(planoB(), SEG, 'leve')];
    const antes = valor(marcarFeito(planoB(), segunda.id, em(SEG)));
    const depois = mudar(antes, comTempo(27), SEG);
    const fixos = (estado: Estado) =>
      treinosDe(estado).filter(({ data, situacao }) => data < SEG || situacao === 'feito');
    expect(fixos(depois)).toEqual(fixos(antes));
  });

  it('desfazer devolve o pace de antes, inclusive nas semanas que ganharam treinos depois', () => {
    const antes = planoB();
    const depois = mudar(antes, comTempo(27), SEG);
    const volta = valor(desfazer(depois, em(SEG)));
    expect(volta.plano).toEqual(antes.plano);
    expect(volta.mudancas[0]!.desfeitaEm).not.toBeNull();
    // Com o treino de segunda marcado, a mudança já o afetou e não se desfaz (RN-47).
    const { id } = treinoEm(depois, SEG, 'leve');
    const marcado = valor(marcarFeito(depois, id, em(SEG)));
    expect(recusaDeDesfazer(marcado, SEG)).toBe('treinoAfetadoMarcado');
  });

  it('o estado guarda tudo e volta igual', () => {
    const depois = mudar(planoB(), comTempo(27, { meta: 3300 }), SEG);
    expect(valor(lerEstado(JSON.stringify(depois)))).toEqual(depois);
    expect(depois.plano!.respostas).toMatchObject({ metaSegundos: 3300, metaSugerida: false });
    expect(respostasParaMudar(depois, SEG)).not.toHaveProperty('tempoInformadoEm');
  });

  it('meta posta à mão fica, e o risco conta só as semanas que faltam', () => {
    const comMeta = comecar({ ...PLANO_B, metaSegundos: 3420 });
    expect(comMeta.plano!.riscos).toEqual([]);
    const antes = viver(comMeta, PLANO_B.inicio!, SEG);
    const depois = mudar(antes, comTempo(28.5), SEG);
    expect(depois.plano!.respostas).toMatchObject({ metaSegundos: 3420, metaSugerida: false });
    // De 59:26 para 57:00 em 4 semanas é mais do que elas preparam.
    expect(depois.plano!.riscos).toMatchObject([
      { codigo: 'RK-5', metaSegundos: 3420, semanas: 4 },
    ]);
    // "Voltar à sugestão" tira o risco.
    const sugerida = mudar(depois, comTempo(28.5, { meta: 'sugerida' }), SEG);
    expect(sugerida.plano!.respostas.metaSugerida).toBe(true);
    expect(sugerida.plano!.riscos).toEqual([]);
  });

  it('só a meta: muda o ritmo do objetivo, e o registro diz qual era', () => {
    const antes = planoB();
    const pedido: PedidoDeRitmo = comTempo(28, { meta: 3300 });
    expect(verPrevia(antes, pedido, SEG).descricao).toMatchObject({
      tempo: null,
      meta: { de: 3410, para: 3300 },
    });
    const semana10 = viver(mudar(antes, pedido, SEG), SEG, '2027-03-08');
    expect(treinoEm(semana10, '2027-03-14', 'objetivo').blocos[0]!.pace!.rapido).toBe(330);
  });

  describe('P-240: o que vale é o resultado, e não o toque', () => {
    const NADA = { ok: false, erro: 'nadaMudou' };
    const pedir = (estado: Estado, mais: Partial<PedidoDeRitmo>) =>
      prever(estado, comTempo(28, mais), em(SEG));

    it('CA-67: voltar à sugestão troca a meta posta à mão, e a mudança diz a nova', () => {
      const aMao = mudar(planoB(), comTempo(28, { meta: 3300 }), SEG);
      const previa = verPrevia(aMao, comTempo(28, { meta: 'sugerida' }), SEG);
      expect(previa.descricao).toEqual({
        tipo: 'mudarRitmo',
        tempo: null,
        meta: { de: 3300, para: 3460 },
        data: null,
      });
      const depois = mudar(aMao, previa.pedido, SEG);
      expect(depois.mudancas[0]!.descricao).toEqual(previa.descricao);
      expect(depois.plano!.respostas).toMatchObject({ metaSegundos: 3460, metaSugerida: true });
      // Com o tempo junto, as duas mudanças são dela.
      expect(verPrevia(aMao, comTempo(27, { meta: 'sugerida' }), SEG).descricao).toMatchObject({
        tempo: { para: cinco(27) },
        meta: { de: 3300, para: 3340 },
      });
    });

    it('CA-68: o mesmo tempo não refaz a sugerida, e a mesma meta não é mudança', () => {
      expect(pedir(planoB(), { meta: 'sugerida' })).toEqual(NADA);
      expect(pedir(planoB(), { meta: 3410 })).toEqual(NADA);
      const igualASugestao = mudar(planoB(), comTempo(28, { meta: 3460 }), SEG);
      expect(pedir(igualASugestao, { meta: 'sugerida' })).toEqual(NADA);
    });

    it('CA-69: só a data mantém a sugerida; a data e o tempo a refazem', () => {
      const data = '2027-04-11';
      const meta = (pedido: PedidoDeRitmo) =>
        verPrevia(planoB(), pedido, SEG).plano!.depois.metaSegundos;
      expect(meta(comTempo(28, { data, meta: 'sugerida' }))).toBe(3410);
      expect(verPrevia(planoB(), { tipo: 'mudarData', data }, SEG).plano!.depois.metaSegundos).toBe(
        3410,
      );
      expect(meta(comTempo(27, { data, meta: 'sugerida' }))).toBe(3300);
    });
  });

  describe('CA-71: de quem é a culpa do maior longão', () => {
    const longoes = ({ plano }: Previa) => [
      plano!.antes.maiorLongaoKm,
      plano!.depois.maiorLongaoKm,
    ];

    it('com a data e o tempo juntos, só é do ritmo se a data sozinha daria outro', () => {
      const dia = '2027-01-27';
      const estado = viver(comecar(PLANO_B), HOJE, dia);
      const pedido: PedidoDeRitmo = {
        tipo: 'mudarRitmo',
        tempoRecente: { distanciaKm: 5, segundos: 1679 },
        data: '2027-03-28',
      };
      const previa = verPrevia(estado, pedido, dia);
      expect(longoes(previa)).toEqual([12, 13]);
      expect(ritmoMudaOLongao(estado, previa)).toBe(false);
    });

    it('sem outra data, é do ritmo; com ela, também, se ele passa do que a data daria', () => {
      const estado = comecar({
        ...BASE,
        nivel: 'iniciante',
        corridaMaisLongaKm: 5,
        distanciaKm: 42.2,
        dataDoObjetivo: '2027-12-19',
      });
      const soOTempo = verPrevia(estado, comTempo(28), HOJE);
      expect(longoes(soOTempo)).toEqual([26, 29]);
      expect(ritmoMudaOLongao(estado, soOTempo)).toBe(true);
      const juntos = verPrevia(estado, comTempo(28, { data: '2027-12-26' }), HOJE);
      expect(longoes(juntos)).toEqual([26, 29]);
      expect(ritmoMudaOLongao(estado, juntos)).toBe(true);
      const soAData = verPrevia(estado, { tipo: 'mudarData', data: '2027-12-26' }, HOJE);
      expect(ritmoMudaOLongao(estado, soAData)).toBe(false);
    });
  });

  it('tirar o tempo tira o pace e a meta; em "Completar", nunca há meta', () => {
    const semTempo: PedidoDeRitmo = { tipo: 'mudarRitmo', tempoRecente: null };
    const depois = mudar(planoB(), semTempo, SEG);
    expect(depois.plano!.respostas).toMatchObject({ tempoRecente: null, metaSegundos: null });
    const faltam = treinosDe(depois).filter((t) => ehCorrida(t) && t.data >= SEG);
    expect(faltam.flatMap(({ blocos }) => blocos).every(({ pace }) => pace === null)).toBe(true);

    const completar = mudar(comecar(BASE), comTempo(28, { meta: 3000 }), HOJE);
    expect(completar.plano!.respostas.metaSegundos).toBeNull();
    expect(completar.mudancas[0]!.descricao).toMatchObject({ meta: null });
  });

  it('o pico muda com o ritmo: só as semanas depois da atual', () => {
    const maratona: RespostasParciais = {
      ...BASE,
      nivel: 'iniciante',
      corridaMaisLongaKm: 5,
      distanciaKm: 42.2,
      // Com folga para chegar aos dois picos.
      dataDoObjetivo: '2027-12-19',
    };
    const dia = '2027-01-20';
    const antes = viver(comecar(maratona), HOJE, dia);
    const previa = verPrevia(antes, comTempo(28), dia);
    expect([previa.plano!.antes.maiorLongaoKm, previa.plano!.depois.maiorLongaoKm]).toEqual([
      26, 29,
    ]);
    const depois = mudar(antes, comTempo(28), dia);
    expect(depois.plano!.respostas.dataDoObjetivo).toBe(antes.plano!.respostas.dataDoObjetivo);
    expect(estrutura(depois).slice(0, 3)).toEqual(estrutura(antes).slice(0, 3));
    expect(estrutura(depois).slice(3)).not.toEqual(estrutura(antes).slice(3));
    const daSemana = (estado: Estado) =>
      treinosDe(estado).filter(({ data }) => data <= '2027-01-24');
    expect(daSemana(depois).map(forma)).toEqual(daSemana(antes).map(forma));
    // Se algum dia da semana que vem mudou de distância, a prévia mostra.
    const mudaram = treinosDe(depois).filter(
      (treino) => treinoEm(antes, treino.data, treino.tipo).distanciaKm !== treino.distanciaKm,
    );
    expect(previa.dias.map(({ data }) => data)).toEqual(mudaram.map(({ data }) => data));
  });

  it('com a data junto, vale o que já valia para a data (RN-46)', () => {
    const antes = planoB();
    const juntos = mudar(antes, comTempo(27, { data: '2027-04-11' }), SEG);
    const soData = mudar(antes, { tipo: 'mudarData', data: '2027-04-11' }, SEG);
    expect(estrutura(juntos)).toEqual(estrutura(soData));
    expect(juntos.mudancas[0]!.descricao).toMatchObject({
      tempo: { para: cinco(27) },
      data: { de: '2027-03-14', para: '2027-04-11' },
    });
    // 8 semanas cheias, a 0,3% cada.
    expect(juntos.plano!.respostas.metaSegundos).toBe(3300);
    expect(minutos(treinoEm(juntos, SEG, 'leve').blocos[1]!.pace)).toEqual(['6:30', '7:20']);
    expect(valor(desfazer(juntos, em(SEG))).plano).toEqual(antes.plano);
  });

  it('corrida e caminhada: nenhum treino muda, e dá para desfazer até a semana que ainda vem', () => {
    const inicio = PLANO_A.inicio!;
    const longo = { ...PLANO_A, distanciaKm: 10 };
    const antes = comecar(longo);
    const depois = mudar(antes, comTempo(30), inicio);
    expect(treinosDe(depois)).toEqual(treinosDe(antes));
    expect(depois.mudancas[0]!).toMatchObject({ primeiroDia: '2027-01-17', treinos: [] });
    expect(valor(desfazer(depois, em(inicio))).plano).toEqual(antes.plano);
    expect(recusaDeDesfazer(depois, '2027-01-17')).toBeNull();
    expect(recusaDeDesfazer(depois, '2027-01-18')).toBe('diaAfetadoPassou');
    // Num plano editado depois, o tempo de quem começou do zero continua lá.
    expect(completas(respostasParaMudar(depois, inicio)!, inicio).tempoRecente).toEqual(cinco(30));
  });

  it('antes de o plano começar, sem objetivo e no dia do objetivo', () => {
    const futuro = comecar({ ...BASE, inicio: '2027-01-11' }, HOJE);
    const comPace = mudar(futuro, comTempo(28), HOJE);
    expect(minutos(treinoEm(comPace, '2027-01-11').blocos[1]!.pace)).toEqual(['6:45', '7:35']);
    expect(comPace.plano!.respostas).not.toHaveProperty('tempoInformadoEm');

    const livre = comecar({ ...BASE, objetivo: 'semObjetivo' });
    const livreComPace = mudar(livre, comTempo(28), HOJE);
    expect(estrutura(livreComPace)).toEqual(estrutura(livre));

    const fim = viver(comecar(PLANO_B), PLANO_B.inicio!, '2027-03-14');
    const noDia = mudar(fim, comTempo(27), '2027-03-14');
    expect(noDia.plano!.respostas.metaSegundos).toBe(3380);
  });

  it.each([
    ['tempo fora da RN-10', comTempo(5), 'tempoInvalido'],
    [
      'distância fora da RN-10',
      { ...comTempo(5), tempoRecente: { distanciaKm: 1, segundos: 300 } },
      'tempoInvalido',
    ],
    ['meta impossível', comTempo(28, { meta: 600 }), 'tempoInvalido'],
    ['nada diferente', comTempo(28), 'nadaMudou'],
    ['data que não existe', comTempo(27, { data: '2027-02-30' }), 'dataInvalida'],
    ['data que passou', comTempo(27, { data: '2027-02-01' }), 'dataInvalida'],
  ] as const)('recusa: %s', (_, pedido, erro) => {
    expect(prever(planoB(), pedido, em(SEG))).toEqual({ ok: false, erro });
  });
});

describe('a edição em "Mudar o plano" (RN-46 e RN-68)', () => {
  const editar = (estado: Estado, mudanca: RespostasParciais) =>
    editarRespostas(estado, respostasParaMudar(estado, HOJE)!, mudanca, HOJE);

  it('tempo, meta e data, em qualquer combinação, não fazem plano novo', () => {
    const estado = comecar(PLANO_B);
    const tipoDe = (mudanca: RespostasParciais) =>
      classificarMudanca(estado, editar(estado, mudanca), HOJE);
    expect(tipoDe({})).toBe('nada');
    expect(tipoDe({ dataDoObjetivo: '2027-04-11' })).toBe('data');
    expect(tipoDe({ tempoRecente: cinco(27) })).toBe('ritmo');
    expect(tipoDe({ tempoRecente: undefined })).toBe('ritmo');
    expect(tipoDe({ metaSegundos: 3300 })).toBe('ritmo');
    expect(tipoDe({ tempoRecente: cinco(27), dataDoObjetivo: '2027-04-11' })).toBe('ritmo');
    expect(tipoDe({ tempoRecente: cinco(27), idade: 40 })).toBe('plano');
  });

  it('sem mudança, a meta sugerida do plano fica, mesmo com menos semanas pela frente', () => {
    const inicio = comecar(PLANO_B);
    const estado = viver(inicio, HOJE, '2027-02-14');
    const respostas = respostasParaMudar(estado, '2027-02-15')!;
    expect(pedidoDeRitmo(respostas)).not.toHaveProperty('meta');
    expect(prever(estado, pedidoDeRitmo(respostas), em('2027-02-15'))).toEqual({
      ok: false,
      erro: 'nadaMudou',
    });
  });

  it('o pedido leva a meta só se foi escolhida à mão', () => {
    const estado = comecar(PLANO_B);
    expect(pedidoDeRitmo(editar(estado, { tempoRecente: cinco(27) }))).toEqual(
      comTempo(27, { meta: 'sugerida', data: '2027-03-14' }),
    );
    expect(pedidoDeRitmo(editar(estado, { metaSegundos: 3300 }))).toMatchObject({ meta: 3300 });
    const livre = comecar({ ...BASE, objetivo: 'semObjetivo', tempoRecente: cinco(28) });
    expect(pedidoDeRitmo(editar(livre, { tempoRecente: undefined }))).toEqual({
      tipo: 'mudarRitmo',
      tempoRecente: null,
      meta: 'sugerida',
    });
  });
});
