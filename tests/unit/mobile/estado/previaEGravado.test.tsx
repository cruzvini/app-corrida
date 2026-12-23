// O que "Mudar o plano" diz é o que fica (RN-80, RN-81 e UX-43): pessoas sorteadas, trocas sorteadas, e a
// tela única, o rodapé, a prévia e o plano gravado comparados. Um registro só, e desfazer volta tudo.
import { gerarPlano, provedorLocal } from '@app-corrida/ai-provider';
import * as motor from '@app-corrida/rules-engine';
import type { Contexto, Estado, RespostasParciais, Treino } from '@app-corrida/rules-engine';
import { expect, test } from '@jest/globals';

import {
  montarEfeito,
  montarMudarOPlano,
  montarPreviaDoPlano,
} from '../../../../apps/mobile/src/estado/telas/mudarPlano';
import { sorteio, type Sorteio } from '../../rules-engine/apoio';
import { sortearRespostas } from '../../rules-engine/invariantes';
import { contexto, montarLoja, respirar } from './apoio';

const PESSOAS = 150;
const INICIO = '2027-01-06';
const CAMPOS = [
  'objetivo',
  'distanciaKm',
  'nivel',
  'idade',
  'corridasPorSemana',
  'atividades',
  'tempoRecente',
  'dataDoObjetivo',
] as const;

const todosOsTreinos = ({ plano, anteriores }: Estado): Treino[] =>
  [...anteriores, ...(plano ? [plano] : [])].flatMap(({ semanas }) =>
    semanas.flatMap(({ treinos }) => treinos ?? []),
  );

/** Alguns dias de plano, com marcações, comentários e desmarcados. Nulo se não deu plano. */
async function umaPessoa(s: Sorteio): Promise<{ estado: Estado; hoje: string } | null> {
  const completas = motor.completarRespostas(
    { ...sortearRespostas(s, INICIO), inicio: INICIO },
    INICIO,
  );
  if (!completas.ok) return null;
  const plano = await gerarPlano(provedorLocal, completas.valor, contexto(INICIO));
  if (!plano.ok) throw new Error(plano.erro);
  let estado = motor.iniciarPlano(motor.estadoInicial(), plano.valor);
  const hoje = motor.somarDias(INICIO, s.um([0, 3, 9, 20, 35]));
  const tentar = (novo: ReturnType<typeof motor.marcarFeito>) => {
    if (novo.ok) estado = novo.valor;
  };
  for (const dia of motor.diasDe(INICIO, hoje)) {
    const agora: Contexto = contexto(dia);
    estado = motor.abrirODia(estado, agora);
    for (const { id } of motor.treinosDoDia(estado, dia)) {
      if (s.chance(0.3)) continue;
      tentar(motor.marcarFeito(estado, id, agora));
      const comentado = motor.salvarRegistro(estado, id, { comentario: `De ${id}` }, agora);
      if (!s.chance(0.3) || !comentado.ok) continue;
      estado = comentado.valor;
      if (s.chance(0.4)) tentar(motor.desmarcar(estado, id, agora));
    }
  }
  return motor.planoConcluido(estado.plano!, hoje) ? null : { estado, hoje };
}

test('a tela, o rodapé, a prévia e o plano gravado dizem a mesma coisa', async () => {
  const vistos = { continua: 0, recomeca: 0 };
  for (let semente = 1; semente <= PESSOAS; semente++) {
    const s = sorteio(semente * 7919);
    const pessoa = await umaPessoa(s);
    if (!pessoa) continue;
    const { acoes, retrato, repositorio } = montarLoja(`${pessoa.hoje}T07:42:00`, {
      inicial: pessoa.estado,
    });
    await acoes.abrir();
    await respirar();
    const antes = retrato().estado;
    const noDisco = JSON.stringify(repositorio.guardado());
    acoes.comecarEdicao();
    // Menos campos, e mais vezes só a data ou o tempo: é o que continua.
    const quais = s.chance(0.4) ? (['tempoRecente', 'dataDoObjetivo'] as const) : CAMPOS;
    const trocas: RespostasParciais[] = [];
    for (let i = s.inteiro(1, 3); i > 0; i--) {
      const campo = s.um(quais);
      const valor = sortearRespostas(s, pessoa.hoje)[campo];
      if (valor === undefined) continue;
      trocas.push({ [campo]: valor });
      acoes.editar({ [campo]: valor });
    }
    const caso = `semente ${semente}, ${pessoa.hoje}, ${JSON.stringify(trocas)}`;
    const agora = retrato().contexto;
    const { tipo } = montarEfeito(antes, agora, retrato().edicao!);
    const naTela = montarMudarOPlano(antes, agora, retrato().edicao!)!.linhas;
    const previa = await acoes.preverEdicao();
    expect([caso, JSON.stringify(repositorio.guardado())]).toEqual([caso, noDisco]);
    expect([caso, previa.ok]).toEqual([caso, tipo === 'continua' || tipo === 'recomeca']);
    if (!previa.ok || (tipo !== 'continua' && tipo !== 'recomeca')) continue;
    vistos[tipo]++;

    const { titulo, botao, linhas } = montarPreviaDoPlano(antes, previa.valor)!;
    expect([caso, /continua/.test(titulo)]).toEqual([caso, tipo === 'continua']);
    expect([caso, botao === 'Recomeçar o plano']).toEqual([caso, tipo === 'recomeca']);
    expect([caso, linhas.filter((linha) => linha.antes === linha.valor)]).toEqual([caso, []]);

    expect([caso, (await acoes.aplicarESalvar(previa.valor)).ok]).toEqual([caso, true]);
    const depois = retrato().estado;
    expect([caso, depois.mudancas.length]).toEqual([caso, antes.mudancas.length + 1]);
    acoes.comecarEdicao();
    const ficou = montarMudarOPlano(depois, agora, retrato().edicao!)!.linhas;
    // Um plano que começa amanhã ainda não começou: as datas têm outra linha.
    const comparaveis = naTela.filter(
      ({ assunto }) => assunto !== 'data' || depois.plano!.respostas.inicio <= pessoa.hoje,
    );
    for (const { assunto, valor } of comparaveis) {
      const gravado = ficou.find((linha) => linha.assunto === assunto)?.valor;
      expect([caso, assunto, gravado]).toEqual([caso, assunto, valor]);
    }

    const agoraSao = new Map(todosOsTreinos(depois).map((treino) => [treino.id, treino]));
    for (const treino of todosOsTreinos(antes)) {
      if (treino.situacao !== 'previsto') expect(agoraSao.get(treino.id)).toEqual(treino);
    }
    expect([caso, depois.registros]).toEqual([caso, antes.registros]);
    expect(depois.registros.every(({ treinoId }) => agoraSao.has(treinoId))).toBe(true);

    expect([caso, acoes.desfazer().ok]).toEqual([caso, true]);
    const { plano, anteriores, registros } = retrato().estado;
    expect({ plano, anteriores, registros }).toEqual({
      plano: antes.plano,
      anteriores: antes.anteriores,
      registros: antes.registros,
    });
  }
  // O sorteio chega aos dois lados da RN-80.
  expect(vistos.continua).toBeGreaterThan(10);
  expect(vistos.recomeca).toBeGreaterThan(30);
});
