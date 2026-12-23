// "Continuar" fica sempre ativo: se falta algo, a tela rola até o primeiro campo com problema,
// mostra o erro embaixo dele e põe o foco ali. O erro some quando o valor fica válido.
import { useCallback, useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { View, type ScrollView, type TextInput } from 'react-native';

import {
  anunciar,
  focarNoLeitor,
  Margem,
  MensagemDeErro,
  type AlvoDeFoco,
} from '../../componentes';
import { espaco } from '../../tema';

export interface ErroNaTela {
  readonly campo: string;
  readonly texto: string;
}

type Entrada = ComponentRef<typeof TextInput>;
type Rolagem = ComponentRef<typeof ScrollView>;

/** O que cada campo registra: a caixa, para rolar até ela, e o que recebe o foco. */
function criarAlvos() {
  const caixas = new Map<string, AlvoDeFoco>();
  const mensagens = new Map<string, AlvoDeFoco>();
  const entradas = new Map<string, Entrada>();
  const guardar =
    <T,>(onde: Map<string, T>) =>
    (campo: string, alvo: T | null) => {
      if (alvo) onde.set(campo, alvo);
      else onde.delete(campo);
    };
  let conteudo: AlvoDeFoco | null = null;
  let rolagem: Rolagem | null = null;
  return {
    /** O que rola e o que vai dentro dele: a posição do campo é medida entre os dois. */
    registrarRolagem: (alvo: Rolagem | null) => {
      rolagem = alvo;
    },
    registrarConteudo: (alvo: AlvoDeFoco | null) => {
      conteudo = alvo;
    },
    registrarCaixa: guardar(caixas),
    registrarMensagem: guardar(mensagens),
    registrarEntrada: guardar(entradas),
    estaNaTela: (campo: string) => caixas.has(campo),
    /**
     * Rola só até o que nasceu atrás do rodapé, ou do teclado, ficar inteiro um pouco acima dele. O que
     * já está à vista não se mexe.
     */
    mostrarInteiro(campo: string) {
      rolagem?.measureInWindow((_x, topo, _largura, altura) => {
        conteudo?.measureInWindow((_xDoConteudo, inicio) => {
          caixas.get(campo)?.measureInWindow((_xDela, y, _larguraDela, alturaDela) => {
            const fim = y + alturaDela + espaco[3];
            if (fim > topo + altura)
              rolagem?.scrollTo({ y: fim - inicio - altura, animated: true });
          });
        });
      });
    },
    rolarAte(campo: string) {
      conteudo?.measureInWindow((_x, inicio) => {
        caixas.get(campo)?.measureInWindow((_, y) => {
          rolagem?.scrollTo({ y: Math.max(0, y - inicio - espaco[4]), animated: true });
        });
      });
    },
    focar(campo: string) {
      const entrada = entradas.get(campo);
      if (entrada) entrada.focus();
      else focarNoLeitor({ current: mensagens.get(campo) ?? null });
    },
  };
}

type Alvos = ReturnType<typeof criarAlvos>;

export interface Campos extends Pick<
  Alvos,
  | 'registrarRolagem'
  | 'registrarConteudo'
  | 'registrarCaixa'
  | 'registrarMensagem'
  | 'registrarEntrada'
  | 'mostrarInteiro'
> {
  /** O erro a mostrar neste campo, se ele já foi cobrado. */
  readonly erroDe: (campo: string) => string | null;
  /** Rola até o campo e põe o foco nele, sem erro. */
  readonly irAte: (campo: string) => void;
  /** Verdadeiro se dá para seguir; senão, leva a pessoa ao primeiro erro. */
  readonly conferir: () => boolean;
}

export function useCampos(erros: readonly ErroNaTela[]): Campos {
  const [cobrados, setCobrados] = useState<readonly string[]>([]);
  const [pedido, setPedido] = useState<{ readonly campo: string } | null>(null);
  const [alvos] = useState(criarAlvos);

  // Depois do desenho, quando a mensagem de erro já existe.
  useEffect(() => {
    if (!pedido) return;
    alvos.rolarAte(pedido.campo);
    alvos.focar(pedido.campo);
  }, [pedido, alvos]);

  const irAte = useCallback((campo: string) => setPedido({ campo }), []);

  return {
    irAte,
    registrarRolagem: alvos.registrarRolagem,
    registrarConteudo: alvos.registrarConteudo,
    registrarCaixa: alvos.registrarCaixa,
    registrarMensagem: alvos.registrarMensagem,
    registrarEntrada: alvos.registrarEntrada,
    mostrarInteiro: alvos.mostrarInteiro,
    erroDe: (campo) =>
      cobrados.includes(campo) ? (erros.find((erro) => erro.campo === campo)?.texto ?? null) : null,
    conferir: () => {
      // Só o que está na tela: a corrida mais longa abre depois de escolher o nível, e não pode já
      // nascer com erro.
      const visiveis = erros.filter(({ campo }) => alvos.estaNaTela(campo));
      const [primeiro] = visiveis;
      if (!primeiro) return erros.length === 0;
      setCobrados(visiveis.map(({ campo }) => campo));
      setPedido({ campo: primeiro.campo });
      anunciar(primeiro.texto);
      return false;
    },
  };
}

type Props = {
  nome: string;
  campos: Campos;
  /** O campo digitado mostra o próprio erro; os outros, a mensagem embaixo. */
  comMensagem?: boolean;
  /** O campo vai de borda a borda, e a mensagem precisa da margem da tela. */
  naMargem?: boolean;
  children: ReactNode;
};

export function Campo({ nome, campos, comMensagem = false, naMargem = false, children }: Props) {
  const erro = campos.erroDe(nome);
  const mensagem = comMensagem && erro && (
    <MensagemDeErro
      ref={(alvo) => campos.registrarMensagem(nome, alvo)}
      texto={erro}
      testID={`erro-${nome}`}
    />
  );
  return (
    <View
      ref={(caixa) => campos.registrarCaixa(nome, caixa)}
      // Sem isto, o Android tira a caixa da árvore, e não há o que medir.
      collapsable={false}
    >
      {children}
      {mensagem && naMargem ? <Margem>{mensagem}</Margem> : mensagem}
    </View>
  );
}
