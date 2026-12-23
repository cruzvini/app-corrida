// A seção "Apple Watch" do detalhe (2-ux.md da entrega 002). O app não diz que o treino foi enviado nem
// que está no relógio, porque não tem como saber (RN-74).
import type { ResumoDoTreino, TreinoParaORelogio } from '@app-corrida/rules-engine';

import { falar } from './falar';
import { lista } from './formatos';
import { medidaEmTexto, tipoNaFrase } from './treinos';

export const RELOGIO = {
  titulo: 'Apple Watch',
  botao: 'Compartilhar com o Apple Watch',
  falhou: 'Não consegui preparar o treino. Tente de novo.',
  /** Na prévia web, onde o botão só mostra o lugar (RN-91). */
  soNoIPhone:
    'No app do iPhone, este botão abre a folha de compartilhar. Nesta prévia, ele só mostra o lugar: nada é criado nem enviado.',
  /** Na prévia de outro tempo recente, quando já havia pace. */
  copiaComPaceAntigo: 'Treino que você já compartilhou com o Apple Watch fica com o pace antigo.',
  /** No alto do setup, depois de "Apagar tudo", se só a cópia não saiu (P-251). */
  copiaQueFicou:
    'O plano, as marcações e as suas respostas foram apagados. Só ficou no app a cópia de um treino que você compartilhou. Na próxima vez que você abrir o app, ele tenta apagar essa cópia.',
} as const;

const PARA_QUEM = 'Precisa de um Apple Watch pareado com este iPhone.';
const COMO = 'Ao compartilhar, escolha o app Exercício.';
const DE_NOVO = 'não muda sozinha: se o treino mudar no plano, compartilhe de novo.';

export interface TextoDoRelogio {
  /** "Este treino mudou no plano.", em destaque. Nula se ele não mudou de tipo nem de medida. */
  readonly mudou: string | null;
  readonly texto: string;
  readonly rotuloDoBotao: string;
}

/** O que se lê antes do botão: para quem é, o que escolher e que alerta vai na cópia. */
export function textoDoRelogio(
  treino: ResumoDoTreino,
  { zona, pace }: TreinoParaORelogio['alertas'],
  mudou: boolean,
): TextoDoRelogio {
  const alertas = lista([zona && 'zona', pace && (zona ? 'de pace' : 'pace')].filter(ehTexto));
  const rotuloDoBotao = falar(
    [RELOGIO.botao, tipoNaFrase(treino.tipo), medidaEmTexto(treino)].filter(Boolean).join(', '),
  );
  if (mudou) {
    const partes = [
      'Se você compartilhou antes disso, compartilhe de novo: aquela cópia não muda.',
      PARA_QUEM,
      COMO,
      alertas && `A cópia leva alerta de ${alertas}.`,
    ];
    return {
      mudou: 'Este treino mudou no plano.',
      texto: partes.filter(Boolean).join(' '),
      rotuloDoBotao,
    };
  }
  const copia = alertas ? `A cópia leva alerta de ${alertas} e ${DE_NOVO}` : `A cópia ${DE_NOVO}`;
  return { mudou: null, texto: [PARA_QUEM, COMO, copia].join(' '), rotuloDoBotao };
}

const ehTexto = (parte: string | false): parte is string => typeof parte === 'string';
