// O que o Plano mostra: objetivo, esta semana, a que vem, o plano inteiro e a última mudança
// (2-ux.md, "Plano").
import {
  detalharSemana,
  diasComTreinos,
  diasDe,
  diasEntre,
  domingoDe,
  fasesDoPlano,
  momentoDoPlano,
  riscosEmVigor,
  rotuloDaSemana,
  segundaDe,
  semanaDoDia,
  semanasAnteriores,
  somarDias,
  treinosDoDia,
  volumeDaSemana,
  type Contexto,
  type DataISO,
  type Estado,
  type Plano,
  type Semana,
  type Treino,
} from '@app-corrida/rules-engine';

import type { Atividade, SituacaoComMarca } from '../../componentes/tipos';
import * as textos from '../../textos';
import { contaDaSemanaDoDia } from './consultas';
import { atividadeDoTreino, marcaDoTreino } from './desenho';
import { montarMudancas } from './mudancas';

export interface LinhaDoDia {
  readonly chave: string;
  /** Nulo no segundo treino do mesmo dia: a coluna fica vazia. */
  readonly dia: { readonly nome: string; readonly numero: number } | null;
  /** "Intervalado" ou "Descanso". */
  readonly nome: string;
  /** À direita, e não no nome: "7 km" (ADR 0252). Nula em outra atividade e no descanso. */
  readonly medida: textos.MedidaDoTreino | null;
  /** O ícone, no lugar da medida. Nula em corrida e no descanso. */
  readonly atividade: Atividade | null;
  /** "Feito", "Não feito", "Sem resposta", "Hoje", "Veio de quarta". */
  readonly apoio: string | null;
  readonly marca: SituacaoComMarca | undefined;
  readonly hoje: boolean;
  /** Nulo no descanso, que não abre nada. */
  readonly treinoId: string | null;
  readonly rotuloDeAcessibilidade: string;
}

export interface SemanaDaLista {
  /** O número, neste plano; nos anteriores, com o plano junto, porque os números se repetem. */
  readonly chave: string;
  readonly titulo: string;
  readonly apoio: string;
  readonly atual: boolean;
  /** Só a que passou, com detalhe, abre no lugar. */
  readonly dias: readonly LinhaDoDia[] | null;
  /** Passou inteira com o app fechado: não tem treinos, e a nota diz por quê. */
  readonly naoAbre: boolean;
}

export interface SemanasDeUmPlano {
  readonly chave: string;
  /** "Este plano" ou "Completar 10 km". Nulos se só há um plano. */
  readonly titulo: string | null;
  /** "4 a 24 jan. 69 de 72 km feitos". */
  readonly apoio: string | null;
  readonly semanas: readonly SemanaDaLista[];
}

export interface GrupoDeSemanas {
  readonly chave: string;
  /** Nulos sem objetivo definido, que não tem fases. */
  readonly titulo: string | null;
  readonly apoio: string | null;
  readonly semanas: readonly SemanaDaLista[];
}

export interface TelaPlano {
  readonly objetivo: {
    readonly medida: textos.MedidaDoTreino | null;
    /** "Correr com regularidade", no lugar da medida. */
    readonly titulo: string | null;
    /** "Domingo, 14 mar 2027. Faltam 82 dias." */
    readonly data: string;
    readonly meta: string | null;
    readonly riscos: string | null;
  };
  readonly botao: 'Mudar o plano' | 'Montar um plano novo';
  readonly concluido: boolean;
  readonly estaSemana: {
    readonly progresso: string;
    readonly apoio: string;
    readonly dias: readonly LinhaDoDia[];
  } | null;
  readonly semanaQueVem: { readonly apoio: string; readonly dias: readonly LinhaDoDia[] } | null;
  readonly grafico: {
    readonly previsto: readonly number[];
    readonly feito: readonly number[];
    readonly atual: number | null;
  };
  /**
   * Recolhidas, de todos os planos, da mais nova à mais antiga (RN-53). No plano concluído, as
   * semanas dele já vêm abertas em `grupos`, e aqui ficam só as dos planos de antes.
   */
  readonly anteriores: {
    readonly titulo: string;
    readonly apoio: string;
    readonly planos: readonly SemanasDeUmPlano[];
    readonly nota: string | null;
  } | null;
  readonly grupos: readonly GrupoDeSemanas[];
  /** No fim da lista. */
  readonly notas: readonly string[];
  /** A última mudança e quando, ou "Nenhuma mudança até agora." */
  readonly mudancas: { readonly texto: string; readonly apoio: string | null };
}

// --- Dias ----------------------------------------------------------------------------------------

function apoioDaLinha(treino: Treino, hoje: DataISO): string | null {
  const marca = marcaDoTreino(treino, hoje);
  if (marca) return textos.NOME_DA_SITUACAO[marca === 'semResposta' ? 'pendente' : treino.situacao];
  const partes = [
    treino.data === hoje && 'Hoje',
    textos.notaDeOnde(treino, hoje)?.replace(/\.$/, ''),
  ].filter((parte) => typeof parte === 'string');
  return partes.length > 0
    ? partes.map((parte, i) => (i === 0 ? parte : textos.minuscula(parte))).join(', ')
    : null;
}

function linhasDoDia(data: DataISO, treinos: readonly Treino[], hoje: DataISO): LinhaDoDia[] {
  const dia = { nome: textos.maiuscula(textos.diaCurto(data)), numero: textos.numeroDoDia(data) };
  const diaFalado = textos.falar(textos.maiuscula(textos.dataCompleta(data, hoje)));
  const comum = { hoje: data === hoje };
  if (treinos.length === 0) {
    return [
      {
        ...comum,
        chave: data,
        dia,
        nome: 'Descanso',
        medida: null,
        atividade: null,
        apoio: comum.hoje ? 'Hoje' : null,
        marca: undefined,
        treinoId: null,
        rotuloDeAcessibilidade: `${diaFalado}, descanso${comum.hoje ? ', hoje' : ''}`,
      },
    ];
  }
  return treinos.map((treino, i) => {
    const apoio = apoioDaLinha(treino, hoje);
    return {
      ...comum,
      chave: `${data}-${treino.id}`,
      dia: i === 0 ? dia : null,
      nome: textos.NOME_DO_TIPO[treino.tipo],
      medida: textos.medidaDoTreino(treino),
      atividade: atividadeDoTreino(treino),
      apoio,
      marca: marcaDoTreino(treino, hoje),
      treinoId: treino.id,
      rotuloDeAcessibilidade: [
        diaFalado,
        textos.treinoFalado(treino),
        apoio?.toLocaleLowerCase('pt-BR'),
      ]
        .filter(Boolean)
        .join(', '),
    };
  });
}

/** A folha de um dia da faixa com dois treinos: o dia no título e uma linha por treino. */
export function montarDia(
  estado: Estado,
  { hoje }: Contexto,
  data: DataISO,
): { readonly titulo: string; readonly linhas: readonly LinhaDoDia[] } {
  const linhas = linhasDoDia(data, treinosDoDia(estado, data), hoje);
  return {
    titulo: textos.maiuscula(textos.dataCompleta(data, hoje)),
    linhas: linhas.map((linha) => ({ ...linha, dia: null })),
  };
}

/** Os dias de uma semana, de segunda ao fim. Antes do início, só os que têm treino. */
function diasDaSemana(estado: Estado, semana: Semana, hoje: DataISO): LinhaDoDia[] {
  return diasComTreinos(estado, segundaDe(semana.inicio), semana.fim)
    .filter(({ data, treinos }) => data >= semana.inicio || treinos.length > 0)
    .flatMap(({ data, treinos }) => linhasDoDia(data, treinos, hoje));
}

// --- Semanas -------------------------------------------------------------------------------------

const contaDe = (semana: Semana): textos.ContaDaSemana => ({
  ...volumeDaSemana(semana),
  porTempo: semana.etapa !== null,
});

function lugarDa(semana: Semana, hoje: DataISO): textos.LugarDaSemana {
  if (domingoDe(semana.inicio) < hoje) return 'passada';
  return segundaDe(semana.inicio) <= hoje ? 'atual' : 'futura';
}

/** Os dias de uma semana que passou, só com os treinos do plano dela. */
function diasDaPassada({ inicio, fim, treinos }: Semana, hoje: DataISO): LinhaDoDia[] | null {
  return (
    treinos &&
    diasDe(inicio, fim).flatMap((data) =>
      linhasDoDia(
        data,
        treinos.filter((treino) => treino.data === data),
        hoje,
      ),
    )
  );
}

function semanaPassada(semana: Semana, hoje: DataISO, chave: string): SemanaDaLista {
  const dias = diasDaPassada(semana, hoje);
  return {
    chave,
    titulo: textos.tituloDaSemana(semana, 'passada'),
    apoio: textos.progressoDaSemana(contaDe(semana)),
    atual: false,
    dias,
    naoAbre: dias === null,
  };
}

function semanaDaLista(
  plano: Plano,
  semana: Semana,
  hoje: DataISO,
  concluido: boolean,
): SemanaDaLista {
  const chave = String(semana.numero);
  const lugar = concluido ? 'passada' : lugarDa(semana, hoje);
  if (lugar === 'passada') return semanaPassada(semana, hoje, chave);
  return {
    chave,
    titulo: textos.tituloDaSemana(semana, lugar),
    apoio: textos.previstoDaSemana(semana, contaDe(semana), treinosPorTempo(plano, semana)),
    atual: lugar === 'atual',
    dias: null,
    naoAbre: false,
  };
}

/**
 * A duração dos treinos da semana de corrida e caminhada, com o objetivo à parte; nulo na corrida
 * contínua. Semana ainda sem dias é detalhada só para saber isso: quem conhece as etapas é o motor.
 */
function treinosPorTempo(
  { semanas, respostas, id }: Plano,
  semana: Semana,
): textos.TreinosPorTempo | null {
  if (semana.etapa === null) return null;
  const { treinos } = semana.treinos ? semana : detalharSemana(semana, semanas, respostas, id);
  const porTempo = treinos?.find(({ tipo }) => tipo === 'corridaECaminhada');
  return {
    minutos: porTempo?.duracaoMin ?? null,
    objetivoKm: treinos?.find(({ tipo }) => tipo === 'objetivo')?.distanciaKm ?? null,
  };
}

const SEMANAS_SEM_OBJETIVO = 4;

function gruposDe(estado: Estado, hoje: DataISO, concluido: boolean): GrupoDeSemanas[] {
  const plano = estado.plano!;
  const mostrar = (semanas: readonly Semana[]) =>
    semanas.map((semana) => semanaDaLista(plano, semana, hoje, concluido));
  const visiveis = plano.semanas.filter(
    (semana) => concluido || lugarDa(semana, hoje) !== 'passada',
  );
  const fases = fasesDoPlano(plano);
  if (fases.length === 0) {
    const semanas = mostrar(visiveis.slice(0, SEMANAS_SEM_OBJETIVO));
    return [{ chave: 'semanas', titulo: null, apoio: null, semanas }];
  }
  return fases.flatMap(({ fase, de, ate }) => {
    const daFase = visiveis.filter(({ numero }) => numero >= de && numero <= ate);
    const comRecuperacao = plano.semanas.some(
      ({ numero, tipo }) => numero === de && tipo === 'recuperacao',
    );
    const titulos = textos.tituloDaFase(fase, de, ate, comRecuperacao);
    return daFase.length > 0
      ? [{ chave: `${fase}-${de}`, ...titulos, semanas: mostrar(daFase) }]
      : [];
  });
}

function somarContas(semanas: readonly Semana[]): textos.ContaDaSemana {
  const contas = semanas.map(contaDe);
  const somar = (campo: keyof ReturnType<typeof volumeDaSemana>) =>
    contas.reduce((soma, conta) => soma + conta[campo], 0);
  return {
    previstoKm: somar('previstoKm'),
    feitoKm: somar('feitoKm'),
    corridas: somar('corridas'),
    corridasFeitas: somar('corridasFeitas'),
    porTempo: contas.some(({ porTempo }) => porTempo),
  };
}

/** O que passou, em todos os planos: trocar de plano não esconde o que a pessoa fez (P-73). */
function anterioresDe(estado: Estado, hoje: DataISO, concluido: boolean): TelaPlano['anteriores'] {
  const doMotor = semanasAnteriores(estado, hoje).filter(({ atual }) => !(concluido && atual));
  const [maisNovo] = doMotor;
  if (!maisNovo) return null;
  const todas = doMotor.flatMap(({ semanas }) => semanas);
  const soEste = doMotor.length === 1 && maisNovo.atual;
  const planos = doMotor.map(({ plano, atual, inicio, fim, semanas }): SemanasDeUmPlano => {
    const progresso = textos.progressoDaSemana(somarContas(semanas));
    return {
      chave: plano.id,
      titulo: soEste ? null : atual ? textos.ESTE_PLANO : textos.objetivoEmTexto(plano.respostas),
      apoio: soEste ? null : `${textos.intervalo(inicio, fim)}. ${progresso}`,
      semanas: semanas.map((semana) =>
        semanaPassada(semana, hoje, atual ? String(semana.numero) : `${plano.id}-${semana.numero}`),
      ),
    };
  });
  return {
    titulo: soEste
      ? textos.tituloDasAnteriores(todas.at(-1)!.numero, todas[0]!.numero)
      : textos.tituloDeTodasAsAnteriores(doMotor.at(-1)!.inicio, hoje),
    apoio: textos.progressoDaSemana(somarContas(todas)),
    planos,
    nota: todas.some(({ treinos }) => treinos === null) ? textos.SEMANA_QUE_NAO_ABRE : null,
  };
}

// --- A tela --------------------------------------------------------------------------------------

function objetivoDe(estado: Estado, hoje: DataISO, concluido: boolean): TelaPlano['objetivo'] {
  const plano = estado.plano!;
  const { distanciaKm, dataDoObjetivo, metaSegundos } = plano.respostas;
  const riscos = textos.riscosAceitos(riscosEmVigor(plano, hoje, estado.anteriores));
  if (distanciaKm === null || dataDoObjetivo === null) {
    return {
      medida: null,
      titulo: 'Correr com regularidade',
      data: 'Sem data final',
      meta: null,
      riscos,
    };
  }
  const dias = diasEntre(hoje, dataDoObjetivo);
  const contagem = concluido
    ? 'Plano concluído'
    : dias === 0
      ? 'É hoje'
      : textos.faltam(hoje, dataDoObjetivo);
  return {
    medida: { numero: textos.numero(distanciaKm), unidade: 'km' },
    titulo: null,
    data: `${textos.maiuscula(textos.dataCompleta(dataDoObjetivo, hoje))}. ${contagem}.`,
    meta: metaSegundos === null ? null : `Meta de ${textos.tempo(metaSegundos)}`,
    riscos: concluido ? null : riscos,
  };
}

export function montarTelaDoPlano(estado: Estado, contexto: Contexto): TelaPlano | null {
  const { plano } = estado;
  if (!plano) return null;
  const { hoje } = contexto;
  const concluido = momentoDoPlano(estado, hoje) === 'concluido';
  // Antes do início, a primeira semana do plano faz o papel desta semana.
  const deHoje = semanaDoDia(plano, hoje < plano.respostas.inicio ? plano.respostas.inicio : hoje);
  const indice = deHoje ? plano.semanas.indexOf(deHoje) : -1;
  const proxima = concluido ? undefined : plano.semanas[indice + 1];
  const emCurso = !concluido && deHoje && segundaDe(deHoje.inicio) <= hoje ? deHoje : null;
  const rotulo = deHoje && rotuloDaSemana(plano, deHoje.inicio);
  const volumes = plano.semanas.map(volumeDaSemana);
  const [ultima] = montarMudancas(estado, contexto).mudancas;
  const grupos = gruposDe(estado, hoje, concluido);

  return {
    objetivo: objetivoDe(estado, hoje, concluido),
    botao: concluido ? 'Montar um plano novo' : 'Mudar o plano',
    concluido,
    estaSemana:
      emCurso && rotulo
        ? {
            progresso: textos.progressoDaSemana(contaDaSemanaDoDia(estado, hoje)),
            apoio: `${textos.intervalo(emCurso.inicio, emCurso.fim)}. ${textos.rotuloEmTexto(rotulo)}`,
            dias: diasDaSemana(estado, emCurso, hoje),
          }
        : null,
    semanaQueVem: semanaQueVemDe(
      estado,
      emCurso ? proxima : (deHoje ?? undefined),
      hoje,
      concluido,
    ),
    grafico: {
      previsto: volumes.map(({ previstoKm }) => previstoKm),
      feito: volumes
        .slice(0, concluido ? undefined : emCurso ? indice + 1 : 0)
        .map(({ feitoKm }) => feitoKm),
      atual: emCurso ? indice : null,
    },
    anteriores: anterioresDe(estado, hoje, concluido),
    grupos,
    notas: [
      ...(grupos.some(({ semanas }) => semanas.some(({ naoAbre }) => naoAbre))
        ? [textos.SEMANA_QUE_NAO_ABRE]
        : []),
      ...textos.NOTAS_DA_LISTA,
    ],
    mudancas: ultima
      ? { texto: ultima.frase, apoio: ultima.autoria }
      : { texto: textos.SEM_MUDANCAS.noPlano, apoio: null },
  };
}

/** Recolhida, com os dias já prontos. Só existe se a semana é mesmo a próxima do calendário. */
function semanaQueVemDe(
  estado: Estado,
  semana: Semana | undefined,
  hoje: DataISO,
  concluido: boolean,
): TelaPlano['semanaQueVem'] {
  const segundaQueVem = somarDias(segundaDe(hoje), 7);
  if (concluido || !semana?.treinos || segundaDe(semana.inicio) !== segundaQueVem) return null;
  return {
    apoio: textos.resumoDaSemanaQueVem(
      semana,
      contaDe(semana),
      treinosPorTempo(estado.plano!, semana),
    ),
    dias: diasDaSemana(estado, semana, hoje),
  };
}
