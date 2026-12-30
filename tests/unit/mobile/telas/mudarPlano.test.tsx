// "Mudar o plano" pela tela (CA-76 a CA-83 e UX-38 a UX-48): uma entrada, uma prévia, uma confirmação.
import { gerarPlano, provedorLocal } from '@app-corrida/ai-provider';
import * as motor from '@app-corrida/rules-engine';
import type { Estado, RespostasParciais } from '@app-corrida/rules-engine';
import { afterEach, beforeAll, describe, expect, jest, test } from '@jest/globals';

import { comPlano, comum, contexto, PLANO_B, sem, treinosDe, viver } from '../estado/apoio';
import {
  abrirApp,
  escrever,
  existe,
  fireEvent,
  passar,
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
/** Como a tela "Mudar o plano": completar 10 km, com a data que o app sugeriu. */
const COMPLETAR: RespostasParciais = {
  ...sem(PLANO_B, 'tempoRecente', 'dataDoObjetivo'),
  objetivo: 'completar',
  corridasPorSemana: 3,
};
let completar: Estado;
let comTempo: Estado;
let naQuarta: Estado;
beforeAll(async () => {
  completar = viver(await comPlano(COMPLETAR, '2027-01-06'), '2027-01-06', '2027-01-19');
  comTempo = viver(
    await comPlano({ ...COMPLETAR, tempoRecente: PLANO_B.tempoRecente! }, '2027-01-06'),
    '2027-01-06',
    '2027-01-19',
  );
  naQuarta = viver(await comPlano(PLANO_B, '2027-01-06'), '2027-01-06', '2027-01-19');
});

/** Do Plano, com a conta de toques do 2-ux.md: começa em "Mudar o plano". */
async function abrirPeloPlano(inicial: Estado, hoje = QUARTA) {
  const app = await abrirApp(as7(hoje), { inicial });
  await tocar('aba-plano');
  let toques = 0;
  const tocarContando = async (alvo: string) => {
    toques++;
    await tocar(alvo);
  };
  await tocarContando('mudar-o-plano');
  return { ...app, tocar: tocarContando, toques: () => toques };
}

async function escolherNoCalendario(ano: number, mes: number, dia: number) {
  await fireEvent(
    screen.getByTestId('calendario'),
    'onValueChange',
    { nativeEvent: {} },
    new Date(ano, mes - 1, dia, 12),
  );
  await passar();
}

const linhaDoEfeito = () => (existe('efeito-no-plano') ? textoDe('efeito-no-plano') : null);
const respostasDe = (estado: Estado | null) => estado!.plano!.respostas;

describe('uma entrada', () => {
  test('UX-38: Plano, Perfil e Hoje antes do início abrem a mesma tela, sem folha de opções', async () => {
    const { endereco } = await abrirPeloPlano(completar);
    expect(endereco()).toBe('/mudar-plano');
    expect(existe('folha-de-mudanca')).toBe(false);
    const doPlano = textoDe('tela-mudar-plano');
    expect(doPlano).toContain('Toque no que quer mudar. Nada vale antes de você confirmar.');
    expect(doPlano).toMatch(/Objetivo \| Completar 10 km/);
    expect(doPlano).toMatch(/Tempo recente \| Não informado/);
    expect(doPlano).toContain('Corridas e outras atividades | 3 corridas, superiores 2 vezes');
    expect(doPlano).toMatch(/Só esta semana \| Deixar a semana mais leve/);
    // Nada mudou: não há o que confirmar.
    expect(existe('ver-o-que-muda')).toBe(false);
    await tocar('voltar');
    expect(endereco()).toBe('/plano');
    await tocar('aba-perfil');
    await tocar('perfil-mudar-o-plano');
    expect(textoDe('tela-mudar-plano').replace('Perfil', 'Plano')).toBe(doPlano);
  });

  test('UX-41: nada em "Mudar o plano" diz "Salvar"', async () => {
    await abrirPeloPlano(completar);
    for (const assunto of ['objetivo', 'tempo', 'semana', 'corrida']) {
      await tocar(`resposta-${assunto}`);
      expect(textoDe('seguir')).toBe('Ver o que muda');
      expect(textoDe(`passo-${assunto}`)).not.toMatch(/Salvar|Não tenho um tempo/);
      await tocar('voltar');
    }
  });
});

describe('melhorar o tempo', () => {
  test('CA-76 e UX-39: 5 toques, a data e a distância ficam, e o tempo não é obrigatório', async () => {
    const { tocar: contar, toques, repositorio, endereco } = await abrirPeloPlano(completar);
    const antes = respostasDe(completar);
    await contar('resposta-objetivo');
    await contar('objetivo-melhorarTempo');
    const tela = textoDe('passo-objetivo');
    expect(tela).toContain('É a data que o seu plano já tem.');
    expect(tela).toContain('Tempo recente, opcional');
    expect(linhaDoEfeito()).toBe('O plano recomeça na semana 1, hoje.');
    await contar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('O plano recomeça hoje');
    expect(previa).toMatch(/mas você não volta do zero: o primeiro longão é de [\d,]+ km/);
    expect(previa).toContain('Objetivo | Completar 10 km | 10 km em menos tempo');
    expect(comum(textoDe('nao-muda'))).toBe(
      'Não muda: a data, as corridas por semana, as outras atividades e a sua corrida hoje.',
    );
    expect(repositorio.guardado()!.mudancas).toEqual([]);
    expect(textoDe('confirmar')).toBe('Recomeçar o plano');
    await contar('confirmar');
    expect(toques()).toBe(5);
    expect(endereco()).toBe('/');
    expect(textoDe('confirmacao')).toMatch(/^Pronto\. Plano novo: 10 km até .* \| Desfazer$/);
    const depois = respostasDe(repositorio.guardado());
    // CA-81: o resto não foi perguntado e continua igual.
    expect(depois).toMatchObject({
      objetivo: 'melhorarTempo',
      distanciaKm: 10,
      dataDoObjetivo: antes.dataDoObjetivo,
      tempoRecente: null,
      nivel: antes.nivel,
      idade: antes.idade,
      corridasPorSemana: antes.corridasPorSemana,
      atividades: antes.atividades,
    });
  });

  test('CA-77: com o tempo já informado, ninguém o pede, e a meta vem pronta', async () => {
    const { tocar: contar, toques, repositorio } = await abrirPeloPlano(comTempo);
    await contar('resposta-objetivo');
    await contar('objetivo-melhorarTempo');
    expect(textoDe('tempo-recente')).toBe('Tempo recente | 5 km em 28:00 | Trocar');
    const meta = screen.getByTestId('meta').props['value'];
    expect(meta).toMatch(/^5\d:\d\d$/);
    await contar('seguir');
    expect(textoDe('tela-o-que-muda')).toContain(`Meta | ${meta}`);
    await contar('confirmar');
    expect(toques()).toBe(5);
    const { metaSegundos } = respostasDe(repositorio.guardado());
    expect(`${Math.floor(metaSegundos! / 60)}:${String(metaSegundos! % 60).padStart(2, '0')}`).toBe(
      meta,
    );
  });

  test('informar o tempo no caminho leva 8 toques, e pela metade avisa com a saída à vista', async () => {
    const { tocar: contar, toques, repositorio } = await abrirPeloPlano(completar);
    await contar('resposta-objetivo');
    await contar('objetivo-melhorarTempo');
    await contar('tempo-recente-acao');
    await contar('distancia-5');
    await tocar('seguir');
    expect(textoDe('tempo-erro')).toBe('Informe o tempo ou siga sem ele.');
    expect(existe('seguir-sem-tempo')).toBe(true);
    await escrever('tempo', '2800');
    expect(existe('meta')).toBe(true);
    await contar('seguir');
    await contar('confirmar');
    // O oitavo é o toque no campo do tempo.
    expect(toques() + 1).toBe(8);
    expect(respostasDe(repositorio.guardado()).tempoRecente).toEqual(PLANO_B.tempoRecente);
  });

  test('UX-45: voltar com o tempo pela metade não o perde, e "Seguir sem o tempo" limpa', async () => {
    await abrirPeloPlano(completar);
    await tocar('resposta-objetivo');
    await tocar('objetivo-melhorarTempo');
    await tocar('tempo-recente-acao');
    await escrever('tempo', '28');
    await tocar('voltar');
    expect(textoDe('resposta-objetivo')).toContain('10 km em menos tempo');
    await tocar('resposta-objetivo');
    expect(screen.getByTestId('tempo').props['value']).toBe('0:28');
    await tocar('seguir-sem-tempo');
    expect(existe('tempo')).toBe(false);
    await tocar('seguir');
    expect(existe('tela-o-que-muda')).toBe(true);
  });

  test('CA-78 e UX-46: passar para "Completar" e voltar devolve a meta de 55:00, e nada muda', async () => {
    const hoje = '2027-01-07';
    const inicial = await comPlano({ ...PLANO_B, metaSegundos: 3300 }, '2027-01-06');
    await abrirPeloPlano(inicial, hoje);
    await tocar('resposta-objetivo');
    await tocar('objetivo-completar');
    expect(linhaDoEfeito()).toMatch(/recomeça/);
    await tocar('objetivo-melhorarTempo');
    expect(screen.getByTestId('meta').props['value']).toBe('55:00');
    expect(linhaDoEfeito()).toBe('O plano já está assim. Nada muda.');
    await tocar('seguir');
    expect(existe('tela-o-que-muda')).toBe(false);
    await tocar('voltar');
    expect(linhaDoEfeito()).toBe('O plano já está assim. Nada muda.');
    expect(existe('ver-o-que-muda')).toBe(false);
    // Sem nada mudado, sair não pergunta.
    await tocar('voltar');
    expect(existe('dialogo-descartar')).toBe(false);
    expect(existe('tela-plano')).toBe(true);
  });

  test('CA-80: de "Sem objetivo", a tela diz que falta só a distância, e a data vem sugerida', async () => {
    const semObjetivo = await comPlano(
      { ...sem(COMPLETAR, 'distanciaKm'), objetivo: 'semObjetivo' },
      '2027-01-06',
    );
    const { repositorio } = await abrirPeloPlano(semObjetivo, '2027-01-06');
    expect(existe('resposta-data')).toBe(false);
    await tocar('resposta-objetivo');
    await tocar('objetivo-melhorarTempo');
    expect(textoDe('passo-objetivo')).toContain(
      'Falta só a distância. A data vem sugerida, e você pode trocar.',
    );
    expect(textoDe('data-do-objetivo')).toBe(
      'Data do objetivo | A data sugerida aparece quando você escolher a distância.',
    );
    expect(linhaDoEfeito()).toBe('Falta só a distância do objetivo.');
    await tocar('seguir');
    expect(textoDe('erro-distanciaKm')).toBe('Escolha a distância.');
    await tocar('voltar');
    await tocar('escolher-a-distancia');
    await tocar('distanciaKm-10');
    expect(textoDe('data-do-objetivo')).toMatch(/Sugerida: \d+ semanas cheias para subir/);
    await tocar('seguir');
    await tocar('confirmar');
    expect(respostasDe(repositorio.guardado())).toMatchObject({
      objetivo: 'melhorarTempo',
      distanciaKm: 10,
    });
  });
});

describe('a data', () => {
  test('CA-79: distância que não cabe no prazo deixa a data, avisa e oferece a sugerida', async () => {
    const { repositorio } = await abrirPeloPlano(completar);
    const { dataDoObjetivo } = respostasDe(completar);
    await tocar('resposta-objetivo');
    await tocar('distanciaKm-21.1');
    expect(textoDe('data-do-objetivo')).toContain('É a data que o seu plano já tem.');
    const risco = textoDe('risco-RK-1-prazoCurto');
    expect(risco).toContain('Prazo curto para 21,1 km');
    const [, aceitar] = risco.match(/\| (21,1 km até [^|]+?)(?: \||$)/)!;
    await tocarEm(aceitar!);
    expect(textoDe('data-do-objetivo')).toMatch(/A do seu plano é .* \| Voltar para/);
    expect(existe('risco-RK-1-prazoCurto')).toBe(false);
    await tocar('seguir');
    expect(textoDe('tela-o-que-muda')).toMatch(/Data \| Domingo, .* \| Domingo/);
    await tocar('confirmar');
    expect(respostasDe(repositorio.guardado()).dataDoObjetivo! > dataDoObjetivo!).toBe(true);
  });

  test('UX-40 e CA-83: só a data leva 4 toques, na folha dela, e a meta não muda', async () => {
    const { tocar: contar, toques, repositorio, endereco } = await abrirPeloPlano(naQuarta);
    expect(textoDe('resposta-tempo')).toBe('Tempo recente e meta | 5 km em 28:00. Meta de 56:50');
    await contar('resposta-data');
    await escolherNoCalendario(2027, 4, 11);
    await contar('confirmar');
    expect(toques() + 1).toBe(4);
    expect(endereco()).toBe('/');
    expect(textoDe('confirmacao')).toContain('Pronto. O objetivo passou para 11 abr.');
    expect(respostasDe(repositorio.guardado())).toMatchObject({
      dataDoObjetivo: '2027-04-11',
      metaSegundos: 3410,
    });
  });

  test('com outra mudança em curso, a data entra junto, e a prévia mostra as duas', async () => {
    await abrirPeloPlano(naQuarta);
    await tocar('resposta-tempo');
    await escrever('tempo', '2700');
    await tocar('voltar');
    expect(linhaDoEfeito()).toBe('O plano continua de onde está.');
    await tocar('resposta-data');
    expect(textoDe('folha-de-data')).toContain('Entra junto com o que você já mudou.');
    await escolherNoCalendario(2027, 4, 11);
    await tocar('usar-data');
    await tocar('ver-o-que-muda');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('O plano continua de onde está');
    expect(previa).toContain('Data | Domingo, 14 mar | Domingo, 11 abr');
    expect(previa).toContain('Tempo recente | 5 km em 28:00 | 5 km em 27:00');
    expect(existe('nao-muda')).toBe(false);
    expect(textoDe('confirmar')).toBe('Confirmar as mudanças');
  });

  test('"Voltar para" devolve a data do plano', async () => {
    await abrirPeloPlano(naQuarta);
    await tocar('resposta-objetivo');
    await tocar('data-do-objetivo-acao');
    await escolherNoCalendario(2027, 4, 11);
    await tocar('usar-data');
    expect(textoDe('data-do-objetivo')).toContain('A do seu plano é 14 mar.');
    expect(linhaDoEfeito()).toBe('O plano continua de onde está.');
    await tocar('seguir');
    expect(textoDe('tela-o-que-muda')).toContain(
      'O plano continua de onde está | Esta semana e a próxima não mudam.',
    );
    expect(textoDe('confirmar')).toBe('Mudar para 11 abr');
    await tocar('voltar');
    await tocarEm('Voltar para 14 mar');
    expect(textoDe('data-do-objetivo')).toContain('É a data que o seu plano já tem.');
  });
});

describe('uma prévia, uma confirmação', () => {
  test('CA-82 e UX-44: objetivo, data e corridas juntos são uma mudança só, e desfazer volta tudo', async () => {
    const { repositorio } = await abrirPeloPlano(completar);
    const antes = repositorio.guardado()!.plano;
    await tocar('resposta-objetivo');
    await tocar('objetivo-melhorarTempo');
    await tocar('data-do-objetivo-acao');
    await escolherNoCalendario(2027, 4, 25);
    await tocar('usar-data');
    await tocar('seguir');
    await tocar('mudar-outra-coisa');
    expect(textoDe('resposta-objetivo')).toBe('Objetivo | Completar 10 km | 10 km em menos tempo');
    await tocar('resposta-semana');
    await tocar('corridas-4');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toMatch(/Objetivo \| .* \| Data \| .* \| Corridas por semana \| 3 \| 4/);
    expect(comum(textoDe('nao-muda'))).toBe('Não muda: as outras atividades e a sua corrida hoje.');
    await tocar('confirmar');
    expect(repositorio.guardado()!.mudancas).toHaveLength(1);
    await tocarEm('Desfazer');
    await tocar('dialogo-confirmar');
    expect(repositorio.guardado()!.plano).toEqual(antes);
  });

  test('UX-45: voltar guarda; sair com algo mudado pergunta', async () => {
    const { repositorio, endereco } = await abrirPeloPlano(completar);
    const antes = repositorio.guardado();
    await tocar('resposta-semana');
    await tocar('corridas-4');
    await tocar('seguir');
    await tocar('voltar');
    expect(existe('passo-semana')).toBe(true);
    await tocar('voltar');
    expect(textoDe('resposta-semana')).toMatch(/3 corridas.*4 corridas/);
    expect(screen.getByTestId('semana-mais-leve')).toBeDisabled();
    expect(textoDe('semana-mais-leve')).toContain('Confirme ou descarte antes o que você mudou.');
    await tocar('voltar');
    expect(textoDe('dialogo-descartar')).toContain('Descartar o que você mudou?');
    await tocarEm('Continuar mudando');
    await tocar('voltar');
    await tocarEm('Descartar');
    expect(endereco()).toBe('/plano');
    expect(repositorio.guardado()).toEqual(antes);
  });

  test('UX-40: corridas por semana em 5 toques; semana mais leve em 3, e o Hoje confirma', async () => {
    const corridas = await abrirPeloPlano(completar);
    await corridas.tocar('resposta-semana');
    await corridas.tocar('corridas-4');
    await corridas.tocar('seguir');
    await corridas.tocar('confirmar');
    expect(corridas.toques()).toBe(5);
    await screen.unmount();
    jest.restoreAllMocks();

    const leve = await abrirPeloPlano(completar);
    await leve.tocar('semana-mais-leve');
    expect(screen.getAllByTestId('voltar')).toHaveLength(2);
    await leve.tocar('confirmar');
    expect(leve.toques()).toBe(3);
    expect(leve.endereco()).toBe('/');
    expect(textoDe('confirmacao')).toContain('ficou mais leve.');
  });

  test('CA-91: treino de hoje comentado e desmarcado: o plano novo começa amanhã, e o comentário fica', async () => {
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: completar });
    await tocar('marcar');
    await tocar('treino-registrar');
    await escrever('comentario', 'Segurei o ritmo.');
    await tocar('como-foi-salvar');
    await tocar('desmarcar');
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('resposta-semana');
    await tocar('corridas-4');
    expect(linhaDoEfeito()).toBe('O plano recomeça na semana 1, amanhã.');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('O plano recomeça amanhã');
    expect(previa).toContain('Hoje já tem treino marcado ou comentado.');
    await tocar('confirmar');
    expect(textoDe('confirmacao')).toContain('Ele começa amanhã.');
    expect(textoDe('treino-registro')).toBe('Segurei o ritmo.');
    expect(respostasDe(repositorio.guardado()).inicio).toBe('2027-01-21');
    // CA-92: desfazer mantém o comentário, e o diálogo diz.
    await tocarEm('Desfazer');
    expect(textoDe('dialogo-desfazer')).toContain('e os seus comentários ficam');
    await tocar('dialogo-confirmar');
    expect(textoDe('treino-registro')).toBe('Segurei o ritmo.');
  });

  test('não salvou ao confirmar: a prévia continua, o plano é o de antes, e dá para tentar de novo', async () => {
    const { repositorio } = await abrirPeloPlano(completar);
    const antes = repositorio.guardado();
    await tocar('resposta-semana');
    await tocar('corridas-4');
    await tocar('seguir');
    repositorio.controle.falharAoGravar = true;
    await tocar('confirmar');
    expect(textoDe('previa-nao-salvou')).toBe('Não consegui salvar. Tente de novo.');
    expect(repositorio.guardado()).toEqual(antes);
    repositorio.controle.falharAoGravar = false;
    await tocar('confirmar');
    expect(existe('confirmacao')).toBe(true);
  });

  test('UX-48: se não monta, diz que o plano é o de antes, sem falar em respostas salvas', async () => {
    let falhar = true;
    await abrirApp(as7(QUARTA), {
      inicial: completar,
      gerarPlano: async (respostas, noDia) => {
        if (falhar) return { ok: false, erro: 'provedor' as never };
        return gerarPlano(provedorLocal, respostas, noDia);
      },
    });
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('resposta-semana');
    await tocar('corridas-4');
    await tocar('seguir');
    const falha = textoDe('falha-ao-montar');
    expect(falha).toBe(
      'Não consegui montar o plano novo | O seu plano continua como estava, e o que você mudou está aqui. Tente de novo.',
    );
    expect(textoDe('seguir')).toBe('Tentar de novo');
    falhar = false;
    await tocar('seguir');
    expect(existe('tela-o-que-muda')).toBe(true);
  });

  test('UX-43: a linha, o título e o botão dizem o mesmo em cada tipo de troca', async () => {
    const casos: [string, () => Promise<void>, 'continua' | 'recomeça'][] = [
      ['resposta-tempo', () => escrever('tempo', '2700'), 'continua'],
      ['resposta-tempo', () => escrever('meta', '5500'), 'continua'],
      ['resposta-objetivo', () => tocar('objetivo-completar'), 'recomeça'],
      ['resposta-objetivo', () => tocar('objetivo-semObjetivo'), 'recomeça'],
      ['resposta-objetivo', () => tocar('distanciaKm-5'), 'recomeça'],
      ['resposta-semana', () => tocar('corridas-3'), 'recomeça'],
      ['resposta-corrida', () => tocar('nivel-iniciante'), 'recomeça'],
    ];
    for (const [linha, trocar, efeito] of casos) {
      await abrirPeloPlano(naQuarta);
      await tocar(linha);
      await trocar();
      expect(linhaDoEfeito()).toContain(efeito);
      await tocar('seguir');
      expect(textoDe('tela-o-que-muda')).toContain(`O plano ${efeito}`);
      expect(textoDe('confirmar') === 'Recomeçar o plano').toBe(efeito === 'recomeça');
      await screen.unmount();
      jest.restoreAllMocks();
    }
  });
});

describe('outras portas', () => {
  test('UX-47: "Recomeçar do meu ponto de hoje" vai à prévia e confirma no segundo toque', async () => {
    const hoje = '2027-02-20';
    const { repositorio, endereco } = await abrirApp(as7(hoje), { inicial: naQuarta });
    await tocarEm('Recomeçar do meu ponto de hoje');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('O plano recomeça hoje');
    expect(previa).toMatch(/com treinos leves, porque faz \d+ dias que você não corre\./);
    expect(previa).not.toContain('não volta do zero');
    // Voltar sai para onde a pessoa estava, sem perguntar.
    await tocar('voltar');
    expect(endereco()).toBe('/');
    expect(existe('dialogo-descartar')).toBe(false);
    await tocarEm('Recomeçar do meu ponto de hoje');
    await tocar('mudar-outra-coisa');
    expect(existe('tela-mudar-plano')).toBe(true);
    await tocar('ver-o-que-muda');
    await tocar('confirmar');
    expect(respostasDe(repositorio.guardado()).inicio).toBe(hoje);
  });

  test('antes do início, "Datas" abre o começo e o fim, e o plano novo só começa', async () => {
    const inicial = await comPlano(COMPLETAR, '2027-01-02');
    await abrirApp(as7('2027-01-02'), { inicial });
    await tocarEm('Mudar o plano');
    expect(existe('resposta-data')).toBe(false);
    await tocar('resposta-datas');
    await tocar('inicio-2027-01-04');
    expect(linhaDoEfeito()).toBe('O plano novo começa segunda, 4 jan.');
    await tocar('seguir');
    const previa = textoDe('tela-o-que-muda');
    expect(previa).toContain('O plano novo começa segunda, 4 jan');
    expect(previa).toContain('O plano ainda não começou.');
    expect(previa).not.toContain('Semanas anteriores');
    expect(textoDe('confirmar')).toBe('Confirmar o plano novo');
  });

  test('o risco da prévia abre a resposta que resolve', async () => {
    await abrirPeloPlano(completar);
    await tocar('resposta-objetivo');
    await tocar('distanciaKm-21.1');
    await tocar('seguir');
    expect(textoDe('risco-da-previa')).toContain('Ver opções');
    await tocarEm('Ver opções, prazo curto para 21,1\u00A0km');
    expect(existe('risco-RK-1-prazoCurto')).toBe(true);
  });

  test('CA-92: comentário apagado depois da mudança não volta ao desfazer', async () => {
    const [treino] = treinosDe(completar).filter(({ data }) => data === '2027-01-18');
    const comentado = motor.salvarRegistro(
      completar,
      treino!.id,
      { comentario: 'Antes da mudança.' },
      contexto(QUARTA),
    );
    if (!comentado.ok) throw new Error(comentado.erro);
    const { repositorio } = await abrirApp(as7(QUARTA), { inicial: comentado.valor });
    await tocar('aba-plano');
    await tocar('mudar-o-plano');
    await tocar('semana-mais-leve');
    await tocar('confirmar');
    await tocar('dia-2027-01-18');
    await tocar('registrar');
    await tocar('apagar-comentario');
    await tocar('dialogo-confirmar');
    await tocar('voltar');
    await tocar('aba-plano');
    await tocar('mudancas-no-plano');
    await tocar('desfazer');
    await tocar('dialogo-confirmar');
    expect(JSON.stringify(repositorio.guardado())).not.toContain('Antes da mudança.');
  });
});
