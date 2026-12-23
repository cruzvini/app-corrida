// O tempo recente com o plano em andamento: informar, corrigir ou tirar, sem recomeçar o plano (RN-68
// e P-204). Vem do detalhe de um treino, e volta a ele, ou do Perfil. É "Mudar o plano" começando por
// esta resposta: daqui, "Mudar outra coisa" leva ao resto.
import { TelaMudarPlano } from '../mudarPlano/TelaMudarPlano';

export const TelaTempoRecente = () => <TelaMudarPlano entrada="tempo" />;
