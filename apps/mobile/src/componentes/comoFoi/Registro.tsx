// O registro à vista: os grupos numa linha e o comentário, no card do Hoje, na linha da outra
// atividade e no detalhe. Sem fundo, aspas nem ícone.
import { StyleSheet, View } from 'react-native';

import { espaco } from '../../tema';
import { Texto } from '../Texto';

type Props = {
  /** "Costas e posterior". */
  grupos?: string | null;
  comentario?: string | null;
  /** No detalhe. No Hoje, são até três linhas, e o leitor de tela lê tudo do mesmo jeito. */
  inteiro?: boolean;
  testID?: string;
};

const LINHAS_NO_HOJE = 3;

export function Registro({ grupos, comentario, inteiro = false, testID }: Props) {
  if (!grupos && !comentario) return null;
  return (
    <View testID={testID} style={estilos.registro}>
      {grupos && <Texto estilo="textoForte">{grupos}</Texto>}
      {comentario && (
        <Texto
          accessibilityLabel={comentario}
          {...(inteiro ? null : { numberOfLines: LINHAS_NO_HOJE })}
        >
          {comentario}
        </Texto>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({ registro: { gap: espaco[1] } });
