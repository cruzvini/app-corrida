// O que o Plano mostra: objetivo, esta semana, a que vem, o plano inteiro e a última mudança
// (2-ux.md, "Plano").
import {
  detalharSemana,
  diasComTreinos,
  diasEntre,
  domingoDe,
  fasesDoPlano,
  momentoDoPlano,
  riscosEmVigor,
  rotuloDaSemana,
  segundaDe,
  semanaDoDia,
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

import type { FiguraDoDia, SituacaoComMarca } from '../../componentes/tipos';
import * as textos from '../../textos';
import { contaDaSemanaDoDia } from './consultas';
import { figuraDoTreino, marcaDoTreino } from './desenho';
import { montarMudancas } from './mudancas';

export interface LinhaDoDia {
  readonly chave: string;
  /** Nulo no segundo treino do mesmo dia: a coluna fica vazia. */
  readonly dia: { readonly nome: string; readonly numero: number } | null;
  /** "Intervalado 7 km" ou "Descanso". */
  readonly nome: string;
  /** "Feito", "Não feito", "Sem resposta", "Hoje", "Veio de quarta". */
  readonly apoio: string | null;
  readonly marca: SituacaoComMarca | undefined;
  readonly hoje: boolean;
  readonly figura: FiguraDoDia | null;
  /** Nulo no descanso, que não abre nada. */
  readonly treinoId: string | null;
  readonly rotuloDeAcessibilidade: string;
}

export interface SemanaDaLista {
  readonly numero: number;
  readonly titulo: string;
  readonly apoio: string;
  readonly atual: boolean;
  /** Só a que passou, com detalhe, abre no lugar. */
  readonly dias: readonly LinhaDoDia[] | null;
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
  /** Recolhidas; no plano concluído, a lista já vem aberta em `grupos`. */
  readonly anteriores: {
    readonly titulo: string;
    readonly apoio: string;
    readonly semanas: readonly SemanaDaLista[];
  } | null;
  readonly grupos: readonly GrupoDeSemanas[];
  /** A última mudança e quando, ou "Nenhuma mudança até agora." */
  readonly mudancas: { readonly texto: string; readonly apoio: string | null };
}

// --- Dias ----------------------------------------------------------------------------------------

function apoioDaLinha(treino: Treino, hoje: DataISO): string | null {
  const marca = marcaDoTreino(treino, hoje);
  if (marca) return textos.NOME_DA_SITUACAO[marca === 'semResposta' ? 'pendente' : treino.situacao];
  const partes = [
    treino.data === hoje && 'Hoje',
    treino.antes &&
      treino.antes.data !== treino.data &&
      `Veio de ${textos.diaEmFrase(treino.antes.data, hoje)}`,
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
        apoio: comum.hoje ? 'Hoje' : null,
        marca: undefined,
        figura: null,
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
      nome: textos.nomeDoTreino(treino),
      apoio,
      marca: marcaDoTreino(treino, hoje),
      figura: figuraDoTreino(treino, hoje),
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

function semanaDaLista(
  estado: Estado,
  semana: Semana,
  hoje: DataISO,
  concluido: boolean,
): SemanaDaLista {
  const lugar = concluido ? 'passada' : lugarDa(semana, hoje);
  const conta = contaDe(semana);
  return {
    numero: semana.numero,
    titulo: textos.tituloDaSemana(semana, lugar),
    apoio:
      lugar === 'passada'
        ? textos.progressoDaSemana(conta)
        : textos.previstoDaSemana(semana, conta, minutosDoTreino(estado.plano!, semana)),
    atual: lugar === 'atual',
    dias: lugar === 'passada' && semana.treinos ? diasDaSemana(estado, semana, hoje) : null,
  };
}

/**
 * Duração de cada treino da semana de corrida e caminhada; nula na corrida contínua. Semana ainda sem
 * dias é detalhada só para saber isso: quem conhece as etapas é o motor.
 */
function minutosDoTreino({ semanas, respostas, id }: Plano, semana: Semana): number | null {
  if (semana.etapa === null) return null;
  const { treinos } = semana.treinos ? semana : detalharSemana(semana, semanas, respostas, id);
  return treinos?.find(({ tipo }) => tipo === 'corridaECaminhada')?.duracaoMin ?? null;
}

const SEMANAS_SEM_OBJETIVO = 4;

function gruposDe(estado: Estado, hoje: DataISO, concluido: boolean): GrupoDeSemanas[] {
  const plano = estado.plano!;
  const mostrar = (semanas: readonly Semana[]) =>
    semanas.map((semana) => semanaDaLista(estado, semana, hoje, concluido));
  const visiveis = plano.semanas.filter(
    (semana) => concluido || lugarDa(semana, hoje) !== 'passada',
  );
  const fases = fasesDoPlano(plano);
  if (fases.length === 0) {
    const semanas = mostrar(visiveis.slice(0, SEMANAS_SEM_OBJETIVO));
    return [{ chave: 'semanas', titulo: null, apoio: null, semanas }];
  }
  return fases.flatMap(({ fase, de, ate }) => {
    const semanas = mostrar(visiveis.filter(({ numero }) => numero >= de && numero <= ate));
    return semanas.length > 0
      ? [{ chave: `${fase}-${de}`, ...textos.tituloDaFase(fase, de, ate), semanas }]
      : [];
  });
}

function anterioresDe(estado: Estado, hoje: DataISO): TelaPlano['anteriores'] {
  const passadas = estado.plano!.semanas.filter((semana) => lugarDa(semana, hoje) === 'passada');
  const [primeira, ultima] = [passadas[0], passadas.at(-1)];
  if (!primeira || !ultima) return null;
  const contas = passadas.map(contaDe);
  const somar = (campo: keyof ReturnType<typeof volumeDaSemana>) =>
    contas.reduce((soma, conta) => soma + conta[campo], 0);
  return {
    titulo: textos.tituloDasAnteriores(primeira.numero, ultima.numero),
    apoio: textos.progressoDaSemana({
      previstoKm: somar('previstoKm'),
      feitoKm: somar('feitoKm'),
      corridas: somar('corridas'),
      corridasFeitas: somar('corridasFeitas'),
      porTempo: contas.some(({ porTempo }) => porTempo),
    }),
    semanas: passadas.map((semana) => semanaDaLista(estado, semana, hoje, false)),
  };
}

// --- A tela --------------------------------------------------------------------------------------

function objetivoDe(estado: Estado, hoje: DataISO, concluido: boolean): TelaPlano['objetivo'] {
  const plano = estado.plano!;
  const { distanciaKm, dataDoObjetivo, metaSegundos } = plano.respostas;
  const riscos = textos.riscosAceitos(riscosEmVigor(plano, hoje));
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
    anteriores: concluido ? null : anterioresDe(estado, hoje),
    grupos: gruposDe(estado, hoje, concluido),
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
      minutosDoTreino(estado.plano!, semana),
    ),
    dias: diasDaSemana(estado, semana, hoje),
  };
}
