// "Compartilhar com o Apple Watch" pela tela (CA-60 a CA-63, UX-25 a UX-27 e DS-17).
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { AccessibilityInfo, Platform } from 'react-native';

import {
  comPlano,
  corridaDe,
  folhaDeCompartilhar,
  PLANO_A,
  PLANO_B,
  repositorioNaMemoria,
  sem,
  viver,
} from '../estado/apoio';
import {
  abrirApp,
  act,
  existe,
  passar,
  reabrirApp,
  screen,
  textoDe,
  tocar,
  tocarEm,
} from './apoio';

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const as7 = (dia: string) => `${dia}T07:42:00`;
/** Quarta da semana 9, com limiar de 7,5 km. */
const LIMIAR = '2027-03-03';
let planoB: Estado;
let noLimiar: Estado;
let semTempo: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, '2027-01-06');
  noLimiar = viver(planoB, '2027-01-06', '2027-03-02');
  semTempo = await comPlano(sem(PLANO_B, 'tempoRecente'), '2027-01-06');
});

/** O detalhe do treino de hoje, com a folha do iPhone de mentira. */
async function abrirDetalhe(inicial: Estado, dia: string) {
  const compartilhamento = folhaDeCompartilhar();
  const app = await abrirApp(as7(dia), { inicial, compartilhamento });
  await tocar('abrir-treino');
  return { ...app, folha: compartilhamento };
}

/** Compartilhou ou cancelou: para o app, é igual. */
async function fecharFolha(folha: ReturnType<typeof folhaDeCompartilhar>) {
  await act(async () => folha.fechar());
  await passar();
}

describe('no iPhone', () => {
  test('UX-25: o texto vem antes do botão e diz o alerta que está na cópia', async () => {
    await abrirDetalhe(noLimiar, LIMIAR);
    expect(textoDe('apple-watch')).toBe(
      'Apple Watch | Precisa de um Apple Watch pareado com este iPhone. Ao compartilhar, escolha o app Exercício. A cópia leva alerta de zona e de pace e não muda sozinha: se o treino mudar no plano, compartilhe de novo. | Compartilhar com o Apple Watch',
    );
    expect(
      screen.getByRole('button', {
        name: 'Compartilhar com o Apple Watch, limiar, 7,5 quilômetros',
      }),
    ).toBeOnTheScreen();
    // Vem depois de tudo que serve a quem não tem relógio.
    const tela = textoDe('tela-detalhe');
    expect(tela.indexOf('Como fazer')).toBeLessThan(tela.indexOf('Apple Watch'));
  });

  test('sem alerta nenhum, o texto não promete alerta', async () => {
    const inicial = await comPlano(PLANO_A, '2027-01-04');
    await abrirDetalhe(inicial, '2027-01-04');
    expect(textoDe('apple-watch')).toContain('A cópia não muda sozinha: se o treino mudar');
    expect(textoDe('apple-watch')).not.toContain('alerta');
  });

  test('CA-62 e UX-26: enquanto a folha está aberta, outro toque não conta; na volta, tudo igual', async () => {
    const { folha, repositorio } = await abrirDetalhe(noLimiar, LIMIAR);
    const foco = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');
    const antes = textoDe('tela-detalhe');
    const guardado = repositorio.guardado();
    await tocar('compartilhar');
    await tocar('compartilhar');
    expect(folha.controle.abertas.map(({ nomeDoArquivo }) => nomeDoArquivo)).toEqual([
      'live-run-limiar-7-5-km-3x1-km.workout',
    ]);
    expect(screen.getByTestId('compartilhar')).toBeBusy();
    await fecharFolha(folha);
    // O foco do leitor de tela volta ao botão.
    expect(foco).toHaveBeenCalledWith(expect.anything(), 'focus');
    expect(textoDe('tela-detalhe')).toBe(antes);
    expect(repositorio.guardado()).toEqual(guardado);
    expect(antes).not.toMatch(/enviad|importad|no relógio|exportar|arquivo|bpm/i);
    // E dá para compartilhar de novo.
    await tocar('compartilhar');
    expect(folha.controle.abertas).toHaveLength(2);
    await fecharFolha(folha);
  });

  test('CA-63: a cópia não leva data, tempo recente nem idade', async () => {
    const { folha } = await abrirDetalhe(noLimiar, LIMIAR);
    await tocar('compartilhar');
    const [arquivo] = folha.controle.abertas;
    const conteudo = Array.from(arquivo!.bytes, (byte) => String.fromCharCode(byte)).join('');
    expect(`${arquivo!.nomeDoArquivo} ${conteudo}`).not.toMatch(/2027|28:00|1680|34 ?anos/);
    await fecharFolha(folha);
  });

  test('a falha aparece embaixo do botão, some no toque seguinte e deixa tentar de novo', async () => {
    const { folha } = await abrirDetalhe(noLimiar, LIMIAR);
    folha.controle.falhar = true;
    await tocar('compartilhar');
    expect(textoDe('compartilhar-falhou')).toBe('Não consegui preparar o treino. Tente de novo.');
    folha.controle.falhar = false;
    await tocar('compartilhar');
    expect(existe('compartilhar-falhou')).toBe(false);
    expect(folha.controle.abertas).toHaveLength(1);
    await fecharFolha(folha);
  });

  test('a falha some ao sair da tela', async () => {
    const { folha } = await abrirDetalhe(semTempo, '2027-01-06');
    folha.controle.falhar = true;
    await tocar('compartilhar');
    expect(existe('compartilhar-falhou')).toBe(true);
    await tocar('adicionar-pace');
    await tocar('voltar');
    expect(existe('apple-watch')).toBe(true);
    expect(existe('compartilhar-falhou')).toBe(false);
  });

  test('CA-62 e UX-27: semana mais leve muda o texto e a cópia; trocar só o dia, não', async () => {
    const { folha } = await abrirDetalhe(noLimiar, LIMIAR);
    await tocar('acao-mudar');
    await tocar('opcao-semanaMaisLeve');
    await tocar('confirmar');
    expect(textoDe('apple-watch')).toContain(
      'Este treino mudou no plano.  | Se você compartilhou antes disso, compartilhe de novo: aquela cópia não muda.',
    );
    await tocar('compartilhar');
    expect(folha.controle.abertas[0]?.nomeDoArquivo).toBe('live-run-leve-5-km.workout');
    await fecharFolha(folha);
  });

  test('UX-27: treino que só mudou de dia usa o texto de sempre', async () => {
    await abrirApp(as7('2027-01-06'), { inicial: planoB });
    await tocar('dia-2027-01-08');
    await tocar('acao-mudar');
    await tocar('opcao-outroDia');
    await tocar('para-2027-01-09');
    await tocar('confirmar');
    expect(textoDe('tela-detalhe')).toContain('Veio de sexta.');
    expect(textoDe('apple-watch')).not.toContain('Este treino mudou');
  });

  test('CA-61: feito, sem resposta e outra atividade não têm a seção', async () => {
    await abrirDetalhe(planoB, '2027-01-06');
    expect(existe('apple-watch')).toBe(true);
    await tocar('acao-marcar');
    expect(existe('apple-watch')).toBe(false);
    await tocar('voltar');
    await tocar('dia-2027-01-07');
    expect(textoDe('tela-detalhe')).toContain('Superiores');
    expect(existe('apple-watch')).toBe(false);
  });

  test('CA-61: num dia que passou, também não', async () => {
    await abrirApp(as7('2027-01-07'), { inicial: planoB });
    await tocar('dia-2027-01-06');
    await tocar(`linha-2027-01-06-${corridaDe(planoB, '2027-01-06').id}`);
    expect(textoDe('tela-detalhe')).toContain('Sem resposta');
    expect(existe('apple-watch')).toBe(false);
  });

  test('CA-63: a sobra some ao abrir o app e em "Apagar tudo", e então não há mensagem', async () => {
    const compartilhamento = folhaDeCompartilhar();
    const { controle } = compartilhamento;
    const { repositorio } = await abrirApp(as7('2027-01-06'), {
      inicial: planoB,
      compartilhamento,
    });
    expect(controle.limpezas).toBe(1);
    await tocar('aba-perfil');
    expect(textoDe('tela-perfil')).toContain('Um treino só sai do app quando você compartilha.');
    await tocar('apagar-tudo');
    await tocar('dialogo-confirmar');
    expect(controle.limpezas).toBe(2);
    expect(repositorio.guardado()).toBeNull();
    expect(existe('passo-objetivo')).toBe(true);
    expect(existe('copia-que-ficou')).toBe(false);
  });

  const COPIA_FICOU =
    'O plano, as marcações e as suas respostas foram apagados. Só ficou no app a cópia de um treino que você compartilhou. Na próxima vez que você abrir o app, ele tenta apagar essa cópia.';

  test('CA-75 e UX-35: com a cópia presa, o plano sai mesmo assim, e o setup diz o que ficou', async () => {
    const compartilhamento = folhaDeCompartilhar();
    const { controle } = compartilhamento;
    const { repositorio } = await abrirApp(as7('2027-01-06'), {
      inicial: planoB,
      compartilhamento,
    });
    controle.falharAoLimpar = true;
    const foco = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent');
    await tocar('aba-perfil');
    await tocar('apagar-tudo');
    await tocar('dialogo-confirmar');
    expect(repositorio.guardado()).toBeNull();
    expect(textoDe('copia-que-ficou')).toBe(COPIA_FICOU);
    expect(foco).toHaveBeenCalledWith(expect.anything(), 'focus');
    // Antes do título, e sem outro toque para seguir.
    const tela = textoDe('passo-objetivo');
    expect(tela.indexOf(COPIA_FICOU)).toBeLessThan(tela.indexOf('Qual é o seu objetivo?'));
    expect(tela).not.toMatch(/apagou tudo|tudo foi apagado/i);
    await tocar('objetivo-semObjetivo');
    expect(existe('copia-que-ficou')).toBe(true);
    await tocar('seguir');
    await tocar('voltar');
    // Saiu do primeiro passo: não volta.
    expect(existe('passo-objetivo')).toBe(true);
    expect(existe('copia-que-ficou')).toBe(false);

    // A próxima abertura tenta de novo, e nada aparece mesmo se falhar.
    await reabrirApp(as7('2027-01-07'), repositorio, { compartilhamento });
    expect(controle.limpezas).toBe(3);
    expect(existe('copia-que-ficou')).toBe(false);
  });

  test('CA-75: vale também para quem apaga pela tela de falha', async () => {
    const compartilhamento = folhaDeCompartilhar();
    compartilhamento.controle.falharAoLimpar = true;
    const repositorio = repositorioNaMemoria(planoB);
    repositorio.controle.falharAoLer = true;
    await abrirApp(as7('2027-01-06'), { repositorio, compartilhamento });
    await tocarEm('Apagar tudo');
    await tocar('dialogo-confirmar');
    expect(textoDe('copia-que-ficou')).toBe(COPIA_FICOU);
  });

  test('CA-75: se o plano não sai, a falha é a de sempre, e a cópia sai mesmo assim', async () => {
    const compartilhamento = folhaDeCompartilhar();
    const { repositorio } = await abrirApp(as7('2027-01-06'), {
      inicial: planoB,
      compartilhamento,
    });
    repositorio.controle.falharAoApagar = true;
    await tocar('aba-perfil');
    await tocar('apagar-tudo');
    await tocar('dialogo-confirmar');
    expect(compartilhamento.controle.limpezas).toBe(2);
    expect(repositorio.guardado()).not.toBeNull();
    expect(textoDe('nao-salvou')).toBe('Não consegui salvar. Tente de novo.');
  });
});

describe('CA-100 e UX-61: a prévia web', () => {
  const NA_WEB =
    'No app do iPhone, este botão abre a folha de compartilhar. Nesta prévia, ele só mostra o lugar: nada é criado nem enviado.';

  test('o mesmo botão no mesmo lugar, e o toque só diz que ele funciona no iPhone', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    const compartilhamento = folhaDeCompartilhar();
    await abrirApp(as7(LIMIAR), { inicial: noLimiar, compartilhamento });
    await tocar('abrir-treino');
    expect(textoDe('compartilhar')).toBe('Compartilhar com o Apple Watch');
    expect(existe('relogio-na-web')).toBe(false);
    await tocar('compartilhar');
    expect(textoDe('relogio-na-web')).toBe(NA_WEB);
    // É informação, e não erro.
    expect(existe('compartilhar-falhou')).toBe(false);
    expect(compartilhamento.controle.abertas).toEqual([]);
    await tocar('acao-marcar');
    expect(existe('apple-watch')).toBe(false);
  });
});

describe.each(['android', 'web'] as const)('RN-75 e CA-61: %s', (sistema) => {
  test('nenhuma cópia nem texto do iPhone, e nada para limpar', async () => {
    jest.replaceProperty(Platform, 'OS', sistema);
    await abrirApp(as7('2027-01-06'), { inicial: planoB, compartilhamento: null });
    await tocar('abrir-treino');
    // Os blocos bastam no Android (ADR 0232).
    expect(textoDe('tela-detalhe')).toContain('Dá para conversar, zona 2');
    if (sistema === 'android') {
      expect(existe('apple-watch')).toBe(false);
      expect(textoDe('tela-detalhe')).not.toMatch(/watch|compartilh/i);
    }
    await tocar('voltar');
    await tocar('aba-perfil');
    expect(textoDe('tela-perfil')).not.toMatch(/watch|compartilh/i);
    await tocar('perfil-tempo-recente-acao');
    await tocarEm('Tirar o tempo');
    expect(textoDe('tela-o-que-muda')).not.toMatch(/watch|compartilh/i);
    await tocar('voltar');
    await tocar('voltar');
    await tocar('apagar-tudo');
    expect(textoDe('dialogo-apagar')).toContain(
      'O plano, as marcações, os comentários e as suas respostas somem do app, e não dá para desfazer.',
    );
    expect(textoDe('dialogo-apagar')).toContain(
      'Uma cópia de segurança já feita pelo celular não é apagada.',
    );
    await tocar('dialogo-confirmar');
    expect(existe('passo-objetivo')).toBe(true);
  });
});
