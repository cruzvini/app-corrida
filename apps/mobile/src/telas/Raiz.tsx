// O que aparece primeiro: a abertura até os dados carregarem, a falha ao ler, o setup ou as abas.
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { precisaDoSetup, useRetrato } from '../estado';
import { useTheme } from '../tema';
import { TelaFalha } from './TelaFalha';

export function Raiz({ fontesProntas }: { fontesProntas: boolean }) {
  const { cores } = useTheme();
  const { carga, estado } = useRetrato();
  // Nenhuma tela vazia antes dos dados: a abertura do sistema fica até aqui.
  const pronto = fontesProntas && carga !== 'abrindo';

  useEffect(() => {
    if (pronto) void SplashScreen.hideAsync();
  }, [pronto]);

  if (!pronto) return null;
  if (carga === 'falhou') return <TelaFalha />;

  const setup = precisaDoSetup(estado);
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }}>
      <Stack.Protected guard={setup}>
        <Stack.Screen name="setup" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!setup}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="treino/[id]" />
        <Stack.Screen name="mudancas" />
        <Stack.Screen name="mudar-plano" />
        <Stack.Screen name="tempo-recente" />
      </Stack.Protected>
    </Stack>
  );
}
