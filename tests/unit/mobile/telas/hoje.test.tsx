// O dia a dia pela tela: marcar, pendentes, faixa, avisos e o fim do plano.
import * as motor from '@app-corrida/rules-engine';
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { AppState, BackHandler, StyleSheet } from 'react-native';

import { comPlano, contexto, corridaDe, PLANO_A, PLANO_B, treinosDe, viver } from '../estado/apoio';
import {
  abrirApp,
  act,
  existe,
  fireEvent,
  passar,
  reabrirApp,
  screen,
  textoDe,
  tocar,
  tocarEm,
  within,
} from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

let planoB: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, '2027-01-06');
});
const as7 = (dia: string) => `${dia}T07:42:00`;

describe('marcar', () => {
  test('CA-14: marcar e desmarcar mudam a semana na hora e continuam depois de reabrir', async () => {
    const { repositorio } = await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocar('marcar');
    expect(textoDe('depois-de-feito')).toContain('Na semana: 1 de 3 corridas, 5 de 15 km.');
    expect(textoDe('depois-de-feito')).toContain('Próximo treino: sexta, leve 5 km');
    await tocar('aba-plano');
    expect(textoDe('esta-semana')).toContain('5 de 15 km feitos');

    await reabrirApp(as7('2027-01-06'), repositorio);
    await tocarEm('Desmarcar leve 5 quilômetros');
    expect(existe('marcar')).toBe(true);
    await tocar('aba-plano');
    expect(textoDe('esta-semana')).toContain('0 de 15 km feitos');
  });

  test('a outra atividade do dia se marca na própria linha', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocarEm('Marcar inferiores como feito');
    expect(textoDe('tela-hoje')).toMatch(/Inferiores \| Feito/);
  });
});

// O Jest não tem layout: "Feito" fica no lugar dele depois que as larguras chegam.
const medirONome = async () => {
  const layout = { x: 0, y: 0, width: 80, height: 30 };
  for (const testID of ['vaga-nome', 'situacao-escondida']) {
    await fireEvent(screen.getByTestId(testID, { includeHiddenElements: true }), 'layout', {
      nativeEvent: { layout },
    });
  }
};
const naLinhaDoNome = () => textoDe('vaga-nome');

describe('a situação no alto do treino', () => {
  let soCorrida: Estado;
  beforeAll(async () => {
    soCorrida = await comPlano({ ...PLANO_B, atividades: {} }, '2027-01-06');
  });

  test('CA-131, CA-134 e CA-141: "Feito" ao lado do nome; tocar nele abre o detalhe e não desmarca', async () => {
    const { repositorio } = await abrirApp(as7('2027-01-06'), { inicial: soCorrida });
    expect(naLinhaDoNome()).toBe('Leve');
    await tocar('marcar');
    await medirONome();
    expect(naLinhaDoNome()).toBe('Leve | Feito');
    const treino = screen.getByRole('button', {
      name: 'Leve, 5 quilômetros, feito. Abre o detalhe',
    });
    expect(
      within(treino).getByTestId('situacao-do-treino', { includeHiddenElements: true }),
    ).toBeOnTheScreen();

    await tocar('situacao-do-treino');
    expect(existe('tela-detalhe')).toBe(true);
    expect(corridaDe(repositorio.guardado()!, '2027-01-06').situacao).toBe('feito');
  });

  test('CA-140 e UX-90: "Não feito" ao lado do nome, uma vez só, e o chão começa em "Tudo bem."', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: soCorrida });
    await tocar('mudar');
    await tocar('opcao-naoVouFazer');
    await tocarEm('Tirar este treino');
    await medirONome();
    expect(naLinhaDoNome()).toBe('Leve | Não feito');
    const tudo = textoDe('treino-de-hoje-naoFeito');
    expect(tudo.match(/Não feito/g)).toHaveLength(1);
    expect(tudo).toContain('Tudo bem. O próximo é sexta, leve 5 km.');
    expect(tudo).toContain('Voltar para o plano');
  });

  test('CA-136: com a corrida feita, inferiores continua com o botão de marcar', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocar('marcar');
    await medirONome();
    expect(naLinhaDoNome()).toBe('Leve | Feito');
    expect(screen.getByRole('button', { name: 'Marcar inferiores como feito' })).toBeOnTheScreen();
  });

  test('UX-91: "Próximo treino" tem a cor de "Na semana"', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: soCorrida });
    await tocar('marcar');
    const corDe = (texto: RegExp) => StyleSheet.flatten(screen.getByText(texto).props.style).color;
    expect(corDe(/^Próximo treino/)).toBe(corDe(/^Na semana/));
  });
});

describe('pendentes', () => {
  test('CA-16: ontem sem resposta aparece no Hoje, sem mudar o plano, e se responde ali', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-07');
    const { repositorio } = await abrirApp(as7('2027-01-09'), { inicial });
    const id = corridaDe(planoB, '2027-01-08').id;
    expect(textoDe('pendentes')).toContain('Você fez este treino?');
    expect(textoDe('pendentes')).toContain('Ontem, leve 5 km');
    expect(repositorio.guardado()?.mudancas ?? []).toEqual([]);

    await tocar(`pendente-${id}-fiz`);
    expect(textoDe('pendentes')).toMatch(/Feito \| Desmarcar/);
    // CA-85: desfazer a resposta devolve a pergunta, no mesmo lugar.
    await tocar(`pendente-${id}-desmarcar`);
    expect(existe(`pendente-${id}-fiz`)).toBe(true);
    await tocar(`pendente-${id}-nao-fiz`);
    expect(textoDe('pendentes')).toMatch(/Não feito \| Desmarcar/);
    expect(corridaDe(repositorio.guardado()!, '2027-01-08').situacao).toBe('naoFeito');
    // Ao sair e voltar, o que foi respondido some.
    await tocar('aba-perfil');
    await tocar('aba-hoje');
    expect(existe('pendentes')).toBe(false);
  });

  test('mostra três, e o resto em "Ver mais"', async () => {
    await abrirApp(as7('2027-01-11'), { inicial: planoB });
    expect(textoDe('ver-mais')).toBe('Ver mais 2');
    await tocar('ver-mais');
    expect(existe('ver-mais')).toBe(false);
    expect(textoDe('pendentes')).toContain('Quarta, leve 5 km');
  });

  test('"Não fiz" num puxado que ainda cabe oferece encaixar; fechar deixa sem resposta', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-19');
    const { repositorio } = await abrirApp(as7('2027-01-21'), { inicial });
    const { id } = corridaDe(repositorio.guardado()!, '2027-01-20');
    await tocar(`pendente-${id}-nao-fiz`);
    expect(textoDe('folha-de-mudanca')).toContain('Dá para encaixar amanhã');
    await tocar('veu');
    expect(existe('folha-de-mudanca')).toBe(false);
    expect(existe(`pendente-${id}-fiz`)).toBe(true);

    await tocar(`pendente-${id}-nao-fiz`);
    await tocarEm('Seguir sem esse treino');
    expect(textoDe('pendentes')).toContain('Não feito');
    // Num dia que passou, é só a resposta: não entra no registro.
    expect(repositorio.guardado()!.mudancas).toEqual([]);
  });
});

describe('a semana vira', () => {
  test('CA-17: longões perdidos baixam o próximo, com o antes, o depois e o motivo', async () => {
    const semLongoes = viver(planoB, '2027-01-06', '2027-02-07', ({ tipo }) => tipo !== 'longao');
    const longoes = treinosDe(semLongoes).filter(
      ({ tipo, data }) => tipo === 'longao' && data < '2027-02-08',
    );
    const inicial = longoes.reduce((estado, { id }) => {
      const resposta = motor.marcarNaoFeito(estado, id, contexto('2027-02-08'));
      return resposta.ok ? resposta.valor : estado;
    }, semLongoes);
    await abrirApp(as7('2027-02-08'), { inicial });
    const aviso = textoDe('aviso-da-semana');
    expect(aviso).toContain('O longão de domingo ficou menor');
    expect(aviso).toContain('Passou de 9,5 para 6,5 km. A sua maior corrida das últimas 4 semanas');
    expect(textoDe('tela-hoje')).toContain('Era leve 6 km.');
    await tocarEm('Ver antes e depois');
    expect(textoDe('tela-mudancas')).toMatch(/Longão 9,5 km \| Longão 6,5 km/);
    await tocar('voltar');
    await tocarEm('Entendi');
    expect(existe('aviso-da-semana')).toBe(false);
  });

  test('CA-18: com tudo feito, a semana vira sem aviso, e a próxima ganha os dias', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-17');
    await abrirApp(as7('2027-01-18'), { inicial });
    expect(existe('aviso-da-semana')).toBe(false);
    await tocar('aba-plano');
    await tocar('semana-que-vem');
    expect(textoDe('tela-plano')).toContain('31 | Longão | 9 | km');
  });

  test('CA-19: depois de 30 dias, propõe recomeçar e não mostra o longão que estava previsto', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-31');
    await abrirApp(as7('2027-03-02'), { inicial });
    expect(textoDe('aviso-da-semana')).toContain('Faz 30 dias desde a sua última corrida');
    expect(textoDe('tela-hoje')).not.toContain('Longão');
    await tocarEm('Recomeçar do meu ponto de hoje');
    // UX-47: direto na prévia, e o plano novo não promete partir do que a pessoa não correu.
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('com treinos leves, porque faz 30 dias que você não corre.');
    expect(previa).toContain('Recomeçar o plano');
    await tocar('mudar-outra-coisa');
    expect(textoDe('resposta-corrida')).toContain('sem corrida nas últimas 4 semanas');
  });

  test('CA-20: à meia-noite com o app aberto, o Hoje e a barra mostram o dia novo', async () => {
    const { relogio } = await abrirApp('2027-01-06T23:59:30', { inicial: planoB });
    expect(textoDe('tela-hoje')).toContain('Quarta, 6 jan');
    relogio.irPara('2027-01-07T00:00:05');
    await passar(35_000);
    expect(textoDe('tela-hoje')).toContain('Quinta, 7 jan');
    expect(screen.getByRole('tab', { name: 'Hoje, dia 7' })).toBeOnTheScreen();
  });
});

describe('outros dias', () => {
  test('descanso leva ao próximo treino', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-08');
    const { endereco } = await abrirApp(as7('2027-01-09'), { inicial });
    expect(textoDe('tela-hoje')).toContain('Dia de descanso');
    await tocar('proximo-treino');
    expect(textoDe('tela-detalhe')).toContain('Domingo, 10 jan');
    await tocar('voltar');
    expect(endereco()).toBe('/');
  });

  test('P-113: antes do início, quando começa, o primeiro treino e "Mudar o plano"', async () => {
    const inicial = await comPlano(PLANO_B, '2027-01-02');
    await abrirApp(as7('2027-01-02'), { inicial });
    const hoje = textoDe('tela-hoje');
    expect(hoje).toContain('Faltam 4 dias');
    // P-113: duas linhas na tela, um cabeçalho só para o leitor.
    expect(
      screen.getByRole('header', { name: 'Seu plano começa quarta, 6 de janeiro' }),
    ).toBeOnTheScreen();
    expect(hoje).toContain('Primeiro treino: leve 5 km');
    await tocarEm('Mudar o plano');
    // P-02: antes de começar, dá para mudar também o início.
    expect(textoDe('resposta-datas')).toContain('De quarta, 6 jan, a domingo, 14 mar.');
  });

  test('faixa: um treino abre o detalhe; dois, a folha do dia; descanso, nada', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocar('dia-2027-01-06');
    expect(textoDe('folha-do-dia')).toContain('Quarta, 6 jan');
    const [leve] = motor.treinosDoDia(planoB, '2027-01-06');
    await tocar(`linha-2027-01-06-${leve!.id}`);
    expect(existe('folha-do-dia')).toBe(false);
    expect(textoDe('tela-detalhe')).toContain('Leve');
    await tocar('voltar');
    await tocar('dia-2027-01-09');
    expect(existe('tela-detalhe')).toBe(false);
    await tocar('dia-2027-01-08');
    expect(textoDe('tela-detalhe')).toContain('Sexta, 8 jan');
  });

  test('CA-113 e UX-77: marcar hoje troca a distância pelo sinal na faixa, e desmarcar a devolve', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    const hoje = () => within(screen.getByTestId('dia-2027-01-06'));
    const sinal = () => hoje().queryByTestId('icone-feito', { includeHiddenElements: true });
    expect(textoDe('dia-2027-01-06')).toBe('Hoje | 5 | Leve');
    expect(sinal()).toBeNull();
    await tocar('marcar');
    expect(textoDe('dia-2027-01-06')).toBe('Hoje | Leve');
    expect(sinal()).toBeTruthy();
    expect(screen.getByTestId('dia-2027-01-06').props['accessibilityLabel']).toBe(
      'Hoje, quarta, 6 de janeiro. Leve, 5 quilômetros, feito. Inferiores, previsto',
    );
    await tocarEm('Desmarcar leve 5 quilômetros');
    expect(textoDe('dia-2027-01-06')).toBe('Hoje | 5 | Leve');
  });

  test('CA-111, CA-115 e CA-124: quando o dia vira, a distância some da faixa e fica a um toque', async () => {
    const inicial = await comPlano({ ...PLANO_B, atividades: {} }, '2027-01-06');
    const { relogio } = await abrirApp('2027-01-06T23:59:30', { inicial });
    expect(textoDe('dia-2027-01-06')).toBe('Hoje | 5 | Leve');
    relogio.irPara('2027-01-07T00:00:05');
    await passar(35_000);
    expect(textoDe('dia-2027-01-06')).toBe('Qua  | 6 | Leve');
    const ontem = within(screen.getByTestId('dia-2027-01-06'));
    expect(ontem.getByTestId('icone-semResposta', { includeHiddenElements: true })).toBeTruthy();
    await tocar('dia-2027-01-06');
    expect(textoDe('tela-detalhe')).toContain('5 | km');
    await tocar('voltar');
    await tocar('aba-plano');
    expect(textoDe('esta-semana')).toMatch(/Leve \| 5 \| km/);
  });

  test('CA-120 e UX-80: com três treinos no dia, a folha mostra os três', async () => {
    const dia = '2027-01-08';
    const comSuperiores = await comPlano(
      { ...PLANO_B, atividades: { superiores: 7 } },
      '2027-01-06',
    );
    const mudar = (estado: Estado, pedido: motor.Pedido) => {
      const previa = motor.prever(estado, pedido, contexto('2027-01-06'));
      if (!previa.ok) throw new Error(previa.erro);
      const depois = motor.aplicar(estado, previa.valor, contexto('2027-01-06'));
      if (!depois.ok) throw new Error(depois.erro);
      return depois.valor;
    };
    const [leve, domingo] = [dia, '2027-01-10'].map((data) => corridaDe(comSuperiores, data).id);
    const semLeve = mudar(comSuperiores, { tipo: 'tirar', treinoId: leve!, encaixar: false });
    const inicial = mudar(semLeve, { tipo: 'mover', treinoId: domingo!, para: dia });
    await abrirApp(as7('2027-01-06'), { inicial });
    const icones = { includeHiddenElements: true } as const;
    const naFaixa = within(screen.getByTestId(`dia-${dia}`));
    expect(naFaixa.getByTestId('icone-musculacao', icones)).toBeTruthy();
    expect(naFaixa.queryByTestId('icone-naoFeito', icones)).toBeNull();
    await tocar(`dia-${dia}`);
    const folha = textoDe('folha-do-dia');
    expect(folha.match(/Leve/g)).toHaveLength(2);
    expect(folha).toContain('Superiores');
    expect(folha).toContain('Não feito');
  });

  test('CA-96 e UX-57: dia só com outra atividade diz o que é, no Hoje e no detalhe, sem número', async () => {
    await abrirApp(as7('2027-01-07'), { inicial: planoB });
    const card = textoDe('treino-de-hoje-previsto');
    expect(card).toMatch(/^Superiores \| Hoje não tem corrida\./);
    expect(card).not.toMatch(/km|min/);
    expect(
      screen.getByRole('button', {
        name: 'Superiores. Hoje não tem corrida. Previsto. Abre o detalhe',
      }),
    ).toBeOnTheScreen();
    const noTopo = { includeHiddenElements: true } as const;
    expect(screen.getByTestId('linha-da-atividade-previsto', noTopo)).toBeTruthy();
    const dia = within(screen.getByTestId('dia-2027-01-07'));
    expect(dia.getByTestId('icone-musculacao', noTopo)).toBeTruthy();
    expect(textoDe('dia-2027-01-07')).toContain('Superior');
    expect(textoDe('faixa')).not.toMatch(/Força/);
    await tocar('abrir-treino');
    const detalhe = textoDe('tela-detalhe');
    expect(detalhe).toContain('O plano só reserva o dia');
    expect(detalhe).not.toContain('Hoje não tem corrida.');
  });

  test('P-115: dia do objetivo, sem seta, com a meta, o conselho e a chegada', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-03-13');
    await abrirApp(as7('2027-03-14'), { inicial });
    const card = textoDe('treino-de-hoje-previsto');
    expect(card).toContain('É hoje:');
    expect(card).toContain(
      'Meta de 56:50, ritmo de 5:41/km | Forte, só palavras soltas, zona 4 | Comece mais devagar do que dá vontade.',
    );
    // P-115: a seta quebraria a frase. O toque continua abrindo o detalhe.
    const abrir = within(screen.getByTestId('abrir-treino'));
    expect(abrir.queryByTestId('icone-avancar', { includeHiddenElements: true })).toBeNull();
    await tocar('abrir-treino');
    expect(textoDe('tela-detalhe')).toContain('Objetivo');
    await tocar('voltar');
    await tocar('marcar');
    expect(textoDe('depois-de-feito')).toContain('Você chegou aos 10 km.');
  });

  test('CA-21: no dia seguinte, o plano está concluído, com o objetivo sem resposta em cima', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-03-13');
    await abrirApp(as7('2027-03-15'), { inicial });
    const hoje = textoDe('tela-hoje');
    expect(hoje.indexOf('Ontem, objetivo 10 km')).toBeLessThan(hoje.indexOf('Plano concluído'));
    expect(existe('faixa')).toBe(false);
    await tocarEm('Ver o plano que terminou');
    expect(textoDe('tela-plano')).toContain('Domingo, 14 mar. Plano concluído.');
    expect(existe('esta-semana')).toBe(false);
  });

  test('CA-10: corrida e caminhada mostra a duração e os trechos', async () => {
    const inicial = await comPlano(PLANO_A, '2027-01-04');
    await abrirApp(as7('2027-01-04'), { inicial });
    const card = textoDe('treino-de-hoje-previsto');
    expect(card).toContain('34 | min | cerca de 3,5 km');
    expect(card).toMatch(
      /Caminhada 5 min \| Corra 1 min, caminhe 2 min, 8 vezes \| Correndo: leve, dá para conversar, zona 2 \| Caminhada 5 min/,
    );
  });

  test('"Seu plano está pronto" some ao abrir o Plano', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocarEm('Ver o plano inteiro');
    expect(existe('tela-plano')).toBe(true);
    await tocar('aba-hoje');
    expect(existe('plano-pronto')).toBe(false);
  });
});

describe('sistema', () => {
  test('se não salva, a marcação volta atrás, e o aviso fica no alto', async () => {
    const { repositorio } = await abrirApp(as7('2027-01-06'), { inicial: planoB });
    repositorio.controle.falharAoGravar = true;
    await tocar('marcar');
    expect(textoDe('nao-salvou')).toBe('Não consegui salvar. Tente de novo.');
    expect(existe('marcar')).toBe(true);
    repositorio.controle.falharAoGravar = false;
    await tocar('marcar');
    expect(existe('nao-salvou')).toBe(false);
    expect(existe('depois-de-feito')).toBe(true);
  });

  test('se não lê, a tela cheia deixa tentar de novo ou apagar tudo', async () => {
    const repositorio = (await abrirApp(as7('2027-01-06'), { inicial: planoB })).repositorio;
    repositorio.controle.falharAoLer = true;
    await reabrirApp(as7('2027-01-06'), repositorio);
    expect(textoDe('tela-falha')).toContain('Não consegui abrir o seu plano');
    await tocarEm('Tentar de novo');
    expect(existe('tela-falha')).toBe(true);
    repositorio.controle.falharAoLer = false;
    await tocarEm('Tentar de novo');
    expect(existe('tela-hoje')).toBe(true);
  });

  test('voltar do Android: passo anterior no setup, e o sistema decide fora dele', async () => {
    const ouvintes: Parameters<typeof BackHandler.addEventListener>[1][] = [];
    jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, ouvir) => {
      ouvintes.push(ouvir);
      return { remove: () => void ouvintes.splice(ouvintes.indexOf(ouvir), 1) };
    });
    await abrirApp(as7('2027-01-06'));
    expect(ouvintes.at(-1)!({} as never)).toBe(false);
    await tocar('objetivo-semObjetivo');
    await tocar('seguir');
    expect(existe('passo-corrida')).toBe(true);
    await act(async () => {
      expect(ouvintes.at(-1)!({} as never)).toBe(true);
    });
    expect(existe('passo-objetivo')).toBe(true);
  });

  test('o dia que virou no fundo aparece na volta', async () => {
    let mudar: (situacao: 'active' | 'background') => void = () => undefined;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_, ouvir) => {
      mudar = ouvir as typeof mudar;
      return { remove: () => undefined } as ReturnType<typeof AppState.addEventListener>;
    });
    const { relogio } = await abrirApp(as7('2027-01-06'), { inicial: planoB });
    relogio.irPara(as7('2027-01-08'));
    await act(async () => mudar('active'));
    expect(textoDe('tela-hoje')).toContain('Sexta, 8 jan');
  });
});
