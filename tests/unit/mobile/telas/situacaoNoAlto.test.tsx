// QA da entrega 005: "Feito" e "Não feito" com o que pode atrapalhar em volta. Aviso no topo,
// gravação que falha e virada do dia.
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { comPlano, PLANO_B, viver } from '../estado/apoio';
import {
  abrirApp,
  existe,
  fireEvent,
  passar,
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

const OCULTOS = { includeHiddenElements: true };
const QUARTA = '2027-01-20';
const as7 = (dia: string) => `${dia}T07:42:00`;

let planoB: Estado;
/** Quarta com progressivo, com tudo feito até ontem. */
let naQuarta: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, '2027-01-06');
  naQuarta = viver(planoB, '2027-01-06', '2027-01-19');
});

/** O Jest não tem layout: a situação só aparece depois que as larguras chegam. */
const medir = async () => {
  for (const testID of ['vaga-nome', 'situacao-escondida']) {
    await fireEvent(screen.getByTestId(testID, OCULTOS), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 80, height: 30 } },
    });
  }
};
const noAviso = (aviso: string) =>
  within(screen.getByTestId(aviso)).queryByTestId(/^situacao-/, OCULTOS);

describe('com aviso no topo (CA-138 e RN-105)', () => {
  test('confirmação: continua inteira depois de marcar, e "Feito" fica na linha do nome', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-semanaMaisLeve');
    await tocar('confirmar');
    const antes = textoDe('confirmacao');
    await tocar('marcar');
    await medir();
    const texto = textoDe('confirmacao');
    expect(texto).toMatch(/^Pronto\. /);
    // Só o "Desfazer" sai: a mudança mexeu no treino que agora está feito.
    expect(antes.startsWith(texto)).toBe(true);
    expect(noAviso('confirmacao')).toBeNull();
    expect(textoDe('vaga-nome')).toMatch(/ \| Feito$/);
  });

  test('volta depois de pausa: fica com a musculação feita, e "Feito" é da musculação', async () => {
    const parado = viver(planoB, '2027-01-06', '2027-01-20');
    await abrirApp(as7('2027-02-04'), { inicial: parado });
    expect(existe('aviso-da-semana')).toBe(true);
    const aviso = textoDe('aviso-da-semana');
    await tocar('marcar');
    await medir();
    expect(textoDe('aviso-da-semana')).toBe(aviso);
    expect(noAviso('aviso-da-semana')).toBeNull();
    expect(textoDe('vaga-nome')).toBe('Superiores | Feito');
  });

  test('recado no detalhe: aparece junto da situação, que continua na barra', async () => {
    await abrirApp(as7('2027-01-21'), { inicial: naQuarta });
    await tocar(`dia-${QUARTA}`);
    await tocar('acao-naoFiz');
    await tocarEm('Passar para amanhã');
    expect(textoDe('situacao-naoFeito')).toBe('Não feito');
    await tocar('acao-marcar');
    expect(textoDe('recado')).toBe('Feito. A mudança que ele tinha causado foi desfeita.');
    expect(noAviso('recado')).toBeNull();
    expect(textoDe('situacao-feito')).toBe('Feito');
  });
});

test('a gravação falha: "Feito" não fica na tela', async () => {
  const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
  repositorio.controle.falharAoGravar = true;
  await tocar('marcar', 1500);
  expect(existe('nao-salvou')).toBe(true);
  expect(textoDe('vaga-nome')).toBe('Progressivo');
  expect(screen.queryByTestId('situacao-escondida', OCULTOS)).toBeNull();
  expect(existe('marcar')).toBe(true);
});

test('o dia vira com o treino feito na tela: o de amanhã não herda o "Feito"', async () => {
  const { relogio } = await abrirApp(`${QUARTA}T23:59:50`, { inicial: naQuarta });
  await tocar('marcar');
  await medir();
  relogio.irPara('2027-01-21T00:00:05');
  await passar(15_000);
  expect(textoDe('vaga-nome')).toBe('Inferiores');
  expect(screen.queryByTestId('situacao-do-treino', OCULTOS)).toBeNull();
  expect(existe('marcar')).toBe(true);
});
