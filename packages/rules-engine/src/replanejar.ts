// Replanejar em dois tempos (RN-42 a RN-46, ADR 0245): `prever` mostra o antes e o depois, e
// `aplicar` refaz a mesma conta e guarda. Nada muda no meio.
import { semRegistroSolto } from './comentarios';
import { diasDe, diasEntre, domingoDe, maiorData, segundaDe, somarDias } from './datas';
import { efeitoNoPlano } from './edicao';
import { abrirODia, comMedidaDeHoje, comMudanca } from './estado';
import { medidaDoPlano } from './plano';
import { pontoDeRetorno } from './retorno';
import { nao, type Resposta, sim, type Simulacao } from './simulacao';
import { conferir, diferencaDe, riscosNovos, simular } from './simular';
import { iguais, indiceDaSemana, treinosDoPlano } from './treinos';
import type {
  Contexto,
  DataISO,
  EfeitoNoPlano,
  Estado,
  Mudanca,
  Pedido,
  Plano,
  Previa,
  Risco,
} from './tipos';

function temRisco(riscos: readonly Risco[]): boolean {
  return riscos.some(({ codigo }) => codigo === 'RK-7');
}

/** Outro dia da mesma semana, sem risco e sem mexer em mais nada; o mais perto do escolhido. */
function diaMelhor(estado: Estado, treinoId: string, para: DataISO, hoje: DataISO): DataISO | null {
  const perto = diasDe(segundaDe(para), domingoDe(para))
    .filter((dia) => dia !== para)
    .sort((a, b) => Math.abs(diasEntre(a, para)) - Math.abs(diasEntre(b, para)));
  return (
    perto.find((dia) => {
      const outra = simular(estado, { tipo: 'mover', treinoId, para: dia }, hoje);
      return (
        outra.ok &&
        outra.valor.ajustes.length === 0 &&
        !temRisco(riscosNovos(estado, outra.valor, hoje))
      );
    }) ?? null
  );
}

/** O antes e o depois de um pedido (RN-42.2). Não muda o estado. */
export function prever(estado: Estado, pedido: Pedido, { hoje }: Contexto): Resposta<Previa> {
  const simulada = simular(estado, pedido, hoje);
  const conferida = simulada.ok ? conferir(estado, simulada.valor, hoje) : simulada;
  if (!conferida.ok) return conferida;
  const simulacao = conferida.valor;
  const { dias, treinos } = diferencaDe(estado, simulacao);
  const riscos = riscosNovos(estado, simulacao, hoje);
  const proprios =
    pedido.tipo === 'mover' || pedido.tipo === 'tirar'
      ? new Set([pedido.treinoId, ...idsDoMovido(simulacao, pedido.treinoId)])
      : null;
  return sim({
    pedido,
    hoje,
    revisao: estado.revisao,
    descricao: simulacao.descricao,
    ajustes: simulacao.ajustes,
    dias,
    plano: medidas(estado.plano!, simulacao),
    efeito: efeitoDaSimulacao(estado, simulacao, hoje),
    riscos,
    diaMelhor:
      pedido.tipo === 'mover' && temRisco(riscos)
        ? diaMelhor(estado, pedido.treinoId, pedido.para, hoje)
        : null,
    soOProprioTreino: proprios !== null && treinos.every((id) => proprios.has(id)),
  });
}

function efeitoDaSimulacao(
  estado: Estado,
  { plano, descricao: { tipo } }: Simulacao,
  hoje: DataISO,
): EfeitoNoPlano | null {
  if (tipo !== 'planoNovo') {
    const continua = tipo === 'mudarData' || tipo === 'mudarRitmo';
    return continua ? efeitoNoPlano(estado, plano.respostas, 'continua', hoje) : null;
  }
  const etapa = plano.semanas[0]!.etapa;
  const primeiro = plano.semanas.find(({ longaoKm }) => longaoKm !== null);
  return efeitoNoPlano(estado, plano.respostas, 'recomeca', hoje, {
    longaoKm: etapa === null ? (primeiro?.longaoKm ?? null) : null,
    etapa,
  });
}

/** O pendente refeito tem outro id no dia novo. */
function idsDoMovido({ plano }: Simulacao, treinoId: string): string[] {
  return treinosDoPlano(plano)
    .map(({ id }) => id)
    .filter((id) => id.startsWith(treinoId) && /^r+$/.test(id.slice(treinoId.length)));
}

/** Num plano novo, os dois lados contam do começo dele: a mesma data dá o mesmo número (P-99). */
function medidas(antes: Plano, { plano, descricao }: Simulacao): Mudanca['plano'] {
  if (descricao.tipo === 'mudarData' || descricao.tipo === 'mudarRitmo') {
    return { antes: medidaDoPlano(antes), depois: medidaDoPlano(plano) };
  }
  return descricao.tipo === 'planoNovo'
    ? {
        antes: medidaDoPlano(antes, plano.respostas.inicio),
        depois: medidaDoPlano(plano),
      }
    : null;
}

/**
 * Guarda a mudança mostrada na prévia. Se o dia virou ou o plano mudou desde então, recusa: a tela
 * prevê de novo e mostra outra vez.
 */
export function aplicar(estado: Estado, previa: Previa, contexto: Contexto): Resposta<Estado> {
  const { hoje, agora } = contexto;
  if (previa.hoje !== hoje || previa.revisao !== estado.revisao) return nao('previaVencida');
  const simulada = simular(estado, previa.pedido, hoje);
  const conferida = simulada.ok ? conferir(estado, simulada.valor, hoje) : simulada;
  if (!conferida.ok) return conferida;
  const { plano, descricao, ajustes, naoFeito, arquivado } = conferida.valor;

  const { dias, datas, treinos } = diferencaDe(estado, conferida.valor);
  const id = `m${estado.revisao + 1}`;
  const ehPlanoNovo = descricao.tipo === 'planoNovo';
  const primeiroMexido = datas.find((data) => data >= hoje);
  const mudanca: Mudanca = {
    id,
    quando: agora,
    data: hoje,
    automatica: false,
    descricao,
    ajustes,
    dias,
    plano: medidas(estado.plano!, conferida.valor),
    primeiroDia: ehPlanoNovo
      ? plano.respostas.inicio
      : (primeiroMexido ?? maiorData(hoje, primeiraSemanaMexida(estado.plano!, plano))),
    treinos: treinos.filter((treinoId) => treinoId !== naoFeito),
    naoFeito,
    desfeitaEm: null,
  };
  const novo = comMudanca(estado, {
    plano,
    anteriores: arquivado ? [...estado.anteriores, arquivado] : estado.anteriores,
    mudancas: [mudanca, ...estado.mudancas],
    retorno: pontoDeRetorno(
      id,
      estado,
      ehPlanoNovo ? (arquivado ?? null) : plano,
      // Os treinos que uma semana ganhar depois já saem com o pace novo: desfazer precisa dela como era.
      descricao.tipo === 'mudarRitmo' ? indiceDaSemana(plano, hoje) : undefined,
    ),
    emCurso: ehPlanoNovo ? null : estado.emCurso,
  });
  const limpo = semRegistroSolto(novo);
  return sim(ehPlanoNovo ? abrirODia(limpo, contexto) : comMedidaDeHoje(limpo, hoje));
}

/**
 * Mudança que só alcança semanas sem detalhe: vale desfazer até a primeira delas começar. Com só o
 * tempo recente mudado (corrida e caminhada), até a véspera da primeira que ainda vai ter treinos.
 */
function primeiraSemanaMexida(antes: Plano, depois: Plano): DataISO {
  const i = antes.semanas.findIndex((semana, n) => !iguais(semana, depois.semanas[n]));
  if (i < 0 && antes.semanas.length === depois.semanas.length) {
    const semDetalhe = depois.semanas.find(({ treinos }) => treinos === null);
    return somarDias(semDetalhe?.inicio ?? depois.semanas.at(-1)!.fim, -1);
  }
  const semana =
    i < 0 ? depois.semanas[antes.semanas.length] : (depois.semanas[i] ?? antes.semanas[i]);
  return semana!.inicio;
}
