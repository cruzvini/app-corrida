// Layout raiz: carrega a Barlow, segura a abertura e põe o estado em volta do app.
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';

import { ProvedorDoEstado } from '../src/estado';
import { Raiz } from '../src/telas/Raiz';
import { arquivosDeFonte } from '../src/tema';

void SplashScreen.preventAutoHideAsync();

export default function LayoutRaiz() {
  const [fontesCarregadas, erroDasFontes] = useFonts(arquivosDeFonte);
  return (
    <ProvedorDoEstado>
      <StatusBar style="auto" />
      <Raiz fontesProntas={fontesCarregadas || erroDasFontes !== null} />
    </ProvedorDoEstado>
  );
}
