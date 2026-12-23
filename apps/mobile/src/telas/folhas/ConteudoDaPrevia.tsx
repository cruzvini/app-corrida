// O antes e o depois: o que o plano fez para caber, os dias que mudam e o risco que sobra. É o mesmo
// na folha, em "Não vou fazer" e em "Mudar a data".
import { StyleSheet, View } from 'react-native';

import { BlocoDeAviso, Margem, Texto } from '../../componentes';
import type { EfeitoDaDataNova, FolhaDaPrevia } from '../../estado';
import { espaco } from '../../tema';
import { DiasQueMudam } from '../comum/DiasQueMudam';

type Props = {
  folha: FolhaDaPrevia;
  /** Com um dia melhor, o botão do aviso leva a ele. */
  aoTrocarDeDia?: (data: string) => void;
};

export function ConteudoDaPrevia({ folha, aoTrocarDeDia }: Props) {
  const { ajustes, dias, nadaMais, dataNova, riscos, diaMelhor } = folha;
  const linhas = [...ajustes, ...(nadaMais ? [nadaMais] : [])];
  // Plano refeito: os dias podem ser de duas semanas, e o risco no fim deles não seria visto.
  const riscoAntes = dias.some(({ titulo }) => titulo !== null) || dataNova !== null;
  // 12 acima do primeiro; as linhas da data nova já têm 8 embaixo.
  const primeiroRisco = dataNova
    ? estilos.riscoDaData
    : riscoAntes
      ? estilos.riscoAntes
      : estilos.risco;
  const doRisco = riscos.map(({ titulo, frase }, i) => (
    <Margem key={titulo} style={i === 0 ? primeiroRisco : estilos.risco}>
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
  ));
  return (
    <View testID="previa">
      {linhas.length > 0 && (
        <Margem style={estilos.linhas}>
          {linhas.map((linha) => (
            <Texto key={linha}>{linha}</Texto>
          ))}
        </Margem>
      )}
      {dataNova && <OEfeito {...dataNova} />}
      {riscoAntes && doRisco}
      <DiasQueMudam grupos={dias} />
      {!riscoAntes && doRisco}
    </View>
  );
}

/** Quantos dias mudam, o plano inteiro e, depois de uma pausa, por que a semana continua leve. */
function OEfeito({ dias, linhas }: EfeitoDaDataNova) {
  return (
    <Margem style={estilos.linhas}>
      <Texto estilo="textoForte">{dias}</Texto>
      {linhas.map((linha) => (
        <Texto key={linha}>{linha}</Texto>
      ))}
    </Margem>
  );
}

const estilos = StyleSheet.create({
  linhas: { marginTop: espaco[2], marginBottom: espaco[2], gap: espaco[1] },
  risco: { marginTop: espaco[2] },
  riscoAntes: { marginTop: espaco[3] },
  riscoDaData: { marginTop: espaco[1] },
});
