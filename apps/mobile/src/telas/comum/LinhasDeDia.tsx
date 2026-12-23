// Os dias em linhas, cada treino com a sua: no Plano e na folha de um dia com dois treinos.
import { useMemo } from 'react';
import { View } from 'react-native';

import { escalaDasFiguras, LinhaDeLista } from '../../componentes';
import type { LinhaDoDia } from '../../estado';
import { medidas } from '../../tema';

type Props = {
  linhas: readonly LinhaDoDia[];
  aoAbrir: (id: string) => void;
  /** Na folha de um dia só, a coluna do dia sobraria. */
  semDia?: boolean;
};

export function LinhasDeDia({ linhas, aoAbrir, semDia = false }: Props) {
  const escala = useMemo(
    () =>
      escalaDasFiguras(
        linhas.map(({ figura }) => figura),
        medidas.silhueta.noPlano,
      ),
    [linhas],
  );
  return (
    <View>
      {linhas.map(({ chave, dia, treinoId, apoio, marca, figura, ...linha }) => (
        <LinhaDeLista
          key={chave}
          testID={`linha-${chave}`}
          nome={linha.nome}
          {...(semDia ? null : { dia })}
          apoio={apoio ?? undefined}
          marca={marca}
          figura={figura ?? undefined}
          escala={escala}
          hoje={linha.hoje && !semDia}
          rotuloDeAcessibilidade={linha.rotuloDeAcessibilidade}
          inativa={treinoId === null}
          {...(treinoId ? { aoTocar: () => aoAbrir(treinoId) } : null)}
        />
      ))}
    </View>
  );
}
