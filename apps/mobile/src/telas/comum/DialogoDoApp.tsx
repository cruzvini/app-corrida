// Os três diálogos do app, com os textos certos: desfazer, apagar tudo e descartar.
import { Dialogo } from '../../componentes';
import { DIALOGOS } from '../../textos';

type Props = {
  qual: keyof typeof DIALOGOS;
  aberto: boolean;
  aoCancelar: () => void;
  aoConfirmar: () => void;
};

export function DialogoDoApp({ qual, aberto, aoCancelar, aoConfirmar }: Props) {
  const { titulo, texto, cancelar, confirmar } = DIALOGOS[qual];
  const apaga = qual === 'apagar' || qual === 'apagarNoIPhone';
  return (
    <Dialogo
      testID={
        apaga ? 'dialogo-apagar' : qual === 'descartar' ? 'dialogo-descartar' : 'dialogo-desfazer'
      }
      aberto={aberto}
      titulo={titulo}
      texto={texto}
      cancelar={{ rotulo: cancelar, aoTocar: aoCancelar }}
      confirmar={{ rotulo: confirmar, aoTocar: aoConfirmar }}
      destrutivo={apaga}
    />
  );
}
