// Mudar um treino, a semana, a data e o plano pela tela, sempre com o antes e o depois (CA-15 e CA-22
// a CA-29, UX-03, UX-06, UX-07 e UX-10).
import * as motor from '@app-corrida/rules-engine';
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';
import { AccessibilityInfo } from 'react-native';

import { comPlano, corridaDe, PLANO_B, treinosDe, viver } from '../estado/apoio';
import {
  abrirApp,
  existe,
  fireEvent,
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

const QUARTA = '2027-01-20';
const as7 = (dia: string) => `${dia}T07:42:00`;
let planoB: Estado;
/** Quarta com progressivo, sexta leve e domingo longão, com tudo feito até ontem. */
let naQuarta: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, '2027-01-06');
  naQuarta = viver(planoB, '2027-01-06', '2027-01-19');
});

const semRevisao = (estado: Estado) => estado.plano;

describe('fazer em outro dia', () => {
  test('P-79: toque duplo em "Mudar treino" abre a folha, e o segundo toque não a fecha', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar', 200);
    await tocar('veu');
    expect(textoDe('folha-de-mudanca')).toContain('Mudar treino');
    await tocar('veu');
    expect(existe('folha-de-mudanca')).toBe(false);
  });

  test('UX-03 e CA-22: do Hoje, passar para outro dia leva 4 toques, com o antes e o depois', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-outroDia');
    expect(textoDe('folha-de-mudanca')).toMatch(/Esta semana .* Semana que vem/);
    await tocar('para-2027-01-22');
    const folha = textoDe('folha-de-mudanca');
    expect(folha).toContain('Progressivo 5,5 km e leve 5,5 km trocaram de dia');
    expect(folha).toContain('Inferiores vai para hoje, para não pesar antes do progressivo.');
    expect(repositorio.guardado()!.mudancas).toEqual([]);
    await tocarEm('Mudar para sexta');
    expect(existe('folha-de-mudanca')).toBe(false);
    // UX-10: "Desfazer" na mesma tela.
    expect(textoDe('confirmacao')).toBe(
      'Pronto. Progressivo 5,5 km e leve 5,5 km trocaram de dia. | Desfazer',
    );
    expect(textoDe('treino-de-hoje-previsto')).toContain('Leve');
  });

  test('CA-28: desfazer pede confirmação e devolve o plano como era', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    const antes = semRevisao(repositorio.guardado()!);
    await tocar('mudar');
    await tocar('opcao-outroDia');
    await tocar('para-2027-01-22');
    await tocar('confirmar');
    await tocarEm('Desfazer');
    expect(textoDe('dialogo-desfazer')).toContain('Depois, não dá para refazer.');
    await tocarEm('Cancelar');
    expect(existe('confirmacao')).toBe(true);
    await tocarEm('Desfazer');
    await tocar('dialogo-confirmar');
    expect(existe('confirmacao')).toBe(false);
    expect(semRevisao(repositorio.guardado()!)).toEqual(antes);
  });

  test('CA-29 e UX-06: cancelar, fechar ou voltar em qualquer folha não muda nem registra nada', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    const antes = repositorio.guardado();
    await tocar('mudar');
    await tocarEm('Fechar');
    await tocar('mudar');
    await tocar('opcao-outroDia');
    await tocar('para-2027-01-22');
    await tocarEm('Voltar');
    expect(textoDe('folha-de-mudanca')).toContain('Fazer em outro dia');
    await tocar('para-2027-01-22');
    await tocarEm('Cancelar');
    await tocar('mudar');
    await tocar('opcao-semanaMaisLeve');
    await tocar('veu');
    expect(existe('folha-de-mudanca')).toBe(false);
    expect(repositorio.guardado()).toEqual(antes);
  });

  test('UX-07: dia que não pode aparece com o motivo e não responde ao toque', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-outroDia');
    expect(textoDe('para-2027-01-26')).toContain('Só no lugar de um leve');
    expect(screen.getByTestId('para-2027-01-26')).toBeDisabled();
  });

  test('mudança que pesa avisa e oferece um dia melhor (RK-7)', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-outroDia');
    const dias = ['2027-01-21', '2027-01-22', '2027-01-23', '2027-01-24'];
    for (const dia of dias) {
      if (screen.getByTestId(`para-${dia}`).props['accessibilityState']?.disabled) continue;
      await tocar(`para-${dia}`);
      if (existe('risco-da-previa')) {
        expect(textoDe('risco-da-previa')).toContain('Semana puxada');
      }
      await tocarEm('Voltar');
    }
    expect(textoDe('folha-de-mudanca')).toContain('Fazer em outro dia');
  });

  test('se o dia vira com a folha aberta, a conta se refaz e a folha avisa', async () => {
    const { relogio } = await abrirApp(`${QUARTA}T23:59:00`, { inicial: naQuarta });
    await tocar('mudar', 600);
    await tocar('opcao-outroDia', 600);
    await tocar('para-2027-01-22', 600);
    expect(existe('aviso-da-folha')).toBe(false);
    relogio.irPara('2027-01-21T00:00:10');
    await tocar('confirmar', 600);
    expect(textoDe('aviso-da-folha')).toBe('O dia virou. Confira antes de confirmar.');
    expect(existe('confirmacao')).toBe(false);
    await tocar('confirmar');
    expect(textoDe('confirmacao')).toContain('Pronto. Progressivo 5,5 km passou de ontem para');
  });
});

describe('não vou fazer e semana mais leve', () => {
  test('CA-23: tirar um leve só tira ele, e dá para devolver', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-21');
    const { repositorio } = await abrirApp(as7('2027-01-22'), { inicial });
    await tocar('mudar');
    await tocar('opcao-naoVouFazer');
    expect(textoDe('folha-de-mudanca')).toContain('Tirar leve 5,5 km de hoje?');
    await tocarEm('Tirar este treino');
    expect(textoDe('treino-de-hoje-naoFeito')).toContain('Tudo bem. O próximo é domingo, longão');
    const outros = (estado: Estado) => treinosDe(estado).filter(({ data }) => data > '2027-01-22');
    expect(outros(repositorio.guardado()!)).toEqual(outros(inicial));
    await tocarEm('Voltar para o plano');
    expect(existe('marcar')).toBe(true);
  });

  test('CA-24: a qualidade pode passar para sexta ou só sair', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-naoVouFazer');
    const folha = textoDe('folha-de-mudanca');
    expect(folha).toContain('Dá para encaixar na sexta');
    expect(folha).toContain('Nenhuma corrida cresce para compensar.');
    expect(folha).toContain('Seguir sem esse treino');
    await tocarEm('Passar para sexta');
    expect(corridaDe(repositorio.guardado()!, '2027-01-22').tipo).toBe('progressivo');
  });

  test('CA-25: a semana fica mais leve uma vez só', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    const segunda = motor.treinosDoDia(naQuarta, '2027-01-18');
    await tocar('mudar');
    await tocar('opcao-semanaMaisLeve');
    expect(textoDe('folha-de-mudanca')).toMatch(/Progressivo 5,5 km \| Leve 3,5 km/);
    await tocarEm('Deixar mais leve');
    expect(textoDe('confirmacao')).toContain('Pronto. A semana 3 ficou mais leve.');
    expect(motor.treinosDoDia(repositorio.guardado()!, '2027-01-18')).toEqual(segunda);
    await tocar('mudar');
    expect(textoDe('opcao-semanaMaisLeve')).toContain('Esta semana já está mais leve.');
    expect(screen.getByTestId('opcao-semanaMaisLeve')).toBeDisabled();
  });
});

describe('detalhe', () => {
  test('CA-15: treino futuro não se marca, mas dá para trazer para hoje', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('dia-2027-01-22');
    expect(existe('acao-marcar')).toBe(false);
    expect(textoDe('tela-detalhe')).toContain('Dá para marcar como feito no dia.');
    await tocar('acao-mudar');
    expect(textoDe('opcao-fazerHoje')).toContain('Troca com progressivo 5,5 km de hoje.');
    await tocar('opcao-fazerHoje');
    await tocarEm('Mudar para hoje');
    expect(textoDe('confirmacao')).toContain('trocaram de dia');
    expect(existe('acao-marcar')).toBe(true);
    expect(textoDe('tela-detalhe')).toContain('Veio de sexta.');
    await tocar('ver-mudanca');
    expect(textoDe('tela-mudancas')).toContain('Você mudou, hoje às 7:42');
  });

  test('pendente: as três respostas; feito: desmarcar; não feito que passou: marcar', async () => {
    const { repositorio } = await abrirApp(as7('2027-01-21'), { inicial: naQuarta });
    await tocar('dia-2027-01-20');
    expect(textoDe('tela-detalhe')).toContain('Sem resposta');
    expect(existe('acao-outroDia')).toBe(true);
    await tocar('acao-fiz');
    expect(textoDe('campo-de-feito')).toBe('Feito');
    await tocar('acao-desmarcar');
    await tocar('acao-naoFiz');
    await tocarEm('Seguir sem esse treino');
    expect(textoDe('tela-detalhe')).toContain('Tudo bem. Não precisa compensar.');
    await tocar('acao-marcar');
    expect(corridaDe(repositorio.guardado()!, QUARTA).situacao).toBe('feito');
  });

  test('marcar o treino que tinha saído desfaz a mudança que ele causou (RN-47)', async () => {
    const { repositorio } = await abrirApp(as7('2027-01-21'), { inicial: naQuarta });
    await tocar('dia-2027-01-20');
    await tocar('acao-naoFiz');
    await tocarEm('Passar para amanhã');
    expect(repositorio.guardado()!.mudancas).toHaveLength(1);
    await tocar('acao-marcar');
    expect(textoDe('recado')).toBe('Feito. A mudança que ele tinha causado foi desfeita.');
    expect(repositorio.guardado()!.mudancas[0]!.desfeitaEm).not.toBeNull();
  });

  test('outra atividade não tem medida nem blocos', async () => {
    await abrirApp(as7('2027-01-21'), { inicial: naQuarta });
    await tocar('abrir-treino');
    const detalhe = textoDe('tela-detalhe');
    expect(detalhe).toContain('Inferiores');
    expect(detalhe).toContain('O plano só reserva o dia');
    expect(detalhe).not.toMatch(/km|Blocos/);
  });
});

describe('data, plano novo e registro', () => {
  test('CA-26: adiar o objetivo mostra o que muda e mantém a semana atual', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    const daSemana = (estado: Estado) =>
      treinosDe(estado).filter(({ data }) => data >= '2027-01-18' && data <= '2027-01-24');
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('opcao-mudarData');
    // Antes de escolher outra data, não há o que confirmar.
    expect(existe('confirmar')).toBe(false);
    await fireEvent(
      screen.getByTestId('calendario'),
      'onValueChange',
      { nativeEvent: {} },
      new Date(2027, 2, 28, 12),
    );
    await passar();
    const folha = textoDe('folha-de-mudanca');
    expect(folha).toContain('Plano: 10 para 12 semanas');
    expect(folha).toContain('Esta semana e a próxima: sem mudança');
    await tocarEm('Mudar para 28 mar');
    expect(textoDe('confirmacao')).toContain('Pronto. O objetivo passou para 28 mar.');
    expect(daSemana(repositorio.guardado()!)).toEqual(daSemana(naQuarta));
  });

  test('P-72: data nova perto de hoje mostra na folha os dias que mudam', async () => {
    const inicial = viver(planoB, '2027-01-06', '2027-01-12');
    const { repositorio } = await abrirApp(as7('2027-01-13'), { inicial });
    const anunciar = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    expect(textoDe('opcao-mudarData')).toContain(
      'O plano continua de onde está e se ajusta à data nova.',
    );
    await tocar('opcao-mudarData');
    await fireEvent(
      screen.getByTestId('calendario'),
      'onValueChange',
      { nativeEvent: {} },
      new Date(2027, 0, 17, 12),
    );
    await passar();
    // O calendário do iPhone ocupa a folha: ela rola até o que muda, e o leitor de tela lê.
    expect(anunciar).toHaveBeenCalledWith(
      expect.stringMatching(/^Esta semana e a próxima: \d+ dias mudam$/),
    );
    const folha = textoDe('folha-de-mudanca');
    expect(folha).toMatch(/Esta semana e a próxima: \d+ dias mudam/);
    expect(folha).not.toMatch(/sem mudança|não muda/);
    expect(folha).toMatch(/Esta semana \| Qua \| 13 \| Leve 5 km \| Leve 3,5 km/);
    // O risco vem antes dos dias, para não ficar no fim da folha.
    expect(folha.indexOf('Prazo curto')).toBeLessThan(folha.indexOf('Leve 5 km'));
    await tocarEm('Mudar para 17 jan');
    expect(corridaDe(repositorio.guardado()!, '2027-01-13').distanciaKm).toBe(3.5);
  });

  test('CA-27: mudar as corridas mostra o plano novo, e as marcações ficam', async () => {
    const { repositorio, endereco } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('opcao-outrasRespostas');
    await tocar('ver-o-que-muda');
    expect(textoDe('recado')).toBe('Você ainda não mudou nada.');
    await tocar('resposta-semana-editar');
    await tocar('corridas-3');
    await tocarEm('Salvar');
    expect(textoDe('resposta-semana')).toMatch(/4 corridas.*3 corridas/);
    expect(repositorio.guardado()!.plano!.respostas.corridasPorSemana).toBe(4);
    await tocar('ver-o-que-muda');
    expect(textoDe('tela-o-que-muda')).toContain('Vale a partir de hoje.');
    await tocarEm('Confirmar o plano novo');
    expect(endereco()).toBe('/');
    expect(textoDe('confirmacao')).toContain('Pronto. Plano novo: 10 km até 14 mar.');
    const depois = repositorio.guardado()!;
    expect(depois.plano!.respostas).toMatchObject({ corridasPorSemana: 3, inicio: QUARTA });
    expect(corridaDe(depois, '2027-01-18').situacao).toBe('feito');
  });

  test('só a data mudou em "Mudar outras respostas": o plano continua', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('aba-perfil');
    await tocar('perfil-mudar-o-plano');
    await tocar('resposta-datas-editar');
    // O início já passou: só se pergunta até quando.
    expect(textoDe('passo-datas')).not.toContain('Quando você quer começar?');
    await tocar('escolher-data');
    await fireEvent(
      screen.getByTestId('calendario'),
      'onValueChange',
      { nativeEvent: {} },
      new Date(2027, 2, 28, 12),
    );
    await tocar('usar-data');
    await tocarEm('Salvar');
    await tocar('ver-o-que-muda');
    expect(textoDe('tela-o-que-muda')).toContain(
      'O plano continua de onde está. Esta semana e a próxima não mudam.',
    );
    await tocarEm('Mudar para 28 mar');
    expect(repositorio.guardado()!.mudancas[0]!.descricao.tipo).toBe('mudarData');
  });

  test('sair de "Mudar o plano" com algo mudado pergunta antes de descartar', async () => {
    const { repositorio, endereco } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    const antes = repositorio.guardado();
    await tocar('aba-perfil');
    await tocar('perfil-mudar-o-plano');
    await tocar('voltar');
    expect(endereco()).toBe('/perfil');
    await tocar('perfil-mudar-o-plano');
    await tocar('resposta-semana-editar');
    await tocar('corridas-3');
    await tocarEm('Salvar');
    await tocar('voltar');
    expect(textoDe('dialogo-descartar')).toContain('Descartar o que você mudou?');
    await tocarEm('Continuar mudando');
    expect(textoDe('resposta-semana')).toContain('3 corridas');
    await tocar('voltar');
    await tocarEm('Descartar');
    expect(endereco()).toBe('/perfil');
    expect(repositorio.guardado()).toEqual(antes);
  });

  test('CA-31: o registro mostra o antes e o depois; sem mudança, o que vai aparecer ali', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('aba-plano');
    await tocar('mudancas-no-plano');
    expect(textoDe('sem-mudancas')).toContain('o antes e o depois ficam aqui');
    await tocar('voltar');
    await tocar('mudar-o-plano');
    await tocar('opcao-semanaMaisLeve');
    await tocar('confirmar');
    await reabrirApp(as7(QUARTA), repositorio);
    await tocar('aba-plano');
    expect(textoDe('mudancas-no-plano')).toContain('A semana 3 ficou mais leve.');
    await tocar('mudancas-no-plano');
    expect(textoDe('tela-mudancas')).toMatch(/Progressivo 5,5 km \| Leve 3,5 km/);
    await tocar('desfazer');
    await tocar('dialogo-confirmar');
    expect(textoDe('tela-mudancas')).toContain('Desfeita hoje às 7:42');
    expect(existe('desfazer')).toBe(false);
  });

  test('CA-28: com um treino afetado já marcado, desfazer sai e o motivo fica', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('mudar');
    await tocar('opcao-semanaMaisLeve');
    await tocar('confirmar');
    await tocar('marcar');
    expect(textoDe('confirmacao')).not.toContain('Desfazer');
    await tocar('aba-plano');
    await tocar('mudancas-no-plano');
    expect(textoDe('tela-mudancas')).toContain(
      'Não dá mais para desfazer: um treino afetado já foi marcado.',
    );
  });
});

describe('perfil', () => {
  test('CA-32: apagar tudo volta ao setup vazio, também depois de reabrir', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: naQuarta });
    await tocar('aba-perfil');
    const perfil = textoDe('tela-perfil');
    // P-90, CA-40: só o que o app controla, sem promessa absoluta.
    expect(perfil).toContain('O app não envia os seus dados.');
    expect(perfil).toContain('podem entrar na cópia de segurança dele');
    expect(perfil).toContain('O Live Run não substitui orientação médica ou profissional.');
    await tocar('apagar-tudo');
    expect(textoDe('dialogo-apagar')).toContain(
      'Uma cópia de segurança já feita pelo celular e os treinos que você compartilhou não são apagados.',
    );
    await tocarEm('Cancelar');
    expect(repositorio.guardado()).not.toBeNull();
    await tocar('apagar-tudo');
    await tocar('dialogo-confirmar');
    expect(existe('passo-objetivo')).toBe(true);
    expect(repositorio.guardado()).toBeNull();
    await reabrirApp(as7(QUARTA), repositorio);
    expect(screen.getByTestId('objetivo-completar')).not.toBeChecked();
  });

  test('UX-05: nenhuma aba fala do Piu, do Strava, das 22h, nem usa til ou ponto médio', async () => {
    await abrirApp(as7(QUARTA), { inicial: naQuarta });
    const textos = [textoDe('tela-hoje')];
    await tocar('aba-plano');
    textos.push(textoDe('tela-plano'));
    await tocar('aba-perfil');
    textos.push(textoDe('tela-perfil'));
    expect(textos.join(' ')).not.toMatch(/piu|strava|22h|~|·/i);
  });
});
