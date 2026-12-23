// Os dias em linhas, cada treino com a sua: no Plano e na folha de um dia com dois treinos.
import { View } from 'react-native';

import { LinhaDeLista } from '../../componentes';
import type { LinhaDoDia } from '../../estado';

type Props = {
  linhas: readonly LinhaDoDia[];
  aoAbrir: (id: string) => void;
  /** Na folha de um dia só, a coluna do dia sobraria. */
  semDia?: boolean;
};

export function LinhasDeDia({ linhas, aoAbrir, semDia = false }: Props) {
  return (
    <View>
      {linhas.map(({ chave, dia, treinoId, apoio, marca, medida, atividade, ...linha }) => (
        <LinhaDeLista
          key={chave}
          testID={`linha-${chave}`}
          nome={linha.nome}
          {...(semDia ? null : { dia })}
          apoio={apoio ?? undefined}
          marca={marca}
          medida={medida}
          atividade={atividade ?? undefined}
          hoje={linha.hoje && !semDia}
          rotuloDeAcessibilidade={linha.rotuloDeAcessibilidade}
          inativa={treinoId === null}
          {...(treinoId ? { aoTocar: () => aoAbrir(treinoId) } : null)}
        />
      ))}
    </View>
  );
}
