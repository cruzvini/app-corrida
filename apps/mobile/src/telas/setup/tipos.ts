import type { DataISO, RespostasParciais } from '@app-corrida/rules-engine';
import type { ReactNode } from 'react';

import type { Acao } from '../../componentes';
import type { EfeitoNaTela } from '../../estado';
import type { TempoPelaMetade } from './tempoRecente';

/** O que muda em volta do passo: no setup, na edição pelo resumo e em "Mudar o plano". */
export interface Moldura {
  /** Nula ao editar: não há contagem. */
  readonly contagem: { readonly passo: number; readonly total: number } | null;
  /** O primeiro passo do primeiro plano não tem voltar. */
  readonly voltar: Acao | undefined;
  /** "Continuar", "Salvar" ou "Ver o que muda". */
  readonly botao: string;
  /** Primeiro plano: o passo 1 mostra a marca e a frase de abertura. */
  readonly primeiroPlano: boolean;
  /** "Corri e não marquei": o passo da corrida diz por que pergunta e já abre no campo. */
  readonly semMarcar?: boolean;
  /** S2: o tempo recente é oferecido dentro do nível (RN-67). Só no setup do primeiro plano. */
  readonly ofereceTempo?: boolean;
  /** S5 do setup: "Não tenho um tempo recente". Sem isto, só dá para tirar um tempo que já existe. */
  readonly precisaDeSaida?: boolean;
  /** "Tirar o tempo" que faz mais que limpar e seguir. */
  readonly tirarTempo?: () => void;
  /** Embaixo da ajuda do campo, no tempo recente. A frase do tempo lento entra no lugar dela. */
  readonly notaDoTempo?: string | null;
  /** A sugerida do plano, enquanto o tempo é o mesmo (`metaQueFica`). */
  readonly metaDoPlano?: number | null;
  /** Nada mudou no tempo nem na meta do plano em andamento: não há risco novo a avisar. */
  readonly semRiscoDoTempo?: boolean;
  /** Em "Mudar o plano": acima do botão, se ele continua ou recomeça. */
  readonly efeito?: EfeitoNaTela;
  /** O botão espera: o plano está sendo montado. */
  readonly ocupado?: boolean;
  /** Já abre neste campo; com `cobrar`, mostrando o que falta. */
  readonly comecarEm?: { readonly campo: string; readonly cobrar: boolean } | null;
  readonly tempoPelaMetade?: TempoPelaMetade;
  /** Em "Mudar o plano": a pessoa saiu do campo da meta, e a que está nele vale. */
  readonly assentarMeta?: () => void;
  /** A primeira coisa do que rola, antes do título. */
  readonly acimaDoTitulo?: ReactNode;
  /** Em cima do botão: por que não deu para seguir. */
  readonly aviso?: ReactNode;
}

/** Os passos servem ao setup e a "Mudar o plano": só recebem respostas e devolvem mudanças. */
export interface PropsDoPasso {
  readonly respostas: RespostasParciais;
  readonly hoje: DataISO;
  readonly moldura: Moldura;
  readonly mudar: (mudanca: RespostasParciais) => void;
  /** Troca as respostas inteiras: é o que o botão de um aviso de risco faz. */
  readonly trocar: (respostas: RespostasParciais) => void;
  readonly seguir: () => void;
}
