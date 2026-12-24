// Um dia da faixa com dois treinos ou mais: uma linha para cada (ADR 0069).
import { View } from 'react-native';

import { Botao, Folha } from '../../componentes';
import { montarDia, useRetrato } from '../../estado';
import { espaco } from '../../tema';
import { BOTOES } from '../../textos';
import { LinhasDeDia } from '../comum/LinhasDeDia';

type Props = {
  /** O último dia aberto: continua desenhado enquanto a folha desce. */
  data: string | null;
  aberta: boolean;
  aoFechar: () => void;
  aoAbrir: (id: string) => void;
};

export function FolhaDoDia({ data, aberta, aoFechar, aoAbrir }: Props) {
  const { estado, contexto } = useRetrato();
  if (data === null) return null;
  const { titulo, linhas } = montarDia(estado, contexto, data);
  return (
    <Folha
      testID="folha-do-dia"
      aberta={aberta}
      aoFechar={aoFechar}
      titulo={titulo}
      rodape={<Botao rotulo={BOTOES.fechar} variante="secundario" aoTocar={aoFechar} />}
    >
      <View style={{ height: espaco[2] }} />
      <LinhasDeDia
        semDia
        linhas={linhas}
        aoAbrir={(id) => {
          aoFechar();
          aoAbrir(id);
        }}
      />
    </Folha>
  );
}
