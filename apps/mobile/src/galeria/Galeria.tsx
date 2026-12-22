// Galeria de conferência: as telas do protótipo montadas com os componentes de verdade.
//
// /galeria lista as peças, e /galeria?peca=hoje mostra uma na tela toda. Na web, ?letra=2 simula a
// letra do sistema em 200%, e a área segura é a do protótipo.
import { useRouter } from 'expo-router';
import { useMemo, type ReactNode } from 'react';
import { Platform, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { LinhaDeLista, ListaComDivisorias, Margem, Tela, Texto } from '../componentes';
import { pecas } from './pecas';

type NomeDaPeca = keyof typeof pecas;

export function Galeria({ peca }: { peca?: string | undefined }) {
  const router = useRouter();
  const Peca = peca && peca in pecas ? pecas[peca as NomeDaPeca] : null;
  return (
    <AreaSeguraDoPrototipo>
      {Peca ? (
        <Peca />
      ) : (
        <Tela testID="galeria">
          <Margem style={{ paddingVertical: 18 }}>
            <Texto estilo="titulo" cabecalho>
              Galeria
            </Texto>
          </Margem>
          <ListaComDivisorias>
            {Object.keys(pecas).map((nome) => (
              <LinhaDeLista
                key={nome}
                nome={nome}
                seta="avancar"
                aoTocar={() => router.push({ pathname: '/galeria', params: { peca: nome } })}
              />
            ))}
          </ListaComDivisorias>
        </Tela>
      )}
    </AreaSeguraDoPrototipo>
  );
}

/** O navegador não tem barra de status nem barra de gestos; o protótipo desenha as duas. */
function AreaSeguraDoPrototipo({ children }: { children: ReactNode }) {
  const { height } = useWindowDimensions();
  const area = useMemo(
    () =>
      height >= 800
        ? { top: 54, bottom: 34, left: 0, right: 0 }
        : { top: 20, bottom: 0, left: 0, right: 0 },
    [height],
  );
  if (Platform.OS !== 'web') return children;
  return <SafeAreaInsetsContext value={area}>{children}</SafeAreaInsetsContext>;
}
