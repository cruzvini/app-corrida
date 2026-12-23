// Os avisos de risco no passo em que nascem, com as alternativas. Avisam e não impedem (RN-33).
import { View } from 'react-native';

import { BlocoDeAviso, Texto } from '../../componentes';
import { avisosDasRespostas, type AvisoDoPasso, type Passo } from '../../estado';
import { espaco } from '../../tema';
import { RODAPE_DO_RISCO } from '../../textos';
import type { PropsDoPasso } from './tipos';

type Props = Pick<PropsDoPasso, 'respostas' | 'hoje' | 'trocar'> & { passo: Passo };

export function RiscosDoPasso({ passo, respostas, hoje, trocar }: Props) {
  const avisos = avisosDasRespostas(respostas, hoje).filter((aviso) => aviso.passo === passo);
  return <Riscos avisos={avisos} trocar={trocar} />;
}

export function Riscos({
  avisos,
  trocar,
  junto = false,
}: Pick<PropsDoPasso, 'trocar'> & {
  avisos: readonly AvisoDoPasso[];
  /** Colado na linha que é a causa, e não solto embaixo do passo. */
  junto?: boolean;
}) {
  if (avisos.length === 0) return null;
  return (
    <View style={{ gap: espaco[2], marginTop: espaco[junto ? 2 : 4] }}>
      {avisos.map(({ chave, titulo, frase, botoes }) => (
        <BlocoDeAviso
          key={chave}
          risco
          testID={`risco-${chave}`}
          titulo={titulo}
          texto={frase}
          acoes={botoes.map((botao) => ({
            rotulo: botao.rotulo,
            aoTocar: () => trocar(botao.respostas),
          }))}
        />
      ))}
      <Texto estilo="legenda" cor="textoSecundario">
        {RODAPE_DO_RISCO}
      </Texto>
    </View>
  );
}
