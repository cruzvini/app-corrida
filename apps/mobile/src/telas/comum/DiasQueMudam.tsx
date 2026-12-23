// O antes e o depois de cada dia. Quando o plano é refeito, os dias vêm separados por semana.
import { StyleSheet, View } from 'react-native';

import { AntesEDepois, Margem, Texto } from '../../componentes';
import type { GrupoDeDiasMudados } from '../../estado';
import { espaco } from '../../tema';

export function DiasQueMudam({ grupos }: { grupos: readonly GrupoDeDiasMudados[] }) {
  if (grupos.length === 0) return null;
  return (
    <View testID="dias-que-mudam">
      {grupos.map(({ chave, titulo, dias }) => (
        <View key={chave} style={titulo ? estilos.semana : null}>
          {titulo && (
            <Margem>
              <Texto estilo="textoForte" cabecalho>
                {titulo}
              </Texto>
            </Margem>
          )}
          <AntesEDepois dias={dias} />
        </View>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({ semana: { marginTop: espaco[5] } });
