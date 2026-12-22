// As respostas em linhas, cada uma com "Editar". Serve ao resumo do setup e a "Mudar o plano".
import { StyleSheet, View } from 'react-native';

import {
  BlocoDeAviso,
  LinhaDeResposta,
  Link,
  ListaComDivisorias,
  Margem,
  Texto,
} from '../../componentes';
import type { Passo, Resumo } from '../../estado';
import { espaco } from '../../tema';
import { RESUMO, verOpcoesFalado } from '../../textos';

type Props = { resumo: Resumo; aoEditar: (passo: Passo) => void };

export function LinhasDoResumo({ resumo: { linhas, atencao }, aoEditar }: Props) {
  return (
    <>
      {atencao.length > 0 && (
        <Margem style={{ marginBottom: espaco[2] }}>
          <BlocoDeAviso risco titulo={RESUMO.atencao} testID="pontos-de-atencao">
            {atencao.map(({ chave, titulo, passo }) => (
              <View key={chave} style={estilos.risco}>
                <Texto style={{ flexShrink: 1 }}>{titulo}</Texto>
                <Link
                  rotulo={RESUMO.verOpcoes}
                  rotuloDeAcessibilidade={verOpcoesFalado(titulo)}
                  testID={`ver-opcoes-${chave}`}
                  aoTocar={() => aoEditar(passo)}
                />
              </View>
            ))}
          </BlocoDeAviso>
        </Margem>
      )}
      <ListaComDivisorias>
        {linhas.map(({ passo, rotulo, valor, destaque, antes, nota }) => (
          <LinhaDeResposta
            key={passo}
            testID={`resposta-${passo}`}
            rotulo={rotulo}
            valor={valor}
            destaque={destaque}
            {...(antes ? { antes } : null)}
            {...(nota ? { nota } : null)}
            aoEditar={() => aoEditar(passo)}
          />
        ))}
      </ListaComDivisorias>
    </>
  );
}

const estilos = StyleSheet.create({
  risco: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: espaco[3],
  },
});
