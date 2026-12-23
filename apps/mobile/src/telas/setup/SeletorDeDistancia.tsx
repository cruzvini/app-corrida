// Distância num toque, ou digitada em "Outra". Serve ao objetivo e ao tempo recente.
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { View, type TextInput } from 'react-native';

import { Atalhos, CampoDeNumero, escreverNumero, lerNumero } from '../../componentes';
import type { AtalhoDeDistancia } from '../../estado';
import { espaco } from '../../tema';
import { PASSO_OBJETIVO, UNIDADES } from '../../textos';
import { Campo, type Campos } from './campos';

const OUTRA = 'outra';
/** RN-08: uma casa decimal. */
const CASAS = 1;

type Props = {
  /** Nome do campo nos erros do passo. */
  nome: string;
  campos: Campos;
  rotulo: string;
  atalhos: readonly AtalhoDeDistancia[];
  valor: number | null;
  aoMudar: (km: number | null) => void;
  /** A distância está escolhida: num toque ou, em "Outra", ao sair do campo. */
  aoAssentar?: () => void;
};

export function SeletorDeDistancia({
  nome,
  campos,
  rotulo,
  atalhos,
  valor,
  aoMudar,
  aoAssentar,
}: Props) {
  const ehAtalho = atalhos.some(({ km }) => km === valor);
  const [outra, setOutra] = useState(valor !== null && !ehAtalho);
  const [texto, setTexto] = useState(outra ? escreverNumero(valor, CASAS) : '');
  const entrada = useRef<ComponentRef<typeof TextInput>>(null);
  const tocouEmOutra = useRef(false);

  // Só depois do toque: ao reabrir o passo, o teclado não sobe sozinho.
  useEffect(() => {
    if (outra && tocouEmOutra.current) entrada.current?.focus();
    tocouEmOutra.current = false;
  }, [outra]);

  const erro = campos.erroDe(nome);
  return (
    <Campo nome={nome} campos={campos} comMensagem={!outra}>
      <Atalhos
        rotulo={rotulo}
        testID={nome}
        opcoes={[
          ...atalhos.map(({ km, rotulo: escrita }) => ({ valor: String(km), rotulo: escrita })),
          { valor: OUTRA, rotulo: PASSO_OBJETIVO.outra },
        ]}
        valor={outra ? OUTRA : valor === null ? null : String(valor)}
        aoEscolher={(escolha) => {
          if (escolha !== OUTRA) {
            setOutra(false);
            aoMudar(Number(escolha));
            aoAssentar?.();
          } else if (!outra) {
            tocouEmOutra.current = true;
            setOutra(true);
            setTexto('');
            aoMudar(null);
          }
        }}
      />
      {outra && (
        <View style={{ marginTop: espaco[4] }}>
          <CampoDeNumero
            {...UNIDADES.km}
            ref={(campo) => {
              entrada.current = campo;
              campos.registrarEntrada(nome, campo);
            }}
            rotulo={rotulo}
            casas={CASAS}
            valor={texto}
            aoMudar={(novo) => {
              setTexto(novo);
              aoMudar(lerNumero(novo));
            }}
            aoSair={aoAssentar}
            erro={erro}
            testID={`${nome}-outra-campo`}
          />
        </View>
      )}
    </Campo>
  );
}
