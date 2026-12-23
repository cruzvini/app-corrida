// A faixa do Hoje (2-ux.md da entrega 003, seções 3 e 4): as semanas de todos os planos, com uma marca
// por treino. O motor diz o que há em cada dia; aqui, só as palavras.
import {
  faixaDoHoje,
  segundaDe,
  type Contexto,
  type DataISO,
  type DiaDaFaixa as DiaDoMotor,
  type Estado,
  type SemanaDaFaixa as SemanaDoMotor,
} from '@app-corrida/rules-engine';

import type { DiaDaFaixa, NomeNaFaixa, SemanaDaFaixa } from '../../componentes/tipos';
import * as textos from '../../textos';
import { contaDaSemana, treinosPorTempo } from './consultas';
import { atividadeDoTreino, marcaDoTreino } from './desenho';

/** O dia sem o toque: um treino abre o detalhe; dois, a folha do dia; nenhum não é tocável. */
export type DiaDaTela = Omit<DiaDaFaixa, 'aoTocar'> & { readonly treinos: readonly string[] };

export type SemanaDaTela = Omit<SemanaDaFaixa, 'dias'> & { readonly dias: readonly DiaDaTela[] };

export interface FaixaDaTela {
  readonly aoAbrir: Pick<SemanaDaTela, 'titulo' | 'dias'>;
  readonly quantas: number;
  readonly posicaoDeHoje: number;
  /** Monta uma semana quando ela vai aparecer. */
  readonly semanaEm: (posicao: number) => SemanaDaTela;
}

function nomesDoDia({ tipo, treinos }: DiaDoMotor): readonly NomeNaFaixa[] {
  switch (tipo) {
    case 'treino':
      return treinos.map(({ treino }) => textos.NOME_NA_FAIXA[treino.tipo]);
    case 'descanso':
      return [textos.NOME_NA_FAIXA.descanso];
    case 'semPlano':
      return textos.SEM_PLANO_NA_FAIXA;
    case 'appFechado':
      return textos.APP_FECHADO_NA_FAIXA;
    // Dia que o plano ainda não detalhou nunca aparece como descanso (RN-89).
    case 'semDetalhe':
      return [];
  }
}

function montarDiaDaFaixa(dia: DiaDoMotor, inicio: DataISO | null, hoje: DataISO): DiaDaTela {
  const { data, tipo, treinos } = dia;
  // A corrida vem primeiro, mesmo não feita: a medida em cima dos nomes é dela.
  const principal = treinos[0]?.treino;
  const semTreino =
    tipo === 'semPlano' && inicio !== null && data < inicio
      ? textos.PLANO_POR_COMECAR
      : textos.DIA_SEM_TREINO[tipo];
  return {
    chave: data,
    dia: data === hoje ? 'Hoje' : textos.maiuscula(textos.diaCurto(data)),
    numero: textos.numeroDoDia(data),
    hoje: data === hoje,
    medida: principal ? textos.medidaDoTreino(principal) : null,
    atividade: principal ? atividadeDoTreino(principal) : null,
    nomes: nomesDoDia(dia),
    marcas: treinos.map(({ treino }) => marcaDoTreino(treino, hoje) ?? null),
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
      return semDias ? { ...montado, nomes: [] } : montado;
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
