// Quem responde vê a resposta (ADR 0277): depois de "Marcar como feito" ou "Não vou fazer", o Hoje rola
// até o "Feito" ou "Não feito" do treino do topo. A conta é feita quando ele entra, com a tela já
// rearrumada, e uma vez só.
import { useEffect, useState, type ComponentRef } from 'react';
import type { ScrollView } from 'react-native';

import { useMovimentoReduzido, type AlvoDeFoco, type Situacao } from '../../componentes';
import { destinoDoFeito, destinoDoNaoFeito, type Trecho } from './ateAResposta';

type Rolagem = ComponentRef<typeof ScrollView>;
type Alvo = 'inicio' | 'confirmacao' | 'nome' | 'situacao';

const medir = (alvo: Pick<AlvoDeFoco, 'measureInWindow'> | null): Promise<Trecho | null> =>
  new Promise((resolver) => {
    if (!alvo) resolver(null);
    else alvo.measureInWindow((_x, y, _largura, altura) => resolver({ de: y, ate: y + altura }));
  });

function criarControle() {
  let rolagem: Rolagem | null = null;
  const alvos: Record<Alvo, AlvoDeFoco | null> = {
    inicio: null,
    confirmacao: null,
    nome: null,
    situacao: null,
  };
  const registrar = (nome: Alvo) => (alvo: AlvoDeFoco | null) => {
    alvos[nome] = alvo;
  };
  let reduzido = false;
  /** O que a pessoa acabou de responder, até a tela mostrar. */
  let esperada: Situacao | null = null;
  /** O que o topo já mostra. */
  let mostrada: Situacao | null = null;

  const rolar = (y: number) => rolagem?.scrollTo({ y, animated: !reduzido });

  const irAteEla = async () => {
    if (esperada === null || esperada !== mostrada) return;
    const qual = esperada;
    esperada = null;
    const [visivel, inicio, nome, situacao, confirmacao] = await Promise.all([
      medir(rolagem),
      medir(alvos.inicio),
      medir(alvos.nome),
      medir(alvos.situacao),
      medir(alvos.confirmacao),
    ]);
    if (!visivel || !inicio || !nome || !situacao) return;
    const medidas = { visivel, inicio: inicio.de, situacao };
    const y =
      qual === 'feito'
        ? destinoDoFeito({ ...medidas, nome })
        : destinoDoNaoFeito({ ...medidas, confirmacao });
    if (y !== null) rolar(y);
  };

  return {
    refDaRolagem: (alvo: Rolagem | null) => {
      rolagem = alvo;
    },
    refDoInicio: registrar('inicio'),
    refDaConfirmacao: registrar('confirmacao'),
    /** Para o treino do topo: onde estão o nome e a situação, e quando ela entra e sai. */
    doTreino: {
      refDoNome: registrar('nome'),
      refDaSituacao: registrar('situacao'),
      aoMostrar: (qual: Situacao | null) => {
        mostrada = qual;
        void irAteEla();
      },
    },
    reduzirMovimento: (valor: boolean) => {
      reduzido = valor;
    },
    irParaOAlto: () => {
      rolar(0);
    },
    /** A pessoa respondeu: rola quando a situação entrar, ou já, se ela entrou. */
    esperar: (qual: 'feito' | 'naoFeito') => {
      esperada = qual;
      void irAteEla();
    },
    /** Ela rolou ou saiu do Hoje antes disso: a tela não anda sozinha. */
    desistir: () => {
      esperada = null;
    },
  };
}

export function useAteAResposta() {
  const reduzido = useMovimentoReduzido();
  const [controle] = useState(criarControle);
  useEffect(() => controle.reduzirMovimento(reduzido), [controle, reduzido]);
  return controle;
}
