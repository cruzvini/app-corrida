// Abas do app, nesta ordem: Plano, Hoje e Perfil (ADR 0238).
// O Hoje é a rota index: o app abre nele, e o voltar do Android retorna a ele.
import { Tabs } from 'expo-router';

import { BarraDeAbas, ROTA_DO_HOJE } from '../../src/componentes';
import { useRetrato } from '../../src/estado';
import { useTheme } from '../../src/tema';
import { NOME_DA_ORIGEM, numeroDoDia } from '../../src/textos';

export const unstable_settings = {
  anchor: ROTA_DO_HOJE,
};

export default function LayoutDasAbas() {
  const { cores } = useTheme();
  // O dia vem do estado, que vira à meia-noite com o app aberto.
  const { hoje } = useRetrato().contexto;

  return (
    <Tabs
      backBehavior="initialRoute"
      tabBar={(props) => <BarraDeAbas {...props} diaDoMes={numeroDoDia(hoje)} />}
      screenOptions={{
        headerShown: false,
        // Trocar de aba não anima.
        animation: 'none',
        sceneStyle: { backgroundColor: cores.fundo },
      }}
    >
      <Tabs.Screen name="plano" options={{ title: NOME_DA_ORIGEM.plano }} />
      <Tabs.Screen name={ROTA_DO_HOJE} options={{ title: NOME_DA_ORIGEM.hoje }} />
      <Tabs.Screen name="perfil" options={{ title: NOME_DA_ORIGEM.perfil }} />
    </Tabs>
  );
}
