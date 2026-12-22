// Dia da semana e do mês à esquerda das linhas do Plano, da lista de dias e do antes e depois.
import { View } from 'react-native';

import { medidas, useEscalaDaLetra } from '../tema';
import { Texto } from './Texto';

type Props = {
  /** Sem dia, a coluna fica vazia: é o segundo treino do mesmo dia. */
  dia: { readonly nome: string; readonly numero: number } | null;
  hoje?: boolean;
  apagado?: boolean;
};

export function ColunaDoDia({ dia, hoje = false, apagado = false }: Props) {
  const { escala } = useEscalaDaLetra();
  const { coluna, aumentoDaColuna } = medidas.lista;
  return (
    <View style={{ width: coluna * Math.min(Math.max(escala, 1), aumentoDaColuna) }}>
      {dia && (
        <>
          <Texto
            estilo={hoje ? 'legendaForte' : 'legenda'}
            cor={hoje ? 'texto' : 'textoSecundario'}
          >
            {dia.nome}
          </Texto>
          <Texto estilo="valor" cor={apagado ? 'textoSecundario' : 'texto'}>
            {dia.numero}
          </Texto>
        </>
      )}
    </View>
  );
}
