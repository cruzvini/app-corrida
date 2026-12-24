// Ícones Phosphor, pelo nome do que significam no app.
//
// Cada ícone vem do próprio arquivo do pacote. Pelo índice, os mais de 1.500 ícones entram no app,
// porque o Metro não descarta o que não é usado.
import type { Icon, IconWeight } from 'phosphor-react-native';
import { ArrowElbowDownRight } from 'phosphor-react-native/src/icons/ArrowElbowDownRight';
import { Barbell } from 'phosphor-react-native/src/icons/Barbell';
import { CalendarBlank } from 'phosphor-react-native/src/icons/CalendarBlank';
import { CaretDown } from 'phosphor-react-native/src/icons/CaretDown';
import { CaretLeft } from 'phosphor-react-native/src/icons/CaretLeft';
import { CaretRight } from 'phosphor-react-native/src/icons/CaretRight';
import { CaretUp } from 'phosphor-react-native/src/icons/CaretUp';
import { Check } from 'phosphor-react-native/src/icons/Check';
import { CheckCircle } from 'phosphor-react-native/src/icons/CheckCircle';
import { Lightning } from 'phosphor-react-native/src/icons/Lightning';
import { Minus } from 'phosphor-react-native/src/icons/Minus';
import { PersonSimpleBike } from 'phosphor-react-native/src/icons/PersonSimpleBike';
import { PersonSimpleRun } from 'phosphor-react-native/src/icons/PersonSimpleRun';
import { PersonSimpleSwim } from 'phosphor-react-native/src/icons/PersonSimpleSwim';
import { PersonSimpleTaiChi } from 'phosphor-react-native/src/icons/PersonSimpleTaiChi';
import { Plus } from 'phosphor-react-native/src/icons/Plus';
import { Question } from 'phosphor-react-native/src/icons/Question';
import { SoccerBall } from 'phosphor-react-native/src/icons/SoccerBall';
import { User } from 'phosphor-react-native/src/icons/User';
import { Warning } from 'phosphor-react-native/src/icons/Warning';
import { Watch } from 'phosphor-react-native/src/icons/Watch';
import { XCircle } from 'phosphor-react-native/src/icons/XCircle';
import { StyleSheet, View } from 'react-native';

import { useEscalaDaLetra, useTheme, type NomeDaCor } from '../tema';
import { FORA_DO_LEITOR } from './acessibilidade';
import { useCor } from './superficie';
import type { Atividade, Marca } from './tipos';

type Desenho = { readonly Figura: Icon; readonly peso: IconWeight };

const desenhos = {
  avancar: { Figura: CaretRight, peso: 'bold' },
  voltar: { Figura: CaretLeft, peso: 'bold' },
  abrir: { Figura: CaretDown, peso: 'bold' },
  recolher: { Figura: CaretUp, peso: 'bold' },
  depois: { Figura: ArrowElbowDownRight, peso: 'bold' },
  marcado: { Figura: Check, peso: 'bold' },
  mais: { Figura: Plus, peso: 'bold' },
  menos: { Figura: Minus, peso: 'bold' },
  aviso: { Figura: Warning, peso: 'fill' },
  relogio: { Figura: Watch, peso: 'bold' },
  plano: { Figura: CalendarBlank, peso: 'regular' },
  planoAtual: { Figura: CalendarBlank, peso: 'fill' },
  perfil: { Figura: User, peso: 'regular' },
  perfilAtual: { Figura: User, peso: 'fill' },
  feito: { Figura: CheckCircle, peso: 'fill' },
  naoFeito: { Figura: XCircle, peso: 'regular' },
  semResposta: { Figura: Question, peso: 'fill' },
  musculacao: { Figura: Barbell, peso: 'regular' },
  natacao: { Figura: PersonSimpleSwim, peso: 'regular' },
  ciclismo: { Figura: PersonSimpleBike, peso: 'regular' },
  funcional: { Figura: Lightning, peso: 'regular' },
  esporteComBola: { Figura: SoccerBall, peso: 'regular' },
  iogaOuPilates: { Figura: PersonSimpleTaiChi, peso: 'regular' },
  /** Só como segundo treino, na faixa (ADR 0269). */
  corrida: { Figura: PersonSimpleRun, peso: 'bold' },
} as const satisfies Record<string, Desenho> & Record<Atividade | Marca, Desenho>;

export type NomeDoIcone = keyof typeof desenhos;

type Props = {
  nome: NomeDoIcone;
  tamanho: number;
  cor?: NomeDaCor;
  /** Traço mais grosso que o de costume, como na faixa. */
  peso?: IconWeight;
  /** Ícone preso a uma caixa de tamanho fixo, que não cresce com a letra do sistema. */
  fixo?: boolean;
};

/** Sempre decorativo: o que o ícone diz também está escrito ou no rótulo de quem o contém. */
export function Icone({ nome, tamanho, cor = 'texto', peso, fixo = false }: Props) {
  const valorDaCor = useCor(cor);
  const { doIcone } = useEscalaDaLetra();
  const desenho: Desenho = desenhos[nome];
  const { Figura } = desenho;
  return (
    <View {...FORA_DO_LEITOR}>
      <Figura
        size={fixo ? tamanho : tamanho * doIcone}
        weight={peso ?? desenho.peso}
        color={valorDaCor}
        testID={`icone-${nome}`}
      />
    </View>
  );
}

const corDaMarca: Readonly<Record<Marca, NomeDaCor>> = {
  feito: 'feito',
  naoFeito: 'textoSecundario',
  semResposta: 'texto',
};

/** Marca de situação da faixa e das listas (ADRs 0252 e 0264): a forma diz a situação, e não só a
 * cor. O verde do feito é o mesmo em todo lugar. */
export function MarcaDaSituacao({
  situacao,
  tamanho,
  forte = false,
}: {
  situacao: Marca;
  tamanho: number;
  /** Na faixa, o X do não feito tem traço grosso (ADR 0269). As outras duas já são cheias. */
  forte?: boolean;
}) {
  const { cores } = useTheme();
  const { doIcone } = useEscalaDaLetra();
  const icone = (
    <Icone
      nome={situacao}
      tamanho={tamanho}
      cor={corDaMarca[situacao]}
      {...(forte && situacao === 'naoFeito' ? { peso: 'bold' } : null)}
    />
  );
  if (situacao !== 'feito') return icone;
  // O visto é um vão no ícone: o disco branco por baixo o deixa branco sobre qualquer fundo.
  const disco = tamanho * doIcone * PARTE_DO_DISCO;
  return (
    <View style={estilos.feito}>
      <View
        style={[
          estilos.disco,
          { width: disco, height: disco, borderRadius: disco / 2, backgroundColor: cores.sobreCor },
        ]}
      />
      {icone}
    </View>
  );
}

/** Cobre o visto sem passar do círculo do ícone, que tem 81% da caixa. */
const PARTE_DO_DISCO = 0.6;

const estilos = StyleSheet.create({
  feito: { alignItems: 'center', justifyContent: 'center' },
  disco: { position: 'absolute' },
});
