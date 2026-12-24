// Desmarcar onde se marca, "Como foi?" e outras semanas pela tela (CA-84 a CA-94, CA-97 a CA-99 e UX-49
// a UX-60). Nenhum comentário aqui é de uma pessoa real.
import * as motor from '@app-corrida/rules-engine';
import type { Estado } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { comPlano, comum, contexto, corridaDe, PLANO_B, viver } from '../estado/apoio';
import {
  abrirApp,
  escrever,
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
const INICIO = '2027-01-06';
const COMENTARIO = 'Vento contra na volta.\nTerminei inteiro.';
let planoB: Estado;
beforeAll(async () => {
  planoB = await comPlano(PLANO_B, INICIO);
});

const atividadeDe = (estado: Estado, dia: string) =>
  motor.treinosDoDia(estado, dia).find(({ blocos }) => blocos.length === 0)!;
const certo = <T,>(resultado: motor.Resultado<T, unknown>): T => {
  if (!resultado.ok) throw new Error(String(resultado.erro));
  return resultado.valor;
};
const pesoDoPlano = ({ plano }: Estado) =>
  plano!.semanas.map((semana) => [motor.volumeDaSemana(semana), semana.longaoKm]);

/** Outro plano a partir de `hoje`, com 3 corridas. */
async function comOutroPlano(estado: Estado, hoje: string): Promise<Estado> {
  const respostas = motor.editarRespostas(
    estado,
    motor.respostasParaMudar(estado, hoje)!,
    { corridasPorSemana: 3 },
    hoje,
  );
  const { plano } = await comPlano(respostas, hoje);
  const previa = certo(motor.prever(estado, { tipo: 'planoNovo', plano: plano! }, contexto(hoje)));
  return certo(motor.aplicar(estado, previa, contexto(hoje)));
}

describe('desmarcar onde se marca', () => {
  test('CA-84: superiores feito desmarca na própria linha, e a corrida não muda', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    const { id } = atividadeDe(planoB, INICIO);
    await tocar('marcar');
    await tocar(`outra-${id}-marcar`);
    // UX-49: marcar não abre nada.
    expect(existe('folha-como-foi')).toBe(false);
    expect(textoDe(`outra-${id}`)).toBe('Inferiores | Feito | Desmarcar');
    await tocarEm('Desmarcar inferiores');
    expect(textoDe(`outra-${id}`)).toBe('Inferiores | Marcar');
    expect(corridaDe(repositorio.guardado()!, INICIO).situacao).toBe('feito');
  });

  test('UX-50: toque duplo em "Marcar" marca e não desmarca', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    const { id } = atividadeDe(planoB, INICIO);
    await tocar(`outra-${id}-marcar`, 100);
    await tocar(`outra-${id}-desmarcar`, 100);
    expect(atividadeDe(repositorio.guardado()!, INICIO).situacao).toBe('feito');
  });

  test('CA-85 e UX-51: responder e desfazer um pendente não muda a ordem, e ele pode ir para outro dia', async () => {
    await abrirApp(as7('2027-01-07'), { inicial: planoB });
    const ordem = () =>
      textoDe('pendentes').replace(/ \| (Feito|Não feito|Desmarcar|Fiz|Não fiz)/g, '');
    const antes = ordem();
    const { id } = corridaDe(planoB, INICIO);
    await tocar(`pendente-${id}-fiz`);
    expect(ordem()).toBe(antes);
    await tocarEm('Desmarcar, leve 5 quilômetros de ontem');
    expect(existe(`pendente-${id}-fiz`)).toBe(true);
    await tocar(`pendente-${id}-nao-fiz`);
    expect(ordem()).toBe(antes);
    await tocar(`pendente-${id}-desmarcar`);
    await tocar(`pendente-${id}`);
    await tocar('dia-2027-01-06');
    await tocar(`linha-2027-01-06-${id}`);
    expect(existe('acao-outroDia')).toBe(true);
  });

  test('RN-82: "Não fiz" que levou o treino para outro dia não tem "Desmarcar"', async () => {
    const inicial = viver(planoB, INICIO, '2027-01-19');
    await abrirApp(as7('2027-01-21'), { inicial });
    const { id } = corridaDe(inicial, '2027-01-20');
    await tocar(`pendente-${id}-nao-fiz`);
    await tocarEm('Passar para amanhã');
    expect(textoDe('pendentes')).toContain('Não feito');
    expect(existe(`pendente-${id}-desmarcar`)).toBe(false);
  });

  test('RN-82: num plano anterior, o detalhe marca, desmarca e comenta', async () => {
    const hoje = '2027-01-20';
    const inicial = await comOutroPlano(viver(planoB, INICIO, '2027-01-19'), hoje);
    const { repositorio } = await abrirApp(as7(hoje), { inicial });
    const antigo = corridaDe(inicial, '2027-01-08');
    await tocar('aba-plano');
    await tocar('semanas-anteriores');
    await tocar(`semana-${inicial.anteriores[0]!.id}-1`);
    expect(textoDe(`linha-2027-01-08-${antigo.id}`)).toContain('Feito');
    await tocar(`linha-2027-01-08-${antigo.id}`);
    await tocar('acao-desmarcar');
    expect(corridaDe(repositorio.guardado()!, '2027-01-08').situacao).toBe('previsto');
    await tocar('acao-fiz');
    await tocar('registrar');
    await escrever('comentario', COMENTARIO);
    await tocar('como-foi-salvar');
    expect(textoDe('como-foi')).toContain(COMENTARIO);
  });
});

describe('como foi', () => {
  test('CA-86: costas e posterior ficam depois de reabrir, podem mudar, e o plano não muda', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    const { id } = atividadeDe(planoB, INICIO);
    await tocar(`outra-${id}-marcar`);
    const antes = pesoDoPlano(repositorio.guardado()!);
    await tocarEm('Dizer o que treinei, inferiores de hoje');
    expect(textoDe('folha-como-foi')).toMatch(/^Como foi\? \| Inferiores, hoje/);
    // Inferiores: os quatro de perna primeiro.
    expect(textoDe('folha-como-foi')).toMatch(
      /Quadríceps \| Posterior \| Glúteos \| Panturrilha \| Peito/,
    );
    await tocar('grupo-costas');
    await tocar('grupo-posterior');
    await tocar('como-foi-salvar');
    expect(existe('folha-como-foi')).toBe(false);
    expect(textoDe(`outra-${id}-registro`)).toBe('Costas e posterior');
    expect(pesoDoPlano(repositorio.guardado()!)).toEqual(antes);

    await reabrirApp(as7(INICIO), repositorio);
    expect(textoDe(`outra-${id}-registro`)).toBe('Costas e posterior');
    await tocarEm('Editar registro, inferiores de hoje');
    await tocar('grupo-costas');
    await tocar('grupo-posterior');
    await tocar('como-foi-salvar');
    // UX-54: tirar todos é o mesmo que não ter registrado.
    expect(existe(`outra-${id}-registro`)).toBe(false);
    expect(repositorio.guardado()!.registros).toEqual([]);
  });

  test('CA-87: previsto não tem registro; não feito tem só o comentário', async () => {
    const inicial = viver(planoB, INICIO, INICIO);
    await abrirApp(as7('2027-01-08'), { inicial });
    const { id } = atividadeDe(planoB, '2027-01-07');
    await tocar('dia-2027-01-07');
    expect(existe('como-foi')).toBe(false);
    await tocar('acao-naoFiz');
    expect(textoDe('como-foi')).toBe('Como foi? | Comentar');
    await tocar('registrar');
    expect(textoDe('folha-como-foi')).not.toContain('O que você treinou');
    await tocar('como-foi-cancelar');
    await tocar('voltar');
    expect(existe(`outra-${id}-registrar`)).toBe(false);
    expect(existe('treino-registrar')).toBe(false);
  });

  test('CA-88: o comentário da corrida fica, se edita e se apaga', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    await tocar('marcar');
    const plano = JSON.stringify(repositorio.guardado()!.plano);
    await tocarEm('Comentar, leve 5 quilômetros de hoje');
    await escrever('comentario', COMENTARIO);
    await tocar('como-foi-salvar');
    expect(textoDe('treino-registro')).toBe(COMENTARIO);
    await reabrirApp(as7(INICIO), repositorio);
    await tocar('abrir-treino');
    expect(textoDe('como-foi')).toBe(`Como foi? | ${COMENTARIO} | Editar comentário`);
    await tocar('registrar');
    await escrever('comentario', 'Só isso.');
    await tocar('como-foi-salvar');
    expect(textoDe('como-foi')).toContain('Só isso.');
    await tocar('registrar');
    await tocar('apagar-comentario');
    await tocar('dialogo-confirmar');
    expect(textoDe('como-foi')).toBe('Como foi? | Comentar');
    expect(JSON.stringify(repositorio.guardado())).not.toContain('Só isso.');
    expect(JSON.stringify(repositorio.guardado()!.plano)).toBe(plano);
  });

  test('CA-89 e UX-53: 600 caracteres avisam sem cortar; só espaços não salva', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    await tocar('marcar');
    await tocar('treino-registrar');
    await escrever('comentario', 'a'.repeat(600));
    await tocar('como-foi-salvar');
    expect(textoDe('comentario-erro')).toBe(
      'Passou 100 do limite de 500 caracteres. Encurte para salvar.',
    );
    expect(screen.getByTestId('comentario').props['value']).toHaveLength(600);
    await escrever('comentario', '   ');
    await tocar('como-foi-salvar');
    expect(textoDe('comentario-erro')).toBe('Escreva alguma coisa para salvar.');
    expect(repositorio.guardado()!.registros).toEqual([]);
    await escrever('comentario', 'a'.repeat(500));
    await tocar('como-foi-salvar');
    expect(repositorio.guardado()!.registros[0]!.comentario).toHaveLength(500);
  });

  test('UX-53: se não salva, a folha fica aberta com o texto, e fechar pergunta', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    await tocar('marcar');
    await tocar('treino-registrar');
    await escrever('comentario', COMENTARIO);
    repositorio.controle.falharAoGravar = true;
    await tocar('como-foi-salvar');
    expect(textoDe('como-foi-nao-salvou')).toBe('Não consegui salvar. Tente de novo.');
    expect(screen.getByTestId('comentario').props['value']).toBe(COMENTARIO);
    // O que falhou é da folha: o treino continua feito, e o alto da tela não acusa nada.
    expect(existe('nao-salvou')).toBe(false);
    await tocar('como-foi-cancelar');
    expect(textoDe('dialogo-descartar')).toContain('O que já estava salvo neste treino continua.');
    await tocarEm('Continuar aqui');
    repositorio.controle.falharAoGravar = false;
    await tocar('como-foi-salvar');
    expect(textoDe('treino-registro')).toBe(COMENTARIO);
  });

  test('CA-90: desmarcar deixa o comentário e guarda os grupos, que voltam ao marcar', async () => {
    const dia = '2027-01-07';
    const inicial = viver(planoB, INICIO, INICIO);
    await abrirApp(as7(dia), { inicial });
    await tocar('marcar');
    await tocar('treino-registrar');
    await tocar('grupo-costas');
    await escrever('comentario', 'Subi a carga.');
    await tocar('como-foi-salvar');
    expect(textoDe('treino-registro')).toBe('Costas | Subi a carga.');
    await tocar('desmarcar');
    expect(textoDe('treino-registro')).toBe('Subi a carga.');
    expect(textoDe('treino-registrar')).toBe('Editar comentário');
    // UX-20: "Marcar como feito" continua em cima do registro.
    const card = textoDe('treino-de-hoje-previsto');
    expect(card.indexOf('Marcar como feito')).toBeLessThan(card.indexOf('Subi a carga.'));
    await tocar('marcar');
    expect(textoDe('treino-registro')).toBe('Costas | Subi a carga.');
  });

  test('CA-93: apagar tudo leva comentário e grupos', async () => {
    const { repositorio } = await abrirApp(as7(INICIO), { inicial: planoB });
    await tocar('marcar');
    await tocar('treino-registrar');
    await escrever('comentario', COMENTARIO);
    await tocar('como-foi-salvar');
    await tocar('aba-perfil');
    await tocar('apagar-tudo');
    await tocar('dialogo-confirmar');
    expect(repositorio.guardado()).toBeNull();
    await reabrirApp(as7(INICIO), repositorio);
    expect(existe('passo-objetivo')).toBe(true);
  });
});

describe('outras semanas', () => {
  const HOJE = '2027-01-20';
  const cabecalho = () => comum(textoDe('cabecalho-da-faixa'));

  test('CA-97 e UX-58: até o primeiro dia do plano anterior e até o objetivo, só com as setas', async () => {
    const inicial = await comOutroPlano(viver(planoB, INICIO, '2027-01-19'), HOJE);
    await abrirApp(as7(HOJE), { inicial });
    expect(cabecalho()).toBe('17 a 23 jan');
    await tocar('semana-anterior');
    expect(cabecalho()).toContain('Plano anterior, 11 a 17 jan');
    await tocar('semana-anterior');
    expect(cabecalho()).toBe('Plano anterior, 4 a 10 jan | Voltar a hoje');
    expect(screen.getByTestId('semana-anterior')).toBeDisabled();
    const quarta = screen.getByTestId('dia-2027-01-06');
    expect(quarta).toBeTruthy();
    expect(textoDe('dia-2027-01-06')).toContain('Leve');
    // Antes do primeiro plano, não é descanso.
    expect(textoDe('dia-2027-01-04')).toContain('Sem | plano');

    await tocar('voltar-a-hoje');
    expect(cabecalho()).toBe('17 a 23 jan');
    for (let i = 0; i < 12; i++) {
      if (screen.getByTestId('proxima-semana').props['accessibilityState']?.disabled) break;
      await tocar('proxima-semana', 300);
    }
    expect(cabecalho()).toContain('8 a 14 mar');
    expect(comum(textoDe('faixa'))).toContain('Objetivo: 10 km, domingo, 14 mar');
  });

  test('CA-98: semana sem os dias mostra o volume, e nenhum dia é descanso nem responde', async () => {
    await abrirApp(as7(INICIO), { inicial: planoB });
    for (let i = 0; i < 3; i++) await tocar('proxima-semana', 300);
    expect(cabecalho()).toMatch(/^Semana 3, 18 a 24 jan/);
    const faixa = comum(textoDe('faixa'));
    expect(faixa).toMatch(
      /\d km, longão de [\d,]+ km \| Os treinos de cada dia aparecem uma semana antes\./,
    );
    expect(textoDe('dia-2027-01-20')).toBe('Qua  | 20');
    await tocar('dia-2027-01-20');
    expect(existe('tela-detalhe')).toBe(false);
  });

  test('CA-99: o treino de hoje não muda; abrir um treino e voltar mantém a semana; a aba volta a hoje', async () => {
    await abrirApp(as7(INICIO), { inicial: planoB });
    const card = textoDe('treino-de-hoje-previsto');
    await tocar('proxima-semana');
    const naSemana = cabecalho();
    expect(textoDe('treino-de-hoje-previsto')).toBe(card);
    await tocar('dia-2027-01-13');
    expect(existe('tela-detalhe')).toBe(true);
    await tocar('voltar');
    expect(cabecalho()).toBe(naSemana);
    await tocar('aba-hoje');
    expect(cabecalho()).toBe('3 a 9 jan');
  });

  test('RN-89: o dia que vira volta a hoje', async () => {
    const { relogio } = await abrirApp('2027-01-06T23:59:30', { inicial: planoB });
    await tocar('proxima-semana', 100);
    relogio.irPara('2027-01-07T00:00:05');
    await passar(35_000);
    expect(cabecalho()).toBe('4 a 10 jan');
  });
});
