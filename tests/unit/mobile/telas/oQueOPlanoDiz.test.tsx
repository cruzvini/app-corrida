// O app diz do plano o que vale agora: o longão que está na semana, a mudança que foi desfeita e, antes
// de confirmar, o que ainda não aconteceu (RN-116 a RN-118; CA-153 a CA-157).
import * as motor from '@app-corrida/rules-engine';
import type { DataISO, Estado, Pedido } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { montarHoje, montarPrevia, montarTelaDoPlano } from '../../../../apps/mobile/src/estado';
import { cores } from '../../../../apps/mobile/src/tema';
import { comPlano, comum, contexto, corridaDe, PLANO_B, treinosDe, viver } from '../estado/apoio';
import { abrirApp, existe, screen, textoDe, tocar, within } from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

/** Segunda da semana 2: leve, progressivo, leve e longão de 8 km no domingo. */
const SEGUNDA = '2027-01-11';
const DOMINGO = '2027-01-17';
const as9 = (dia: string) => `${dia}T09:00:00`;

const aplicar = (estado: Estado, pedido: Pedido, hoje: DataISO): Estado => {
  const previa = motor.prever(estado, pedido, contexto(hoje));
  if (!previa.ok) throw new Error(previa.erro);
  const novo = motor.aplicar(estado, previa.valor, contexto(hoje));
  if (!novo.ok) throw new Error(String(novo.erro));
  return novo.valor;
};
const tirar = (estado: Estado, data: DataISO): Pedido => ({
  tipo: 'tirar',
  treinoId: corridaDe(estado, data).id,
  encaixar: false,
});

let naSegunda: Estado;
beforeAll(async () => {
  const planoB = await comPlano(PLANO_B, '2027-01-06');
  naSegunda = motor.abrirODia(viver(planoB, '2027-01-06', '2027-01-10'), contexto(SEGUNDA));
});

/** A semana na lista do Plano e no que o leitor de tela diz da faixa do Hoje. */
function semana(estado: Estado, numero: number, hoje = SEGUNDA) {
  const lista = montarTelaDoPlano(estado, contexto(hoje))!
    .grupos.flatMap(({ semanas }) => semanas)
    .find(({ chave }) => chave === String(numero))!;
  const faixa = montarHoje(estado, contexto(hoje))!.faixa!;
  const { rotuloDeAcessibilidade } = faixa.semanaEm(numero - 1);
  return { lista: comum(lista.apoio), falada: comum(rotuloDeAcessibilidade) };
}

describe('o longão escrito (RN-116)', () => {
  test('sem mudança, com e sem os dias, é o previsto', () => {
    expect(semana(naSegunda, 2)).toEqual({
      lista: '23 km, longão de 8 km',
      falada: 'Semana 2, 11 a 17 de janeiro. 23 quilômetros, longão de 8 quilômetros',
    });
    expect(semana(naSegunda, 4).lista).toMatch(/^27 km, longão de /);
  });

  test('CA-153: na semana mais leve, a lista e a faixa dizem a distância de agora', () => {
    const leve = aplicar(naSegunda, { tipo: 'semanaMaisLeve' }, SEGUNDA);
    expect(semana(leve, 2).lista).toMatch(/^[\d,]+ km, longão de 5,5 km$/);
    expect(semana(leve, 2).falada).toMatch(/quilômetros, longão de 5,5 quilômetros$/);
  });

  test('CA-154 e UX-96: longão "não feito" some, sem vírgula sobrando, e o volume fica', () => {
    const semEle = aplicar(naSegunda, tirar(naSegunda, DOMINGO), SEGUNDA);
    expect(semana(semEle, 2)).toEqual({
      lista: '23 km',
      falada: 'Semana 2, 11 a 17 de janeiro. 23 quilômetros',
    });
  });

  test('CA-154 e CA-155: o que passou de semana some de uma, e a outra diz o maior', () => {
    const noDomingo = viver(naSegunda, SEGUNDA, '2027-01-16');
    const { id } = corridaDe(noDomingo, DOMINGO);
    const { data } = motor
      .opcoesDeDia(noDomingo, id, contexto(DOMINGO))
      .find(({ recusa, semanaQueVem }) => recusa === null && semanaQueVem)!;
    const pedido = { tipo: 'mover', treinoId: id, para: data } as const;
    const mudado = aplicar(noDomingo, pedido, DOMINGO);
    expect(semana(mudado, 2, DOMINGO).lista).toMatch(/^[\d,]+ km$/);
    const longoes = treinosDe(mudado).filter(
      (treino) => treino.tipo === 'longao' && treino.data > DOMINGO && treino.data <= '2027-01-24',
    );
    expect(longoes).toHaveLength(2);
    const maior = Math.max(...longoes.map(({ distanciaKm }) => distanciaKm!));
    expect(semana(mudado, 3, DOMINGO).lista).toMatch(
      new RegExp(`km, longão de ${String(maior).replace('.', ',')} km$`),
    );
  });
});

describe('a mudança desfeita, no fim do Plano (RN-117)', () => {
  const corDe = (frase: string | RegExp) =>
    within(screen.getByTestId('mudancas-no-plano')).getByText(frase);

  test('CA-156, UX-95 e DS-73: só "Desfeita" e quando, na cor do texto', async () => {
    const { relogio } = await abrirApp(as9(SEGUNDA), { inicial: naSegunda });
    await tocar('mudar');
    await tocar('opcao-semanaMaisLeve');
    await tocar('confirmar');
    await tocar('aba-plano');
    expect(textoDe('mudancas-no-plano')).toBe(
      'A semana 2 ficou mais leve. | Você mudou, hoje às 9:00',
    );
    expect(corDe(/^Você mudou/)).toHaveStyle({ color: cores.claro.textoSecundario });

    relogio.irPara(`${SEGUNDA}T09:10:00`);
    await tocar('mudancas-no-plano');
    await tocar('desfazer');
    await tocar('dialogo-confirmar');
    await tocar('voltar');
    expect(textoDe('mudancas-no-plano')).toBe(
      'A semana 2 ficou mais leve. | Desfeita hoje às 9:10',
    );
    expect(corDe(/^Desfeita/)).toHaveStyle({ color: cores.claro.texto });
    expect(comum(screen.getByTestId('mudancas-no-plano').props['accessibilityLabel'])).toBe(
      'A semana 2 ficou mais leve., Desfeita hoje às 9:10',
    );
  });

  test('UX-95: o ajuste que o app fez também', async () => {
    // Uma semana parado, e o app ajusta a que começa.
    const parado = viver(naSegunda, SEGUNDA, '2027-01-18', () => false);
    const [ajuste] = parado.mudancas;
    expect(ajuste?.automatica).toBe(true);
    const desfeito = motor.desfazer(parado, contexto('2027-01-18'));
    if (!desfeito.ok) throw new Error(desfeito.erro);
    const { mudancas } = montarTelaDoPlano(desfeito.valor, contexto('2027-01-18'))!;
    expect(comum(mudancas.apoio)).toMatch(/^Desfeita hoje às/);
    expect(mudancas.desfeita).toBe(true);
  });
});

describe('antes de confirmar (RN-118)', () => {
  /** O que daria a mudança como feita. */
  const JA_FEITO =
    /\b(foi|foram|trocaram|passou|saiu|ficou|ficaram|mudou)\b|agora|Antes era|data de antes/;

  test('CA-157: nenhuma prévia de folha diz que a mudança já aconteceu', () => {
    // Quarta da semana 3, que tem um progressivo: ele pode trocar, sair ou ir para o lugar de um leve.
    const hoje = contexto('2027-01-20');
    const naQuarta = motor.abrirODia(viver(naSegunda, SEGUNDA, '2027-01-19'), hoje);
    const quarta = corridaDe(naQuarta, hoje.hoje).id;
    const pedidos: readonly Pedido[] = [
      { tipo: 'mover', treinoId: quarta, para: '2027-01-22' },
      { tipo: 'mover', treinoId: quarta, para: '2027-01-23' },
      { tipo: 'tirar', treinoId: quarta, encaixar: true },
      { tipo: 'tirar', treinoId: quarta, encaixar: false },
      { tipo: 'semanaMaisLeve' },
      { tipo: 'mudarData', data: '2027-04-11' },
    ];
    for (const pedido of pedidos) {
      const previa = motor.prever(naQuarta, pedido, hoje);
      if (!previa.ok) throw new Error(`${pedido.tipo}: ${previa.erro}`);
      const { titulo, ajustes, apoio } = montarPrevia(naQuarta, previa.valor);
      expect([titulo, ...ajustes, apoio].join(' ')).not.toMatch(JA_FEITO);
    }
  });

  test('UX-92 e UX-94: na folha, o presente, também se não salvar; depois, o passado', async () => {
    const { repositorio } = await abrirApp(as9('2027-01-13'), {
      inicial: viver(naSegunda, SEGUNDA, '2027-01-12'),
    });
    await tocar('mudar');
    await tocar('opcao-naoVouFazer');
    await tocar('veu');
    await tocar('mudar');
    await tocar('opcao-outroDia');
    await tocar('para-2027-01-16');
    const TITULO = /[^|]+ vai de hoje para sábado/;
    expect(textoDe('folha-de-mudanca')).toMatch(TITULO);

    repositorio.controle.falharAoGravar = true;
    await tocar('confirmar');
    expect(existe('folha-nao-salvou')).toBe(true);
    expect(textoDe('folha-de-mudanca')).toMatch(TITULO);
    expect(textoDe('folha-de-mudanca')).not.toMatch(/ foi de /);

    repositorio.controle.falharAoGravar = false;
    await tocar('confirmar');
    expect(textoDe('confirmacao')).toMatch(/^Pronto\. .+ foi de hoje para sábado\./);
    await tocar('aba-plano');
    expect(textoDe('mudancas-no-plano')).toMatch(/ foi de quarta, 13 jan para sábado, 16 jan\./);
  });
});
