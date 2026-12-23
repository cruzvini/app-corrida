// Desmarcar (RN-82), grupos (RN-83), comentário (RN-84) e o que acontece com eles (RN-85 e RN-86).
import { describe, expect, it } from '@jest/globals';

import {
  abrirODia,
  desfazer,
  desmarcar,
  estadoInicial,
  exportarTreino,
  GRUPOS,
  inicioDoPlanoNovo,
  iniciarPlano,
  lerEstado,
  marcarFeito,
  marcarNaoFeito,
  opcoesDeDia,
  oQueRegistrar,
  prever,
  recusaDeDesfazer,
  registroDoTreino,
  respostasParaMudar,
  salvarRegistro,
  situacaoDoTreino,
  somarDias,
  tamanhoDoComentario,
  treinosDoDia,
  voltarParaOPlano,
  type Estado,
  type Pedido,
  type Registro,
  type RespostasParciais,
  type Treino,
} from '@app-corrida/rules-engine';

import {
  BASE,
  comecar,
  COMENTARIO_DE_TESTE as TEXTO,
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

const AMANHA = somarDias(HOJE, 1);
const COM_FORCA: RespostasParciais = { ...BASE, atividades: { superiores: 7 } };

const registrar = (estado: Estado, id: string, registro: Partial<Registro>, hoje = HOJE) =>
  valor(salvarRegistro(estado, id, registro, em(hoje)));
const comentar = (estado: Estado, id: string, hoje = HOJE, comentario = TEXTO) =>
  registrar(estado, id, { comentario }, hoje);
const comentario = (estado: Estado, id: string) => registroDoTreino(estado, id).comentario;
const feito = (estado: Estado, id: string, hoje = HOJE) => valor(marcarFeito(estado, id, em(hoje)));
const desmarcado = (estado: Estado, id: string, hoje = HOJE) =>
  valor(desmarcar(estado, id, em(hoje)));
const achar = ({ plano, anteriores }: Estado, id: string): Treino | undefined =>
  [...anteriores, ...(plano ? [plano] : [])]
    .flatMap(({ semanas }) => semanas.flatMap(({ treinos }) => treinos ?? []))
    .find((treino) => treino.id === id);

/** A corrida de hoje feita, comentada e desmarcada. */
function corridaDesmarcada(respostas: RespostasParciais = COM_FORCA) {
  const inicial = comecar(respostas);
  const { id } = treinoEm(inicial, HOJE, 'leve');
  return { id, estado: desmarcado(comentar(feito(inicial, id), id), id) };
}

function planoNovo(estado: Estado, mudanca: RespostasParciais, hoje: string): Pedido {
  const respostas = { ...respostasParaMudar(estado, hoje)!, ...mudanca };
  return { tipo: 'planoNovo', plano: planoDe(completas(respostas, hoje)) };
}

describe('desmarcar (RN-82)', () => {
  it('CA-84: superiores volta a previsto no mesmo dia, e a corrida não muda', () => {
    const inicial = comecar(COM_FORCA);
    const superiores = treinoEm(inicial, HOJE, 'superiores').id;
    const corrida = treinoEm(inicial, HOJE, 'leve').id;
    const comCorrida = feito(inicial, corrida);
    const estado = desmarcado(feito(comCorrida, superiores), superiores);
    expect(achar(estado, superiores)!.situacao).toBe('previsto');
    expect(achar(estado, corrida)).toEqual(achar(comCorrida, corrida));
  });

  it('CA-85: "Não fiz" volta a sem resposta, e o treino ainda vai para outro dia', () => {
    const inicial = abrirODia(comecar(BASE), em(AMANHA));
    const { id } = treinoEm(inicial, HOJE);
    const naoFiz = valor(marcarNaoFeito(inicial, id, em(AMANHA)));
    expect(opcoesDeDia(naoFiz, id, em(AMANHA))).toEqual([]);
    const estado = desmarcado(naoFiz, id, AMANHA);
    expect(situacaoDoTreino(achar(estado, id)!, AMANHA)).toBe('pendente');
    expect(estado.plano).toEqual(inicial.plano);
    expect(opcoesDeDia(estado, id, em(AMANHA)).some(({ recusa }) => recusa === null)).toBe(true);
  });

  it('o ajuste da semana que só veio do "Não fiz" sai junto', () => {
    const hoje = '2027-01-18';
    // Sem nenhum longão feito, a semana vira com um menor.
    const estado = viver(comecar({ ...BASE, corridaMaisLongaKm: 5 }), HOJE, hoje);
    const longao = treinoEm(estado, '2027-01-17', 'longao');
    const naoFiz = valor(marcarNaoFeito(desmarcado(estado, longao.id, hoje), longao.id, em(hoje)));
    expect(naoFiz.plano).not.toEqual(estado.plano);
    const voltou = desmarcado(naoFiz, longao.id, hoje);
    expect(feito(voltou, longao.id, hoje).plano).toEqual(estado.plano);
  });

  it('num plano anterior também', () => {
    const hoje = '2027-01-20';
    const vivido = viver(comecar(BASE), HOJE, hoje);
    const estado = mudar(vivido, planoNovo(vivido, { idade: 40 }, hoje), hoje);
    const { id } = treinoEm(estado, HOJE);
    expect(estado.anteriores[0]!.semanas[0]!.treinos!.map((t) => t.id)).toContain(id);
    const naoFiz = valor(marcarNaoFeito(desmarcado(estado, id, hoje), id, em(hoje)));
    expect(achar(desmarcado(naoFiz, id, hoje), id)!.situacao).toBe('previsto');
  });

  it('o que passou para outro dia só volta por desfazer; o de hoje, por "Voltar para o plano"', () => {
    const inicial = abrirODia(comecar(BASE), em(AMANHA));
    const { id } = treinoEm(inicial, HOJE);
    const { data: para } = opcoesDeDia(inicial, id, em(AMANHA)).find((o) => o.recusa === null)!;
    const refeito = mudar(inicial, { tipo: 'mover', treinoId: id, para }, AMANHA);
    expect(desmarcar(refeito, id, em(AMANHA))).toEqual({ ok: false, erro: 'treinoNaoMuda' });
    expect(achar(valor(desfazer(refeito, em(AMANHA))), id)!.situacao).toBe('previsto');

    const deHoje = comecar(BASE);
    const tirado = mudar(deHoje, { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    expect(desmarcar(tirado, id, em(HOJE))).toEqual({ ok: false, erro: 'treinoNaoMuda' });
    expect(desmarcar(deHoje, id, em(HOJE))).toEqual({ ok: false, erro: 'treinoNaoMuda' });
    expect(desmarcar(deHoje, 'outro', em(HOJE))).toEqual({ ok: false, erro: 'treinoNaoExiste' });
  });

  it('tirado antes e já passado: volta, e a mudança fica como desfeita', () => {
    const { id } = treinoEm(comecar(BASE), HOJE);
    const tirado = mudar(comecar(BASE), { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    const estado = desmarcado(abrirODia(tirado, em(AMANHA)), id, AMANHA);
    expect(achar(estado, id)!.situacao).toBe('previsto');
    expect(estado.mudancas[0]!.desfeitaEm).toBe(em(AMANHA).agora);
    expect(estado.retorno).toBeNull();
    expect(recusaDeDesfazer(estado, AMANHA)).toBe('semMudanca');
  });
});

describe('grupos (RN-83)', () => {
  const inicial = comecar(COM_FORCA);
  const { id } = treinoEm(inicial, HOJE, 'superiores');
  const pronto = feito(inicial, id);

  it('CA-86: registra, reabre, troca e tira, e nada do plano muda', () => {
    const estado = registrar(pronto, id, { grupos: ['posterior', 'costas', 'costas'] });
    expect(registroDoTreino(estado, id)).toEqual({
      comentario: null,
      grupos: ['costas', 'posterior'],
    });
    const { registros, revisao } = pronto;
    expect({ ...estado, registros, revisao }).toEqual(pronto);
    expect(estado.plano).toBe(pronto.plano);
    const reaberto = valor(lerEstado(JSON.stringify(estado)));
    expect(reaberto).toEqual(estado);
    expect(registroDoTreino(registrar(reaberto, id, { grupos: ['peito'] }), id).grupos).toEqual([
      'peito',
    ]);
    expect(registrar(reaberto, id, { grupos: [] }).registros).toEqual([]);
    expect(GRUPOS).toHaveLength(10);
  });

  it('CA-87: só em musculação feita', () => {
    const grupos = ['costas'] as const;
    const recusa = { ok: false, erro: 'semGrupos' };
    expect(salvarRegistro(inicial, id, { grupos }, em(HOJE))).toEqual(recusa);
    expect(oQueRegistrar(inicial, id, HOJE)).toEqual({ comentario: false, grupos: false });
    const tirado = mudar(inicial, { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    expect(salvarRegistro(tirado, id, { grupos }, em(HOJE))).toEqual(recusa);
    expect(oQueRegistrar(tirado, id, HOJE)).toEqual({ comentario: true, grupos: false });

    const comNatacao = comecar({ ...BASE, atividades: { natacao: 7 } });
    const natacao = treinoEm(comNatacao, HOJE, 'natacao').id;
    const nadou = feito(comNatacao, natacao);
    expect(salvarRegistro(nadou, natacao, { grupos }, em(HOJE))).toEqual(recusa);
    expect(oQueRegistrar(nadou, natacao, HOJE)).toEqual({ comentario: true, grupos: false });
    expect(oQueRegistrar(pronto, id, HOJE)).toEqual({ comentario: true, grupos: true });
    expect(oQueRegistrar(pronto, 'outro', HOJE)).toEqual({ comentario: false, grupos: false });
  });
});

describe('comentário (RN-84)', () => {
  const inicial = comecar(COM_FORCA);
  const { id } = treinoEm(inicial, HOJE, 'leve');
  const pronto = feito(inicial, id);

  it('CA-88: feito ou não feito, de hoje ou de um plano anterior', () => {
    expect(comentario(comentar(pronto, id), id)).toBe(TEXTO);
    const tirado = mudar(inicial, { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    expect(comentario(comentar(tirado, id), id)).toBe(TEXTO);

    const hoje = '2027-01-20';
    const vivido = viver(inicial, HOJE, hoje);
    const estado = mudar(vivido, planoNovo(vivido, { idade: 40 }, hoje), hoje);
    const comTexto = comentar(estado, id, hoje);
    expect(comTexto.plano).toBe(estado.plano);
    expect(comTexto.anteriores).toBe(estado.anteriores);
    const editado = comentar(comTexto, id, hoje, 'Outro\nem duas linhas');
    expect(comentario(editado, id)).toBe('Outro\nem duas linhas');
    expect(editado.registros).toHaveLength(1);
    const apagado = registrar(editado, id, { comentario: null }, hoje);
    expect(JSON.stringify(apagado)).not.toContain('duas linhas');
    expect(apagado.registros).toEqual([]);
  });

  it('CA-89: acima de 500 não salva nem corta; só espaços não é comentário', () => {
    const salvar = (texto: string) => salvarRegistro(pronto, id, { comentario: texto }, em(HOJE));
    expect(comentario(valor(salvar('á'.repeat(500))), id)).toHaveLength(500);
    expect(salvar('á'.repeat(501))).toEqual({ ok: false, erro: 'comentarioLongo' });
    expect(salvar(' \n\t ')).toEqual({ ok: false, erro: 'comentarioVazio' });
    // Emoji vale um, e o que sobra nas pontas não conta nem fica.
    expect(tamanhoDoComentario(`  ${'💪'.repeat(500)}\r\n`)).toBe(500);
    expect(comentario(valor(salvar(`  ${'💪'.repeat(500)}\r\n`)), id)).toBe('💪'.repeat(500));
    expect(comentario(valor(salvar('a\r\nb\rc')), id)).toBe('a\nb\nc');
  });

  it('sem resposta e futuro, não; e um erro não salva a outra metade', () => {
    const recusa = { ok: false, erro: 'semResposta' };
    const novo = { comentario: TEXTO };
    expect(salvarRegistro(inicial, id, novo, em(HOJE))).toEqual(recusa);
    const passou = abrirODia(inicial, em(AMANHA));
    expect(salvarRegistro(passou, id, novo, em(AMANHA))).toEqual(recusa);
    const futuro = treinosDoDia(inicial, AMANHA)[0]!.id;
    const tirado = mudar(inicial, { tipo: 'tirar', treinoId: futuro, encaixar: false }, HOJE);
    expect(salvarRegistro(tirado, futuro, novo, em(HOJE))).toEqual(recusa);
    // Quando o dia chega, comenta.
    const noDia = abrirODia(tirado, em(AMANHA));
    expect(comentario(comentar(noDia, futuro, AMANHA), futuro)).toBe(TEXTO);
    expect(salvarRegistro(pronto, 'outro', novo, em(HOJE))).toEqual({
      ok: false,
      erro: 'treinoNaoExiste',
    });
    const superiores = treinoEm(pronto, HOJE, 'superiores').id;
    const comForca = feito(pronto, superiores);
    expect(
      salvarRegistro(comForca, superiores, { grupos: ['peito'], comentario: ' ' }, em(HOJE)),
    ).toEqual({ ok: false, erro: 'comentarioVazio' });
  });

  it('salvar igual devolve o mesmo estado, e campo ausente fica como está', () => {
    const superiores = treinoEm(pronto, HOJE, 'superiores').id;
    const cheio = registrar(feito(pronto, superiores), superiores, {
      comentario: TEXTO,
      grupos: ['peito'],
    });
    expect(comentar(cheio, superiores)).toBe(cheio);
    expect(registrar(cheio, superiores, {})).toBe(cheio);
    const soTexto = registrar(cheio, superiores, { grupos: [] });
    expect(registroDoTreino(soTexto, superiores)).toEqual({ comentario: TEXTO, grupos: [] });
    const soGrupos = registrar(cheio, superiores, { comentario: null });
    expect(registroDoTreino(soGrupos, superiores)).toEqual({ comentario: null, grupos: ['peito'] });
    expect(registroDoTreino(cheio, 'outro')).toEqual({ comentario: null, grupos: [] });
  });
});

describe('o que acontece com o registro (RN-85)', () => {
  it('CA-90: desmarcar guarda o comentário à vista e esconde os grupos, que voltam', () => {
    const inicial = comecar(COM_FORCA);
    const { id } = treinoEm(inicial, HOJE, 'superiores');
    const cheio = registrar(feito(inicial, id), id, { comentario: TEXTO, grupos: ['ombros'] });
    const sem = desmarcado(cheio, id);
    expect(registroDoTreino(sem, id)).toEqual({ comentario: TEXTO, grupos: [] });
    expect(oQueRegistrar(sem, id, HOJE)).toEqual({ comentario: true, grupos: false });
    const editado = comentar(sem, id, HOJE, 'Editado');
    expect(registroDoTreino(feito(editado, id), id)).toEqual({
      comentario: 'Editado',
      grupos: ['ombros'],
    });
    expect(comentario(registrar(sem, id, { comentario: null }), id)).toBeNull();
  });

  it('trocar feito por não feito, e tirar e voltar, mantêm o comentário', () => {
    const estado = comentar(viver(comecar(BASE), HOJE, AMANHA), 'p1-1-1', AMANHA);
    const naoFiz = valor(marcarNaoFeito(estado, 'p1-1-1', em(AMANHA)));
    expect(comentario(naoFiz, 'p1-1-1')).toBe(TEXTO);
    const { id, estado: deHoje } = corridaDesmarcada();
    const tirado = mudar(deHoje, { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    expect(comentario(tirado, id)).toBe(TEXTO);
    expect(comentario(valor(voltarParaOPlano(tirado, id, em(HOJE))), id)).toBe(TEXTO);
  });

  it('mover leva junto, e o pendente refeito em outro dia começa sem', () => {
    const { id, estado } = corridaDesmarcada();
    const { data: para } = opcoesDeDia(estado, id, em(HOJE)).find((o) => o.recusa === null)!;
    const movido = mudar(estado, { tipo: 'mover', treinoId: id, para }, HOJE);
    expect(achar(movido, id)!.data).toBe(para);
    expect(comentario(movido, id)).toBe(TEXTO);

    const depois = abrirODia(estado, em(AMANHA));
    const livre = opcoesDeDia(depois, id, em(AMANHA)).find((o) => o.recusa === null)!;
    const refeito = mudar(depois, { tipo: 'mover', treinoId: id, para: livre.data }, AMANHA);
    expect(achar(refeito, id)).toMatchObject({ data: HOJE, situacao: 'naoFeito' });
    expect(comentario(refeito, id)).toBe(TEXTO);
    expect(achar(refeito, `${id}r`)!.data).toBe(livre.data);
    expect(comentario(refeito, `${id}r`)).toBeNull();
  });

  it('CA-91: desmarcado com comentário conta como marcado: o plano novo começa amanhã', () => {
    const { id, estado } = corridaDesmarcada();
    expect(inicioDoPlanoNovo(comecar(COM_FORCA), HOJE)).toBe(HOJE);
    expect(inicioDoPlanoNovo(estado, HOJE)).toBe(AMANHA);
    const novo = mudar(estado, planoNovo(estado, { idade: 40 }, HOJE), HOJE);
    expect(novo.plano!.respostas.inicio).toBe(AMANHA);
    expect(achar(novo, id)).toMatchObject({ data: HOJE, situacao: 'previsto' });
    expect(comentario(novo, id)).toBe(TEXTO);
    expect(comentario(valor(desfazer(novo, em(HOJE))), id)).toBe(TEXTO);
  });

  it('o comentado que foi para depois fica no dia de hoje, como não feito, e dá para desfazer', () => {
    const { id, estado } = corridaDesmarcada({ ...BASE, corridasPorSemana: 3 });
    const { data: para } = opcoesDeDia(estado, id, em(HOJE)).find((o) => o.acao === 'livre')!;
    const movido = mudar(estado, { tipo: 'mover', treinoId: id, para }, HOJE);
    const pedidos: Pedido[] = [
      planoNovo(movido, { idade: 40 }, HOJE),
      { tipo: 'mudarData', data: somarDias(HOJE, 5) },
    ];
    for (const pedido of pedidos) {
      const depois = mudar(movido, pedido, HOJE);
      expect(achar(depois, id)).toMatchObject({ data: HOJE, situacao: 'naoFeito' });
      expect(comentario(depois, id)).toBe(TEXTO);
      expect(recusaDeDesfazer(depois, HOJE)).toBeNull();
      expect(valor(desfazer(depois, em(HOJE))).plano).toEqual(movido.plano);
    }
    // Marcado depois da mudança, aí sim ela não se desfaz mais.
    const novo = mudar(movido, pedidos[0]!, HOJE);
    expect(recusaDeDesfazer(feito(novo, id), HOJE)).toBe('treinoAfetadoMarcado');
  });

  it('objetivo trazido para perto não tira o treino de hoje com comentário', () => {
    const { id, estado } = corridaDesmarcada();
    const perto = mudar(estado, { tipo: 'mudarData', data: somarDias(HOJE, 4) }, HOJE);
    expect(achar(perto, id)).toEqual(achar(estado, id));
    const tirado = mudar(estado, { tipo: 'tirar', treinoId: id, encaixar: false }, HOJE);
    const comTirado = mudar(tirado, { tipo: 'mudarData', data: somarDias(HOJE, 4) }, HOJE);
    expect(achar(comTirado, id)).toMatchObject({ data: HOJE, situacao: 'naoFeito' });
  });

  it('adiar o objetivo de hoje, desmarcado e com comentário, deixa uma leve no lugar', () => {
    const objetivo = PLANO_B.dataDoObjetivo!;
    const vivido = viver(comecar(PLANO_B), HOJE, objetivo);
    const { id } = treinoEm(vivido, objetivo, 'objetivo');
    const estado = desmarcado(comentar(feito(vivido, id, objetivo), id, objetivo), id, objetivo);
    for (const dias of [3, 30]) {
      const pedido: Pedido = { tipo: 'mudarData', data: somarDias(objetivo, dias) };
      const adiado = mudar(estado, pedido, objetivo);
      expect(achar(adiado, id)).toMatchObject({ data: objetivo, tipo: 'leve' });
      expect(comentario(adiado, id)).toBe(TEXTO);
    }
  });

  it('nenhum treino entra no lugar de uma corrida com comentário', () => {
    const inicial = comecar({ ...BASE, corridasPorSemana: 7 });
    const { id } = treinoEm(inicial, AMANHA);
    const noDia = abrirODia(inicial, em(AMANHA));
    const estado = desmarcado(comentar(feito(noDia, id, AMANHA), id, AMANHA), id, AMANHA);
    const pendente = treinoEm(estado, HOJE).id;
    const recusaDe = (qual: Estado) =>
      opcoesDeDia(qual, pendente, em(AMANHA)).find(({ data }) => data === AMANHA)!.recusa;
    expect(treinoEm(estado, AMANHA).tipo).toBe('leve');
    expect(recusaDe(noDia)).toBeNull();
    expect(recusaDe(estado)).toBe('corridaComentada');
    const tirar: Pedido = { tipo: 'tirar', treinoId: 'p1-1-4', encaixar: true };
    const previa = prever(estado, tirar, em(AMANHA));
    if (previa.ok) expect(previa.valor.descricao).not.toMatchObject({ noLugarDe: { id } });
  });

  it('CA-92: desfazer fica com o de agora: o apagado não volta e o novo continua', () => {
    const { id, estado } = corridaDesmarcada();
    const outro = treinoEm(estado, HOJE, 'superiores').id;
    const novo = mudar(estado, planoNovo(estado, { idade: 40 }, HOJE), HOJE);
    const mexido = comentar(
      feito(registrar(novo, id, { comentario: null }), outro),
      outro,
      HOJE,
      'Depois',
    );
    expect(JSON.stringify(mexido)).not.toContain(TEXTO);
    const voltou = valor(desfazer(mexido, em(HOJE)));
    expect(comentario(voltou, id)).toBeNull();
    expect(comentario(voltou, outro)).toBe('Depois');
    expect(JSON.stringify(voltou)).not.toContain(TEXTO);
  });

  it('desfazer não apaga o comentário de um treino que só existe no plano novo', () => {
    const inicial = comecar(COM_FORCA);
    const novo = mudar(inicial, planoNovo(inicial, { idade: 40 }, HOJE), HOJE);
    const { id } = treinoEm(novo, HOJE, 'leve');
    const estado = desmarcado(comentar(feito(novo, id), id), id);
    expect(recusaDeDesfazer(estado, HOJE)).toBe('treinoAfetadoComentado');
    expect(desfazer(estado, em(HOJE))).toEqual({ ok: false, erro: 'treinoAfetadoComentado' });
    // Sem o comentário, volta a dar.
    expect(recusaDeDesfazer(registrar(estado, id, { comentario: null }), HOJE)).toBeNull();
  });

  it('grupos de um plano desfeito não aparecem no próximo, que repete os ids', () => {
    const inicial = comecar(COM_FORCA);
    const novo = mudar(inicial, planoNovo(inicial, { idade: 40 }, HOJE), HOJE);
    const { id } = treinoEm(novo, HOJE, 'superiores');
    const estado = desmarcado(registrar(feito(novo, id), id, { grupos: ['peito'] }), id);
    const voltou = valor(desfazer(estado, em(HOJE)));
    expect(voltou.registros).toEqual([]);
    const outro = mudar(voltou, planoNovo(voltou, { idade: 41 }, HOJE), HOJE);
    expect(treinoEm(outro, HOJE, 'superiores').id).toBe(id);
    expect(registroDoTreino(feito(outro, id), id).grupos).toEqual([]);
  });

  it('o plano depois do concluído mantém tudo, e "Apagar tudo" recomeça vazio', () => {
    const fim = '2027-03-15';
    const vivido = comentar(viver(comecar(PLANO_B), HOJE, fim), 'p1-1-1', fim);
    const respostas = completas({ ...BASE, inicio: fim }, fim);
    const novo = abrirODia(iniciarPlano(vivido, planoDe(respostas)), em(fim));
    expect(comentario(novo, 'p1-1-1')).toBe(TEXTO);
    expect(estadoInicial().registros).toEqual([]);
  });
});

it('RN-86: o texto não vai para o registro de mudanças, a prévia nem o arquivo do relógio', () => {
  const { id, estado } = corridaDesmarcada();
  const pedido = planoNovo(estado, { idade: 40 }, HOJE);
  expect(JSON.stringify(valor(prever(estado, pedido, em(HOJE))))).not.toContain(TEXTO);
  expect(JSON.stringify(mudar(estado, pedido, HOJE).mudancas)).not.toContain(TEXTO);
  const uuid = '11111111-1111-4111-8111-111111111111';
  const arquivo = valor(exportarTreino(estado, id, em(HOJE), uuid));
  expect(Buffer.from(arquivo.bytes).toString('utf8')).not.toContain('Perna');
  expect(arquivo.nome + arquivo.nomeDoArquivo).not.toContain('Perna');
});
