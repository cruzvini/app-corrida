// A faixa do Hoje (2-ux.md da entrega 004): as semanas de todos os planos, com uma resposta por dia. O
// motor diz o que há em cada um, e em que ordem; aqui, só as palavras e os desenhos.
import {
  faixaDoHoje,
  segundaDe,
  type Contexto,
  type DataISO,
  type DiaDaFaixa as DiaDoMotor,
  type Estado,
  type SemanaDaFaixa as SemanaDoMotor,
  type Treino,
} from '@app-corrida/rules-engine';

import type {
  DestaqueDoDia,
  DiaDaFaixa,
  NomeNaFaixa,
  SegundoTreino,
  SemanaDaFaixa,
} from '../../componentes/tipos';
import * as textos from '../../textos';
import { contaDaSemana, treinosPorTempo } from './consultas';
import { atividadeDoTreino, marcaDoTreino } from './desenho';

/** O dia sem o toque: um treino abre o detalhe; dois ou mais, a folha do dia; nenhum não é tocável. */
export type DiaDaTela = Omit<DiaDaFaixa, 'aoTocar'> & { readonly treinos: readonly string[] };

export type SemanaDaTela = Omit<SemanaDaFaixa, 'dias'> & { readonly dias: readonly DiaDaTela[] };

export interface FaixaDaTela {
  readonly aoAbrir: Pick<SemanaDaTela, 'titulo' | 'dias'>;
  readonly quantas: number;
  readonly posicaoDeHoje: number;
  /** Monta uma semana quando ela vai aparecer. */
  readonly semanaEm: (posicao: number) => SemanaDaTela;
}

function nomeDoDia({ tipo, treinos }: DiaDoMotor): NomeNaFaixa | null {
  switch (tipo) {
    case 'treino':
      return textos.NOME_NA_FAIXA[treinos[0]!.treino.tipo];
    case 'descanso':
      return textos.NOME_NA_FAIXA.descanso;
    case 'semPlano':
      return textos.SEM_PLANO_NA_FAIXA;
    case 'appFechado':
      return textos.APP_FECHADO_NA_FAIXA;
    // Dia que o plano ainda não detalhou nunca aparece como descanso (RN-89).
    case 'semDetalhe':
      return null;
  }
}

/** Como foi, no que passou ou já tem resposta; o que é e quanto, no que ainda vem (RN-94). */
function destaqueDo(treino: Treino, hoje: DataISO): DestaqueDoDia | null {
  const marca = marcaDoTreino(treino, hoje);
  if (marca) return { marca };
  const atividade = atividadeDoTreino(treino);
  if (atividade) return { atividade };
  const medida = textos.medidaDoTreino(treino);
  return medida && { medida };
}

function segundoTreino(treino: Treino, hoje: DataISO): SegundoTreino {
  return {
    desenho: atividadeDoTreino(treino) ?? 'corrida',
    marca: marcaDoTreino(treino, hoje) ?? null,
  };
}

function montarDiaDaFaixa(dia: DiaDoMotor, inicio: DataISO | null, hoje: DataISO): DiaDaTela {
  const { data, tipo, treinos } = dia;
  const [principal, segundo] = treinos;
  const semTreino =
    tipo === 'semPlano' && inicio !== null && data < inicio
      ? textos.PLANO_POR_COMECAR
      : textos.DIA_SEM_TREINO[tipo];
  return {
    chave: data,
    dia: data === hoje ? 'Hoje' : textos.maiuscula(textos.diaCurto(data)),
    numero: textos.numeroDoDia(data),
    hoje: data === hoje,
    destaque: principal ? destaqueDo(principal.treino, hoje) : null,
    nome: nomeDoDia(dia),
    segundo: segundo ? segundoTreino(segundo.treino, hoje) : null,
    rotuloDeAcessibilidade: textos.diaFalado(data, treinos, hoje, semTreino),
    treinos: treinos.map(({ treino }) => treino.id),
  };
}

function montarSemanaDaFaixa(
  estado: Estado,
  semana: SemanaDoMotor,
  inicio: DataISO | null,
  hoje: DataISO,
): SemanaDaTela {
  const { segunda, domingo, plano, semana: doPlano, semDias, objetivo } = semana;
  const titulo = textos.tituloNaFaixa({
    segunda,
    domingo,
    plano,
    numero: doPlano?.numero ?? null,
  });
  const deQual =
    doPlano &&
    [estado.plano, ...estado.anteriores].find((candidato) => candidato?.semanas.includes(doPlano));
  const conta = doPlano && contaDaSemana(doPlano);
  // O que passou se mede pelo que foi feito; o que vem, pelo previsto.
  const volume =
    deQual && conta && doPlano
      ? domingo < hoje
        ? textos.progressoDaSemana(conta)
        : textos.previstoDaSemana(doPlano, conta, treinosPorTempo(deQual, doPlano))
      : null;
  const doObjetivo = objetivo && textos.objetivoNaFaixa(objetivo, hoje);
  const nota = semDias && textos.SEMANA_SEM_DIAS[semDias];
  return {
    titulo,
    rotuloDeAcessibilidade: textos.falar(
      textos.juntar([titulo, semDias === 'appFechado' ? null : volume, doObjetivo, nota]),
    ),
    dias: semana.dias.map((dia) => {
      const montado = montarDiaDaFaixa(dia, inicio, hoje);
      return semDias ? { ...montado, nome: null } : montado;
    }),
    semDias:
      semDias && nota
        ? { volume: semDias === 'semDetalhe' ? volume : null, objetivo: doObjetivo, nota }
        : null,
  };
}

/** Nula sem plano. */
export function montarFaixa(estado: Estado, { hoje }: Contexto): FaixaDaTela | null {
  const { plano, anteriores } = estado;
  if (!plano) return null;
  const { aoAbrir, semanas } = faixaDoHoje(estado, hoje);
  const inicio = (anteriores[0] ?? plano).respostas.inicio;
  const daSemana = semanas.findIndex(({ segunda }) => segunda === segundaDe(hoje));
  const doDia = semanas[daSemana]!.dias.findIndex(({ data }) => data === hoje);
  return {
    aoAbrir: {
      titulo: textos.intervalo(aoAbrir[0]!.data, aoAbrir.at(-1)!.data),
      dias: aoAbrir.map((dia) => montarDiaDaFaixa(dia, inicio, hoje)),
    },
    quantas: semanas.length,
    posicaoDeHoje: 7 * daSemana + doDia,
    semanaEm: (posicao) => montarSemanaDaFaixa(estado, semanas[posicao]!, inicio, hoje),
  };
}
