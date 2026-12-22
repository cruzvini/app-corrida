// Galeria de componentes, só em desenvolvimento e na web exportada com
// EXPO_PUBLIC_CONFERENCIA=1. No app de verdade, a rota volta para o Hoje e a galeria não é empacotada.
import { Redirect, useLocalSearchParams } from 'expo-router';
import type { ComponentType } from 'react';

let Galeria: ComponentType<{ peca?: string | undefined }> | null = null;
// A condição fica escrita aqui, e não em conferencia.ts, para o Metro tirar o require do pacote.
if (__DEV__ || process.env.EXPO_PUBLIC_CONFERENCIA === '1') {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- o import estático empacotaria a galeria
  Galeria = (require('../src/galeria/Galeria') as typeof import('../src/galeria/Galeria')).Galeria;
}

export default function RotaDaGaleria() {
  const { peca } = useLocalSearchParams<{ peca?: string }>();
  return Galeria ? <Galeria peca={peca} /> : <Redirect href="/" />;
}
