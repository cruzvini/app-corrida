// O que cada passo da folha precisa do estado. Função pura: a folha refaz a conta quando o plano ou
// o dia muda.
import type { Contexto, DataISO, Estado, Pedido, Previa } from '@app-corrida/rules-engine';

import {
  montarDias,
  montarMudarData,
  montarMudarPlano,
  montarMudarTreino,
  montarNaoVouFazer,
  montarPrevia,
  preverMudanca,
  textoDaSemanaMaisLeve,
  type FolhaDaPrevia,
  type FolhaDeNaoFazer,
  type FolhaDeOpcoes,
  type GrupoDeDias,
  type MudancaPrevista,
} from '../../estado';
import { FAZER_EM_OUTRO_DIA, MUDAR_A_DATA, textoDaRecusa } from '../../textos';

export type PassoDaFolha =
  | { readonly tipo: 'mudarTreino'; readonly id: string }
  | { readonly tipo: 'mudarPlano' }
  | { readonly tipo: 'dias'; readonly id: string }
  | { readonly tipo: 'previa'; readonly pedido: Pedido }
  | { readonly tipo: 'naoVouFazer'; readonly id: string }
  | { readonly tipo: 'semanaMaisLeve' }
  /** Sem data, o seletor começa na de agora. */
  | { readonly tipo: 'mudarData'; readonly data?: DataISO };

export type DadosDoPasso = { readonly temPrevia: boolean } & (
  | { readonly tipo: 'recusa'; readonly titulo: string; readonly texto: string }
  | { readonly tipo: 'opcoes'; readonly folha: FolhaDeOpcoes; readonly treinoId: string | null }
  | {
      readonly tipo: 'dias';
      readonly treinoId: string;
      readonly apoio: string | undefined;
      readonly grupos: readonly GrupoDeDias[];
    }
  | {
      readonly tipo: 'previa';
      readonly previa: Previa;
      readonly folha: FolhaDaPrevia;
      /** "Semana mais leve" tem título e texto próprios. */
      readonly titulo: string | null;
      readonly texto: string | null;
    }
  | {
      readonly tipo: 'naoVouFazer';
      readonly treinoId: string;
      readonly folha: FolhaDeNaoFazer;
      readonly encaixe: FolhaDaPrevia | null;
    }
  | {
      readonly tipo: 'mudarData';
      readonly titulo: string;
      readonly data: DataISO;
      readonly limites: NonNullable<ReturnType<typeof montarMudarData>>;
      /** Nula até escolher uma data diferente da de agora. */
      readonly escolha: MudancaPrevista | null;
    }
);

const recusar = (titulo: string, texto: string): DadosDoPasso => ({
  tipo: 'recusa',
  temPrevia: false,
  titulo,
  texto,
});

function opcoes(folha: FolhaDeOpcoes | null, treinoId: string | null): DadosDoPasso {
  return folha
    ? { tipo: 'opcoes', temPrevia: false, folha, treinoId }
    : recusar(FAZER_EM_OUTRO_DIA, textoDaRecusa('treinoNaoMuda'));
}

function comPrevia(
  prevista: MudancaPrevista,
  proprios: { titulo: string; texto: string } | null = null,
): DadosDoPasso {
  if (!prevista.ok) return recusar(proprios?.titulo ?? FAZER_EM_OUTRO_DIA, prevista.recusa);
  return {
    tipo: 'previa',
    temPrevia: true,
    previa: prevista.previa,
    folha: prevista.folha,
    titulo: proprios?.titulo ?? null,
    texto: proprios?.texto ?? null,
  };
}

export function dadosDoPasso(
  passo: PassoDaFolha,
  estado: Estado,
  contexto: Contexto,
): DadosDoPasso {
  switch (passo.tipo) {
    case 'mudarTreino':
      return opcoes(montarMudarTreino(estado, contexto, passo.id), passo.id);
    case 'mudarPlano':
      return opcoes(montarMudarPlano(estado, contexto), null);
    case 'dias':
      return {
        tipo: 'dias',
        temPrevia: false,
        treinoId: passo.id,
        apoio: montarMudarTreino(estado, contexto, passo.id)?.subtitulo ?? undefined,
        grupos: montarDias(estado, contexto, passo.id),
      };
    case 'previa':
      return comPrevia(preverMudanca(estado, contexto, passo.pedido));
    case 'semanaMaisLeve':
      return comPrevia(
        preverMudanca(estado, contexto, { tipo: 'semanaMaisLeve' }),
        textoDaSemanaMaisLeve(estado, contexto),
      );
    case 'naoVouFazer': {
      const folha = montarNaoVouFazer(estado, contexto, passo.id);
      if (!folha) return recusar(FAZER_EM_OUTRO_DIA, textoDaRecusa('treinoNaoExiste'));
      return {
        tipo: 'naoVouFazer',
        temPrevia: true,
        treinoId: passo.id,
        folha,
        encaixe: folha.encaixar && montarPrevia(estado, folha.encaixar),
      };
    }
    case 'mudarData': {
      const limites = montarMudarData(estado, contexto);
      if (!limites) return recusar(MUDAR_A_DATA, textoDaRecusa('dataInvalida'));
      const data = passo.data ?? limites.data;
      return {
        tipo: 'mudarData',
        temPrevia: true,
        titulo: MUDAR_A_DATA,
        data,
        limites,
        escolha:
          data === limites.data
            ? null
            : preverMudanca(estado, contexto, { tipo: 'mudarData', data }),
      };
    }
  }
}
