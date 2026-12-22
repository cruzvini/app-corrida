// O que cada ação do aviso da semana faz, no Hoje e no detalhe.
import { useAcoes, type AvisoDaSemana } from '../../estado';
import type { AcaoDoAviso, Origem } from '../../textos';
import type { PassoDaFolha } from '../folhas/passos';
import { useNavegar } from '../navegacao';

export function useAcoesDoAviso(
  origem: Origem | undefined,
  abrirFolha: (passo: PassoDaFolha) => void,
) {
  const { comecarEdicao, dispensarAviso } = useAcoes();
  const { abrirMudancas, abrirMudarOPlano, abrirPlano } = useNavegar();
  return ({ chave, mudancaId }: AvisoDaSemana): Readonly<Record<AcaoDoAviso, () => void>> => ({
    recomecar: () => {
      comecarEdicao({ recomecar: true });
      abrirMudarOPlano(origem);
    },
    corriENaoMarquei: () => abrirPlano({ anteriores: true }),
    verAntesEDepois: () => abrirMudancas(origem, mudancaId),
    entendi: () => dispensarAviso(chave),
    mudarData: () => abrirFolha({ tipo: 'mudarData' }),
  });
}
