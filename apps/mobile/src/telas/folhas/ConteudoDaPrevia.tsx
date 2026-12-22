// O antes e o depois: o que o plano fez para caber, os dias que mudam e o risco que sobra. É o mesmo
// na folha, em "Não vou fazer" e em "Mudar a data".
import { StyleSheet, View } from 'react-native';

import { AntesEDepois, BlocoDeAviso, Margem, Texto } from '../../componentes';
import type { FolhaDaPrevia } from '../../estado';
import { espaco } from '../../tema';

type Props = {
  folha: FolhaDaPrevia;
  /** Com um dia melhor, o botão do aviso leva a ele. */
  aoTrocarDeDia?: (data: string) => void;
};

export function ConteudoDaPrevia({ folha, aoTrocarDeDia }: Props) {
  const { ajustes, dias, nadaMais, linhasDaData, riscos, diaMelhor } = folha;
  const linhas = [...ajustes, ...linhasDaData, ...(nadaMais ? [nadaMais] : [])];
  return (
    <View testID="previa">
      {linhas.length > 0 && (
        <Margem style={estilos.linhas}>
          {linhas.map((linha) => (
            <Texto key={linha}>{linha}</Texto>
          ))}
        </Margem>
      )}
      {dias.length > 0 && linhasDaData.length === 0 && <AntesEDepois dias={dias} />}
      {riscos.map(({ titulo, frase }, i) => (
        <Margem key={titulo} style={estilos.risco}>
          <BlocoDeAviso
            risco
            testID="risco-da-previa"
            titulo={titulo}
            texto={frase}
            acoes={
              i === 0 && diaMelhor && aoTrocarDeDia
                ? [{ rotulo: diaMelhor.rotulo, aoTocar: () => aoTrocarDeDia(diaMelhor.data) }]
                : []
            }
          />
        </Margem>
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  linhas: { marginTop: espaco[2], marginBottom: espaco[2], gap: espaco[1] },
  risco: { marginTop: espaco[2] },
});
