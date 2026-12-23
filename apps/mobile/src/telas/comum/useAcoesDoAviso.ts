// O que cada ação do aviso da semana faz, no Hoje e no detalhe.
import { temOQueMarcar, useAcoes, useRetrato, type AvisoDaSemana } from '../../estado';
import type { AcaoDoAviso, Origem } from '../../textos';
import type { PassoDaFolha } from '../folhas/passos';
import { useNavegar } from '../navegacao';

export function useAcoesDoAviso(
  origem: Origem | undefined,
  abrirFolha: (passo: PassoDaFolha) => void,
) {
  const { estado, contexto } = useRetrato();
  const { comecarEdicao, dispensarAviso } = useAcoes();
  const { abrirMudancas, abrirMudarOPlano, abrirPlano } = useNavegar();
  return ({ chave, mudancaId }: AvisoDaSemana): Readonly<Record<AcaoDoAviso, () => void>> => ({
    recomecar: () => {
      comecarEdicao({ recomecar: true });
      abrirMudarOPlano(origem);
    },
    corriENaoMarquei: () => {
      if (temOQueMarcar(estado, contexto.hoje)) {
        abrirPlano({ anteriores: true });
        return;
      }
      comecarEdicao({ semMarcar: true });
      abrirMudarOPlano(origem);
    },
    verAntesEDepois: () => abrirMudancas(origem, mudancaId),
    entendi: () => dispensarAviso(chave),
    mudarData: () => abrirFolha({ tipo: 'mudarData' }),
  });
}
