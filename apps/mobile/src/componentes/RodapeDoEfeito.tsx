// O rodapé de quem está mudando o plano: em cima do botão, o que vai acontecer com ele, continuar ou
// recomeçar (ADR 0261). É a frase que decide, então não é cinza nem tem ícone.
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { duracao, medidas } from '../tema';
import { anunciar, DRIVER_NATIVO, useValorAnimado } from './acessibilidade';
import { useTopoDoTeclado } from './teclado';
import { Rodape } from './Tela';
import { Texto } from './Texto';

type Props = {
  /** "O plano recomeça na semana 1, hoje." Nulo, o rodapé é só o que está dentro dele. */
  efeito?: string | null;
  /** `continua`, `recomeca`, `falta`: a frase é anunciada só quando ele muda, e não a cada toque. */
  tipo: string;
  children?: ReactNode;
};

export function RodapeDoEfeito({ efeito, tipo, children }: Props) {
  // Com o teclado aberto, a frase sai: o que a pessoa digita e o botão precisam do lugar.
  const comTeclado = useTopoDoTeclado() !== null;
  return (
    <Rodape>
      {efeito && !comTeclado && <Efeito texto={efeito} tipo={tipo} />}
      {children}
    </Rodape>
  );
}

function Efeito({ texto, tipo }: { texto: string; tipo: string }) {
  const opacidade = useValorAnimado(1);
  const anterior = useRef(tipo);
  useEffect(() => {
    if (anterior.current === tipo) return;
    anterior.current = tipo;
    anunciar(texto);
    // A frase nova já está no lugar: só clareia, sem mover o botão.
    opacidade.setValue(0);
    const troca = Animated.timing(opacidade, {
      toValue: 1,
      duration: duracao.trocarOEfeito,
      useNativeDriver: DRIVER_NATIVO,
    });
    troca.start();
    return () => troca.stop();
    // O texto muda junto com o tipo; sozinho, com a data, ele não é anunciado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipo, opacidade]);
  return (
    <Animated.View testID="efeito-no-plano" style={[estilos.efeito, { opacity: opacidade }]}>
      <Texto estilo="apoioForte">{texto}</Texto>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  // O rodapé já separa o que tem dentro; isto completa os 10 do Design.
  efeito: { marginBottom: medidas.mudanca.abaixoDoEfeito },
});
