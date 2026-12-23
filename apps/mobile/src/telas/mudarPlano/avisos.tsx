// Por que não deu para seguir, em cima do botão.
import { BlocoDeAviso, MensagemDeErro } from '../../componentes';
import { MUDAR_O_PLANO, NAO_SALVOU } from '../../textos';

export type Aviso =
  /** O plano novo não saiu. As respostas continuam na edição, e não salvas (UX-48). */
  | { readonly tipo: 'falha' }
  | { readonly tipo: 'naoSalvou' }
  | { readonly tipo: 'recado'; readonly texto: string };

export function BlocoDoAviso({ aviso }: { aviso: Aviso | null }) {
  switch (aviso?.tipo) {
    case 'falha':
      return <BlocoDeAviso risco {...MUDAR_O_PLANO.naoMontou} testID="falha-ao-montar" />;
    case 'naoSalvou':
      return <MensagemDeErro texto={NAO_SALVOU} testID="previa-nao-salvou" />;
    case 'recado':
      return <BlocoDeAviso texto={aviso.texto} testID="recado" />;
    case undefined:
      return null;
  }
}
