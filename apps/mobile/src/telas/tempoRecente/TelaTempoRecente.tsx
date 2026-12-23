// O tempo recente com o plano em andamento: informar, corrigir ou tirar, sem recomeçar o plano (RN-68
// e P-204). Vem do detalhe de um treino, e volta a ele, ou do Perfil. Em "Mudar o plano", o mesmo
// passo aparece dentro da edição de lá.
import type { Previa } from '@app-corrida/rules-engine';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { anunciar } from '../../componentes';
import {
  metaQueFica,
  mudouOTempo,
  notaDoTempo,
  useAcoes,
  useRetrato,
  type Edicao,
} from '../../estado';
import { BOTOES, lerOrigem, MUDAR_O_PLANO, nomeDaOrigem, textoDaRecusa } from '../../textos';
import { useConfirmarPrevia, useEdicaoEmCurso } from '../mudarPlano/edicao';
import { BlocoDoAviso, chaveDaPrevia, OQueMuda } from '../mudarPlano/OQueMuda';
import { useSaida } from '../mudarPlano/useSaida';
import { useNavegar } from '../navegacao';
import { PassoTempo } from '../setup/PassoTempo';

export function TelaTempoRecente() {
  const edicao = useEdicaoEmCurso();
  return edicao && <TempoRecente edicao={edicao} />;
}

function TempoRecente({ edicao: { respostas, mudou } }: { edicao: Edicao }) {
  const origem = lerOrigem(useLocalSearchParams<{ origem?: string }>().origem);
  const { estado, contexto } = useRetrato();
  const { editar, trocarEdicao, preverRitmo } = useAcoes();
  const { irParaOHoje, voltar } = useNavegar();
  const [doPlano] = useState(respostas);
  const [previa, setPrevia] = useState<Previa | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const { perguntar, dialogo, liberar } = useSaida({
    temPassos: previa !== null,
    mudou,
    voltarUmPasso: () => {
      // Desistiu de tirar: o tempo volta ao campo.
      if (respostas.tempoRecente === undefined) trocarEdicao(doPlano);
      setAviso(null);
      setPrevia(null);
    },
    sair: voltar,
  });

  const verOQueMuda = () => {
    const prevista = preverRitmo();
    if (prevista.ok) {
      setAviso(null);
      setPrevia(prevista.valor);
      return;
    }
    const texto = textoDaRecusa(prevista.erro);
    anunciar(texto);
    setAviso(texto);
  };
  const confirmar = useConfirmarPrevia({
    refazer: verOQueMuda,
    avisar: setAviso,
    sair: () => liberar(origem ? irParaOHoje : voltar),
  });

  const daTela = aviso === null ? null : { texto: aviso };
  return (
    <>
      {previa ? (
        <OQueMuda
          key={chaveDaPrevia(previa)}
          previa={previa}
          aviso={daTela}
          aoVoltar={perguntar}
          aoConfirmar={() => void confirmar(previa)}
        />
      ) : (
        <PassoTempo
          respostas={respostas}
          hoje={contexto.hoje}
          mudar={(mudanca) => {
            setAviso(null);
            editar(mudanca);
          }}
          trocar={trocarEdicao}
          seguir={verOQueMuda}
          moldura={{
            contagem: null,
            voltar: {
              rotulo: origem ? nomeDaOrigem(origem) : BOTOES.voltar,
              aoTocar: perguntar,
            },
            botao: MUDAR_O_PLANO.verOQueMuda,
            primeiroPlano: false,
            semInicio: true,
            notaDoTempo: notaDoTempo(estado, contexto),
            metaDoPlano: metaQueFica(estado, respostas, contexto),
            semRiscoDoTempo: !mudouOTempo(estado, respostas, contexto),
            aviso: <BlocoDoAviso aviso={daTela} />,
          }}
        />
      )}
      {dialogo}
    </>
  );
}
