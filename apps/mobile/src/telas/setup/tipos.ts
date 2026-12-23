import type { DataISO, RespostasParciais } from '@app-corrida/rules-engine';

import type { Acao } from '../../componentes';

/** O que muda em volta do passo: no setup, na edição pelo resumo e em "Mudar o plano". */
export interface Moldura {
  /** Nula ao editar: não há contagem. */
  readonly contagem: { readonly passo: number; readonly total: number } | null;
  /** O primeiro passo do primeiro plano não tem voltar. */
  readonly voltar: Acao | undefined;
  /** "Continuar" ou "Salvar". */
  readonly botao: string;
  /** Primeiro plano: o passo 1 mostra a marca e a frase de abertura. */
  readonly primeiroPlano: boolean;
  /** "Mudar o plano" de um plano em curso: o passo das datas só tem a do objetivo (P-02). */
  readonly semInicio: boolean;
  /** "Corri e não marquei": o passo da corrida diz por que pergunta e já abre no campo. */
  readonly semMarcar?: boolean;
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
