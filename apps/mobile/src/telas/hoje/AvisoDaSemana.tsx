// O plano mudou sozinho, e por quê (RN-39 e RN-40).
import { BlocoDeAviso } from '../../componentes';
import type { AvisoDaSemana as Aviso } from '../../estado';
import { TEXTO_DA_ACAO, type AcaoDoAviso } from '../../textos';

type Props = { aviso: Aviso; acoes: Readonly<Record<AcaoDoAviso, () => void>> };

export function AvisoDaSemana({ aviso, acoes }: Props) {
  return (
    <BlocoDeAviso
      testID="aviso-da-semana"
      titulo={aviso.titulo}
      texto={aviso.texto}
      acoes={aviso.acoes
        // Sem registro da mudança, não há antes e depois para ver.
        .filter((acao) => acao !== 'verAntesEDepois' || aviso.mudancaId !== null)
        .map((acao) => ({ rotulo: TEXTO_DA_ACAO[acao], aoTocar: acoes[acao] }))}
    />
  );
}
