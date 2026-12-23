// Onde o teclado está, para a folha subir com ele.
//
// O `KeyboardAvoidingView` não serve à folha: ela é um Modal, e também precisa saber quanto sobra em
// cima do teclado, para o título e os botões não saírem da tela (P-311).
import { useEffect, useState } from 'react';
import { Keyboard, Platform, type KeyboardEvent } from 'react-native';

/** A barra do navegador também encolhe a tela, mas menos que isto. */
const MENOR_TECLADO = 120;

/** Distância do alto da tela até o teclado. Nula com ele fechado. */
export function useTopoDoTeclado(): number | null {
  const [topo, setTopo] = useState<number | null>(null);
  useEffect(() => (Platform.OS === 'web' ? ouvirNaWeb(setTopo) : ouvirNoAparelho(setTopo)), []);
  return topo;
}

type Avisar = (topo: number | null) => void;

function ouvirNoAparelho(avisar: Avisar): () => void {
  const abriu = (evento: KeyboardEvent) => {
    // No iPhone, o que muda de lugar agora acompanha a curva do teclado.
    Keyboard.scheduleLayoutAnimation(evento);
    avisar(evento.endCoordinates.screenY);
  };
  const fechou = (evento: KeyboardEvent) => {
    Keyboard.scheduleLayoutAnimation(evento);
    avisar(null);
  };
  // O Android só avisa depois de abrir.
  const quando = Platform.OS === 'ios' ? 'Will' : 'Did';
  const escutas = [
    Keyboard.addListener(`keyboard${quando}Show`, abriu),
    Keyboard.addListener(`keyboard${quando}Hide`, fechou),
  ];
  return () => escutas.forEach((escuta) => escuta.remove());
}

/** No navegador do celular, o teclado cobre a página, e só a área visível diz o tamanho dele. */
function ouvirNaWeb(avisar: Avisar): () => void {
  const visivel = typeof window === 'undefined' ? null : window.visualViewport;
  if (!visivel) return () => undefined;
  const conferir = () => {
    const fim = visivel.offsetTop + visivel.height;
    avisar(window.innerHeight - fim >= MENOR_TECLADO ? fim : null);
  };
  visivel.addEventListener('resize', conferir);
  visivel.addEventListener('scroll', conferir);
  return () => {
    visivel.removeEventListener('resize', conferir);
    visivel.removeEventListener('scroll', conferir);
  };
}
